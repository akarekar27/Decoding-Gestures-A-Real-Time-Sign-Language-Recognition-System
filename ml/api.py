import os
from pathlib import Path
import pickle
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS

os.environ["FLASK_SKIP_DOTENV"] = "1"

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "gesture_model.pkl"

try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    print(f"✅ Model loaded from: {MODEL_PATH}")
except FileNotFoundError:
    print(f"❌ Model not found at {MODEL_PATH}")
    exit(1)

# ── Pre-allocated buffer (avoids memory allocation on every request) ──────────
_BUF = np.zeros((1, 63), dtype=np.float64)

GESTURE_EMOJIS = {
    "Victory":     "✌️  Victory",
    "thumbs up":   "👍 Thumbs Up",
    "thumbs down": "👎 Thumbs Down",
    "ok sign":     "👌 OK Sign",
    "fist":        "✊ Fist",
    "open palm":   "🤚 Open Palm",
    "point_up":    "☝️  Pointing Up",
    "hello":       "👋 Hello",
    "iloveyou":    "🤟 I Love You",
    "call_me":     "🤙 Call Me",
    "yes":         "✅ Yes",
}

@app.route("/")
def home():
    return jsonify({
        "status": "running",
        "message": "Gesture Recognition API",
        "endpoints": {
            "POST /predict_landmarks": "Send 63 hand landmark values → get gesture prediction",
            "GET  /gestures":          "List all supported gestures",
            "GET  /health":            "Health check"
        }
    })

@app.route("/health")
def health():
    return jsonify({"status": "ok"})

@app.route("/gestures")
def gestures():
    classes = model.classes_.tolist() if hasattr(model, "classes_") else list(GESTURE_EMOJIS.keys())
    return jsonify({
        "gestures": [
            {"label": g, "display": GESTURE_EMOJIS.get(g, g)} for g in classes
        ]
    })

@app.route("/predict_landmarks", methods=["POST"])
def predict_landmarks():
    data = request.get_json(silent=True)

    if not data or "landmarks" not in data:
        return jsonify({"error": "Missing 'landmarks' field in JSON body"}), 400

    landmarks = data["landmarks"]

    if len(landmarks) != 63:
        return jsonify({
            "error": f"Expected 63 values (21 landmarks × 3), got {len(landmarks)}"
        }), 400

    try:
        # ── Use pre-allocated buffer instead of np.array() each time ─────────
        _BUF[0] = landmarks
        prediction = model.predict(_BUF)[0]

        confidence = None
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(_BUF)[0]
            confidence = round(float(np.max(proba)), 3)

        display = GESTURE_EMOJIS.get(str(prediction), str(prediction))

        return jsonify({
            "gesture":    str(prediction),
            "display":    display,
            "confidence": confidence
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    print("\n🤟 Gesture Recognition API")
    print("──────────────────────────")
    print("Running at:  http://localhost:5000")
    print("Predict URL: POST http://localhost:5000/predict_landmarks\n")
    # ── threaded=True lets Flask handle multiple requests concurrently ─────────
    app.run(host="0.0.0.0", port=5000, debug=False, threaded=True)