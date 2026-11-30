/**
 * Persistent Python Inference Worker Manager
 * Communicates with the Python inference worker via child_process.spawn() using JSON Lines over stdin/stdout.
 * 
 * Features:
 * - Single persistent Python process reused across all requests
 * - Request ID matching prevents concurrency corruption
 * - Configurable request timeout
 * - Automatic crash recovery and graceful restart
 * - Logs and debug info isolated to stderr
 * - Non-blocking async Promise interface
 */

const { spawn } = require('child_process');
const path = require('path');
const readline = require('readline');
const crypto = require('crypto');

class PythonWorkerManager {
  constructor() {
    this.workerProcess = null;
    this.readlineInterface = null;
    this.pendingRequests = new Map();
    this.isStarting = false;
    this.isExplicitShutdown = false;
    this.restartAttempts = 0;
    this.maxRestartAttempts = 5;
    this.statusInfo = {
      ready: false,
      mockMode: true,
      modelLoaded: false,
      lastStartedAt: null,
      restarts: 0,
    };

    this.pythonPath = process.env.PYTHON_PATH || 'python';
    this.workerScriptPath = path.resolve(
      __dirname,
      '../../inference-service/app/worker.py'
    );
    this.timeoutMs = parseInt(process.env.WORKER_TIMEOUT_MS, 10) || 15000;
  }

  /**
   * Initializes and starts the persistent Python process
   */
  start() {
    if (this.workerProcess && !this.workerProcess.killed) {
      return;
    }

    if (this.isStarting) {
      return;
    }

    this.isStarting = true;
    console.log(`[WorkerManager] Spawning Python worker: ${this.pythonPath} "${this.workerScriptPath}"`);

    try {
      this.workerProcess = spawn(this.pythonPath, [this.workerScriptPath], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, PYTHONUNBUFFERED: '1' },
      });

      this.statusInfo.lastStartedAt = new Date();
      this.isExplicitShutdown = false;

      // Handle standard output using readline for atomic JSON line parsing
      this.readlineInterface = readline.createInterface({
        input: this.workerProcess.stdout,
        crlfDelay: Infinity,
      });

      this.readlineInterface.on('line', (line) => {
        this.handleStdoutLine(line);
      });

      // Handle standard error (worker logging)
      this.workerProcess.stderr.on('data', (data) => {
        const text = data.toString().trim();
        if (text) {
          console.log(`[PythonWorker Stderr] ${text}`);
        }
      });

      // Handle worker process exit
      this.workerProcess.on('exit', (code, signal) => {
        console.warn(`[WorkerManager] Worker process exited with code=${code}, signal=${signal}`);
        this.handleProcessExit(code);
      });

      // Handle spawn error
      this.workerProcess.on('error', (err) => {
        console.error(`[WorkerManager] Failed to spawn worker process: ${err.message}`);
        this.rejectAllPending(new Error(`Worker spawn error: ${err.message}`));
      });

      this.isStarting = false;
      this.restartAttempts = 0;

