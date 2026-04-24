# Setup Instructions

## Quick Start

Follow these steps to get the project running:

### 1. Install Dependencies

```bash
cd decoding-gestures
npm install
```

This will install:
- React & React DOM
- Vite
- Tailwind CSS & PostCSS
- Autoprefixer

### 2. Start Development Server

```bash
npm run dev
```

The application will:
- Start on `http://localhost:3000`
- Automatically open in your default browser
- Request camera permissions

### 3. Grant Camera Access

When prompted, click "Allow" to grant camera access to the application.

## What Should Happen

1. **Initial Load**: You'll see a loading spinner while the camera initializes
2. **Camera Active**: Your webcam feed will appear with hand landmark tracking
3. **Gesture Detection**: Make gestures with your hand:
   - ✌️ Victory sign (index and middle fingers up)
   - 👍 Thumbs up (thumb up, other fingers closed)
4. **Real-time Display**: The detected gesture appears in a badge at the top

## File Structure Created

```
decoding-gestures/
├── node_modules/          (created after npm install)
├── src/
│   ├── components/
│   │   └── CameraView.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── vite.config.js
```

## Technical Details

### Why No ES Module Import for MediaPipe?

This project loads MediaPipe via CDN scripts because:
- Avoids complex bundler configuration
- Prevents module resolution errors
- Ensures compatibility with Vite
- Simplifies deployment

### Why No React StrictMode?

StrictMode causes double rendering in development, which would:
- Initialize the camera twice
- Cause flickering
- Create resource conflicts

### Camera Cleanup

The `CameraView` component properly cleans up:
```javascript
return () => {
  if (cameraRef.current) {
    cameraRef.current.stop()
  }
  if (handsRef.current) {
    handsRef.current.close()
  }
}
```

This ensures no memory leaks or camera lock issues.

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## Preview Production Build

```bash
npm run preview
```

## Common Issues & Solutions

### Issue: "MediaPipe libraries not loaded"
**Solution**: Wait a few seconds for CDN scripts to load, then refresh the page.

### Issue: Camera shows black screen
**Solution**: 
- Check camera permissions in browser settings
- Ensure no other application is using the camera
- Try a different browser (Chrome recommended)

### Issue: Module errors
**Solution**: This project doesn't use ES module imports for MediaPipe. Ensure you're using the CDN approach in index.html.

### Issue: Gestures not detected
**Solution**:
- Ensure good lighting
- Position your hand clearly in frame
- Keep hand at a moderate distance from camera
- Make distinct, clear gestures

## Browser Requirements

- Modern browser with WebRTC support
- Camera access enabled
- JavaScript enabled
- Recommended: Chrome/Edge for best performance

## Development Tips

1. **Hot Reload**: Vite provides instant hot module replacement
2. **Console Logs**: Check browser console for debugging info
3. **Network Tab**: Verify MediaPipe CDN scripts loaded successfully
4. **Camera Light**: Webcam light should turn on when app is active

Enjoy building with gesture recognition! 🤟
