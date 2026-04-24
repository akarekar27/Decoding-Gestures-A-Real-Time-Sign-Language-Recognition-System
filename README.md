# 🤟 Decoding Gestures

Real Time Sign Language Recognition using React, Vite, and MediaPipe Hands.

## Features

- ✌️ Victory sign detection
- 👍 Thumbs up detection
- 👌 OK sign detection
- ✊ Fist detection
- 🤚 Open palm detection
- ☝️ Pointing up detection
- ✅ Yes detection
- 🤟 I Love You detection
- 🖖 Three Fingers detection
- 👋 Hello detection
- 🤙 Call Me detection
- ⚠️ Unkown Gesture detection
- Real-time hand landmark tracking
- Beautiful gradient UI with Tailwind CSS
- Smooth camera integration with no flickering
- Confidence meter display
- Multi-hand detection support


## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **MediaPipe Hands** - Hand landmark detection (loaded via CDN)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open automatically at `http://localhost:3000`

## Project Structure

```
decoding-gestures/
├── src/
│   ├── components/
│   │   └── CameraView.jsx    # Main camera and gesture detection component
│   ├── App.jsx                # App container
│   ├── main.jsx               # Entry point (no StrictMode)
│   └── index.css              # Tailwind CSS imports
├── index.html                 # HTML with MediaPipe CDN scripts
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Key Implementation Details

### MediaPipe Integration

This project loads MediaPipe via CDN scripts in `index.html` to avoid ES module issues:

```html
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js"></script>
```

MediaPipe is accessed through `window.Hands` and `window.Camera`.

### Camera Initialization

- **No StrictMode**: Prevents double initialization
- **Single initialization**: Camera starts only once on mount
- **Proper cleanup**: Camera and hands instance are stopped on unmount

### Gesture Detection Algorithm

**Victory Sign:**
- Index and middle fingers extended (y-coordinate of tip < knuckle)
- Ring and pinky fingers closed
- Thumb not extended upward

**Thumbs Up:**
- Thumb extended upward
- All other fingers (index, middle, ring, pinky) closed

## Troubleshooting

### Camera not starting
- Ensure you're running the app over HTTPS or localhost
- Grant camera permissions when prompted
- Check browser console for errors

### MediaPipe not loading
- Check your internet connection (CDN scripts need to load)
- Wait a few seconds for initialization
- Clear browser cache and reload

### White screen
- Ensure all files are created correctly
- Run `npm install` before `npm run dev`
- Check browser console for errors

## Browser Compatibility

Works best on:
- Chrome/Edge (recommended)
- Firefox
- Safari (may require HTTPS)

## License

MIT

## Author

Built with ❤️ using React, Vite, and MediaPipe
