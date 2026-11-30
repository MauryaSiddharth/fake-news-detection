"""
Standalone Test Suite for Python Inference Worker.
Verifies the JSON Lines stdin/stdout protocol, Mock Mode fallback, and prediction outputs.
"""

import sys
import os
import json
import subprocess

def test_worker():
    script_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "app", "worker.py")
    )
    
    print(f"[TEST] Testing worker at: {script_path}")
    proc = subprocess.Popen(
        [sys.executable, script_path],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        bufsize=1
    )

    try:
        # Test 1: Status command
        print("[TEST 1] Sending status command...")
        req1 = {"cmd": "status", "id": "req-status-001"}
        proc.stdin.write(json.dumps(req1) + "\n")
        proc.stdin.flush()
        
        line1 = proc.stdout.readline()
        res1 = json.loads(line1)
        assert res1["id"] == "req-status-001", f"ID mismatch: {res1}"
        assert res1["status"] == "ready", f"Status not ready: {res1}"
        print(f"  Passed! Worker status: ready, mockMode={res1.get('mockMode')}")

        # Test 2: Predict neutral news text
        print("[TEST 2] Sending predict command (credible news)...")
        req2 = {
            "cmd": "predict",
            "id": "req-pred-002",
            "text": "According to Reuters, official representatives confirmed the new economic data reported today."
        }
        proc.stdin.write(json.dumps(req2) + "\n")
        proc.stdin.flush()

        line2 = proc.stdout.readline()
        res2 = json.loads(line2)
        assert res2["id"] == "req-pred-002", f"ID mismatch: {res2}"
        assert "fakeProbability" in res2, "Missing fakeProbability"
        assert "attentionHighlights" in res2, "Missing attentionHighlights"
        print(f"  Passed! Prediction label: {res2['label']}, prob: {res2['fakeProbability']}, mockMode: {res2['mockMode']}")

        # Test 3: Predict sensational clickbait text
        print("[TEST 3] Sending predict command (sensational clickbait)...")
        req3 = {
            "cmd": "predict",
            "id": "req-pred-003",
            "text": "SHOCKING BOMBSHELL! UNBELIEVABLE SECRET THEY DONT WANT YOU TO KNOW EXPOSED CONSPIRACY!!!"
        }
        proc.stdin.write(json.dumps(req3) + "\n")
        proc.stdin.flush()

        line3 = proc.stdout.readline()
        res3 = json.loads(line3)
        assert res3["id"] == "req-pred-003", f"ID mismatch: {res3}"
        assert res3["label"] == "FAKE", f"Expected FAKE label for sensational text, got {res3['label']}"
        print(f"  Passed! Prediction label: {res3['label']}, prob: {res3['fakeProbability']}, highlights count: {len(res3['attentionHighlights'])}")

        print("\nAll Python worker tests PASSED successfully!")
    finally:
        proc.stdin.close()
        proc.terminate()
        proc.wait(timeout=5)

if __name__ == "__main__":
    test_worker()
