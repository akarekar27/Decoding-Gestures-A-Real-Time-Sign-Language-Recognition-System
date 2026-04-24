import cv2
import mediapipe as mp
import pandas as pd
import os

# ─────────────────────────────────────────────
# Setup
# ─────────────────────────────────────────────
mp_hands = mp.solutions.hands
hands = mp_hands.Hands()
mp_draw = mp.solutions.drawing_utils

cap = cv2.VideoCapture(0)

# ─────────────────────────────────────────────
# Input Gesture Name (STANDARDIZED)
# ─────────────────────────────────────────────
gesture_name = input("Enter gesture name: ").strip().lower().replace(" ", "_")

TARGET_SAMPLES = 100   # change if needed
count = 0

data = []

# ─────────────────────────────────────────────
# Normalize landmarks
# ─────────────────────────────────────────────
def normalize_landmarks(landmarks):
    base_x = landmarks[0].x
    base_y = landmarks[0].y

    normalized = []
    for lm in landmarks:
        normalized.append(lm.x - base_x)
        normalized.append(lm.y - base_y)
        normalized.append(lm.z)
    return normalized

# ─────────────────────────────────────────────
# Data Collection Loop
# ─────────────────────────────────────────────
while True:
    ret, frame = cap.read()

    if not ret:
        print("Failed to capture frame")
        break

    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = hands.process(rgb)

    if result.multi_hand_landmarks:
        for hand_landmarks in result.multi_hand_landmarks:

            features = normalize_landmarks(hand_landmarks.landmark)

            features.append(gesture_name)
            data.append(features)

            count += 1

            mp_draw.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)

    # Display info
    cv2.putText(frame, f"Gesture: {gesture_name}", (10, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0,255,0), 2)

    cv2.putText(frame, f"Samples: {count}/{TARGET_SAMPLES}", (10, 80),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (255,255,0), 2)

    cv2.imshow("Collecting Data", frame)

    # Stop conditions
    if count >= TARGET_SAMPLES:
        print("✅ Target samples collected!")
        break

    if cv2.waitKey(1) & 0xFF == 27:
        break

# ─────────────────────────────────────────────
# Save Data
# ─────────────────────────────────────────────
os.makedirs("dataset", exist_ok=True)

df = pd.DataFrame(data)

file_path = "dataset/gestures.csv"

if os.path.exists(file_path):
    df.to_csv(file_path, mode="a", header=False, index=False)
else:
    df.to_csv(file_path, index=False)

print(f"✅ Data saved for '{gesture_name}'")

cap.release()
cv2.destroyAllWindows()