      // Send initial status check to verify handshake
      setTimeout(() => {
        this.checkStatus().catch((err) => {
          console.warn(`[WorkerManager] Initial handshake pending: ${err.message}`);
        });
      }, 500);

    } catch (err) {
      this.isStarting = false;
      console.error(`[WorkerManager] Exception starting worker: ${err.message}`);
    }
  }

  /**
   * Parses JSON line received from Python worker stdout and resolves matching pending request
   */
  handleStdoutLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return;

    try {
      const response = JSON.parse(trimmed);
      const reqId = response.id;

      if (reqId && this.pendingRequests.has(reqId)) {
        const { resolve, reject, timeoutId } = this.pendingRequests.get(reqId);
        clearTimeout(timeoutId);
        this.pendingRequests.delete(reqId);

        if (response.status === 'error') {
          reject(new Error(response.error || 'Inference worker reported an error'));
        } else {
          resolve(response);
        }
      } else if (response.status === 'ready' || response.cmd === 'status') {
        // Status broadcast or update
        this.statusInfo.ready = true;
        this.statusInfo.mockMode = !!response.mockMode;
        this.statusInfo.modelLoaded = !!response.modelLoaded;
      }
    } catch (err) {
      console.error(`[WorkerManager] Failed to parse stdout JSON line: "${trimmed}". Error: ${err.message}`);
    }
  }

  /**
   * Handles unexpected process exit and triggers auto-restart
   */
  handleProcessExit(code) {
    this.statusInfo.ready = false;
    this.rejectAllPending(new Error(`Worker process exited unexpectedly (code ${code})`));

    if (!this.isExplicitShutdown && this.restartAttempts < this.maxRestartAttempts) {
      this.restartAttempts++;
      this.statusInfo.restarts++;
      const backoffMs = Math.min(1000 * Math.pow(2, this.restartAttempts - 1), 10000);
      console.log(`[WorkerManager] Scheduling auto-restart in ${backoffMs}ms (attempt ${this.restartAttempts}/${this.maxRestartAttempts})...`);
      setTimeout(() => this.start(), backoffMs);
    }
  }

  /**
   * Rejects all pending requests in queue
   */
  rejectAllPending(error) {
    for (const [id, req] of this.pendingRequests.entries()) {
      clearTimeout(req.timeoutId);
      req.reject(error);
    }
    this.pendingRequests.clear();
  }

  /**
   * Submits a predict request to the Python worker
   */
  predict(text) {
    return new Promise((resolve, reject) => {
      if (!this.workerProcess || this.workerProcess.killed) {
        this.start();
      }

      const reqId = 'req_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
      const payload = {
        cmd: 'predict',
        id: reqId,
        text: text || '',
      };

      const timeoutId = setTimeout(() => {
        if (this.pendingRequests.has(reqId)) {
          this.pendingRequests.delete(reqId);
          reject(new Error(`Inference request timed out after ${this.timeoutMs}ms`));
        }
      }, this.timeoutMs);

      this.pendingRequests.set(reqId, { resolve, reject, timeoutId });

      try {
        const line = JSON.stringify(payload) + '\n';
        this.workerProcess.stdin.write(line, (writeErr) => {
          if (writeErr) {
            clearTimeout(timeoutId);
            this.pendingRequests.delete(reqId);
            reject(new Error(`Failed to write to worker stdin: ${writeErr.message}`));
          }
        });
      } catch (writeEx) {
        clearTimeout(timeoutId);
        this.pendingRequests.delete(reqId);
        reject(new Error(`Worker stdin write exception: ${writeEx.message}`));
      }
    });
  }

  /**
   * Queries status directly from the worker
   */
  checkStatus() {
    return new Promise((resolve, reject) => {
      if (!this.workerProcess || this.workerProcess.killed) {
        this.start();
      }

      const reqId = 'status_' + Date.now();
      const payload = { cmd: 'status', id: reqId };

      const timeoutId = setTimeout(() => {
        if (this.pendingRequests.has(reqId)) {
          this.pendingRequests.delete(reqId);
          resolve(this.statusInfo); // Return best-known state on timeout
        }
      }, 3000);

      this.pendingRequests.set(reqId, {
        resolve: (data) => {
          this.statusInfo.ready = true;
          this.statusInfo.mockMode = !!data.mockMode;
          this.statusInfo.modelLoaded = !!data.modelLoaded;
          this.statusInfo.config = data.config;
          resolve(this.statusInfo);
        },
        reject: (err) => {
          reject(err);
        },
        timeoutId,
      });

      try {
        this.workerProcess.stdin.write(JSON.stringify(payload) + '\n');
      } catch (err) {
        clearTimeout(timeoutId);
        this.pendingRequests.delete(reqId);
        resolve(this.statusInfo);
      }
    });
  }

  /**
   * Returns current worker status metadata
   */
  getStatus() {
    return {
      ...this.statusInfo,
      pendingRequestsCount: this.pendingRequests.size,
      pythonPath: this.pythonPath,
      workerScript: this.workerScriptPath,
    };
  }

  /**
   * Graceful shutdown of worker
   */
  shutdown() {
    this.isExplicitShutdown = true;
    this.rejectAllPending(new Error('Worker manager is shutting down'));
    if (this.workerProcess) {
      try {
        this.workerProcess.stdin.end();
        this.workerProcess.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
  }
}

// Export singleton instance
const workerManager = new PythonWorkerManager();
module.exports = workerManager;
