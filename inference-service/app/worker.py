#!/usr/bin/env python3
"""
Persistent Python Inference Worker for Fake News Detection.
Communicates with Node.js backend using JSON Lines over stdin/stdout.

Protocol:
- Node.js sends 1 JSON line to stdin: {"cmd": "predict", "id": "req-1", "text": "..."}
- Python worker responds with 1 JSON line to stdout: {"id": "req-1", ...}
- All logging/diagnostics are written strictly to sys.stderr to avoid corrupting stdout.
"""

import sys
import json
import traceback
from typing import Dict, Any

from mock_inference import compute_mock_prediction
from model_loader import DeepLearningModel


def log(msg: str):
    """Write diagnostic messages strictly to stderr."""
    sys.stderr.write(f"[PythonWorker] {msg}\n")
    sys.stderr.flush()


def send_response(response_dict: Dict[str, Any]):
    """Write exactly one JSON line to stdout and flush immediately."""
    json_str = json.dumps(response_dict, ensure_ascii=False)
    sys.stdout.write(json_str + "\n")
    sys.stdout.flush()


def main():
    log("Starting persistent inference worker...")
    
    # Attempt to load deep learning model artifacts
    dl_model = DeepLearningModel()
    if dl_model.is_loaded:
        log("Real BiLSTM+Attention model artifacts successfully initialized.")
    else:
        log(f"Running in Mock Mode. Reason: {dl_model.load_error or 'Artifacts not loaded'}")

    log("Worker ready for incoming JSON Lines requests on stdin.")

    # Read line-by-line from standard input
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue

        req_id = None
        try:
            request = json.loads(line)
            req_id = request.get("id")
            cmd = request.get("cmd", "predict")

            if cmd == "status":
                send_response({
                    "id": req_id,
                    "status": "ready",
                    "mockMode": not dl_model.is_loaded,
                    "modelLoaded": dl_model.is_loaded,
                    "loadError": dl_model.load_error,
                    "config": dl_model.config if dl_model.is_loaded else {"mode": "mock"}
                })
                continue

            if cmd == "ping":
                send_response({
                    "id": req_id,
                    "status": "pong",
                    "mockMode": not dl_model.is_loaded
                })
                continue

            if cmd == "predict":
                text = request.get("text", "")
                
                # If real model is loaded, run real inference; otherwise run mock inference
                if dl_model.is_loaded:
                    try:
                        result = dl_model.predict(text)
                    except Exception as pred_err:
                        log(f"Real model prediction failed ({pred_err}), falling back to mock mode.")
                        result = compute_mock_prediction(text)
                else:
                    result = compute_mock_prediction(text)

                result["id"] = req_id
                result["status"] = "success"
                send_response(result)
                continue

            # Unknown command
            send_response({
                "id": req_id,
                "status": "error",
                "error": f"Unknown command: '{cmd}'"
            })

        except json.JSONDecodeError as jde:
            log(f"JSON decode error: {jde}")
            send_response({
                "id": req_id,
                "status": "error",
                "error": f"Invalid JSON received: {str(jde)}"
            })
        except Exception as e:
            err_trace = traceback.format_exc()
            log(f"Unhandled error in worker: {err_trace}")
            send_response({
                "id": req_id,
                "status": "error",
                "error": str(e)
            })


if __name__ == "__main__":
    main()
