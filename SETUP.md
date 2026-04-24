# 🤟 Decoding Gestures — Full Setup Guide

## Architecture

```
Browser (React + MediaPipe JS)
  └── Camera feed → MediaPipe extracts 63 hand landmarks
        └── POST /predict_landmarks → Flask API (Python)
              └── gesture_model.pkl (Random Forest) → returns gesture name
                    └── Displayed in real-time on screen
```

---

## Project Structure

```
your-project/
├── ml/
│   ├── api.py               ← Flask backend  (UPDATED)
│   ├── gesture_model.pkl    ← Your trained model
│   ├── train_model.py       ← Re-train if needed  (UPDATED)
│   ├── collect_data.py      ← Collect more training data
│   └── dataset/
│       └── gestures.csv
│
└── decoding-gestures/       ← React frontend
    └── src/
        ├── App.jsx           ← (UPDATED)
        └── components/
            └── CameraView.jsx  ← (UPDATED — calls Flask API)
```

---

## Step 1 — Install Python dependencies

```bash
pip install flask flask-cors mediapipe opencv-python scikit-learn numpy
```

---

## Step 2 — Start the Flask API

```bash
cd ml/
python api.py
```

You should see:
```
✅ Model loaded from: .../gesture_model.pkl
🤟 Gesture Recognition API
Running at:  http://localhost:5000
```

Test it works:
```bash
curl http://localhost:5000/health
# → {"status": "ok"}

curl http://localhost:5000/gestures
# → {"gestures": [...]}
```

---

## Step 3 — Start the React frontend

```bash
cd decoding-gestures/
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Step 4 — Use it!

1. Allow camera access when the browser asks
2. Show your hand to the camera
3. MediaPipe draws the skeleton on screen
4. Every ~200ms, landmarks are sent to your Flask model
5. The prediction appears at the top of the camera feed

---

## Supported Gestures (from your trained model)

| Gesture     | Label in model  |
|-------------|-----------------|
| ✌️ Victory   | `Victory`       |
| 👍 Thumbs Up | `thumbs up`     |
| 👎 Thumbs Down | `thumbs down` |
| 👌 OK Sign   | `ok sign`       |
| ✊ Fist      | `fist`          |
| ☝️ Pointing  | `point_up`      |

---

## Collecting more gesture data

```bash
cd ml/
python collect_data.py
# Enter gesture name when prompted, e.g.: "open palm"
# Show gesture to camera, press ESC when done
```

Then retrain:
```bash
python train_model.py
```

Then restart `api.py`.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| API offline badge (red) | Make sure `python api.py` is running |
| Camera not starting | Allow camera permission in browser, refresh |
| "No hand detected" | Ensure good lighting, hand fully in frame |
| Low confidence | Collect more data with `collect_data.py` and retrain |
| CORS error in console | `api.py` already has `flask-cors` — ensure it's installed |
