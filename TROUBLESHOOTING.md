# TROUBLESHOOTING GUIDE - Installation Issues

## Problem: "Missing script: dev" Error

This error means npm cannot find the package.json file. Here's how to fix it:

## ✅ Solution - Step by Step

### Step 1: Extract the ZIP file
1. Right-click on `decoding-gestures.zip`
2. Select "Extract All..." or "Extract Here"
3. Make sure it creates a folder called `decoding-gestures`

### Step 2: Navigate to the CORRECT directory
**This is the most common issue!**

Open Command Prompt or PowerShell and navigate properly:

```cmd
cd Downloads\decoding-gestures
```

Or wherever you extracted the ZIP file.

### Step 3: Verify you're in the right place
Check if package.json exists:

```cmd
dir package.json
```

You should see the package.json file listed. If you get "File Not Found", you're in the wrong directory!

### Step 4: Install dependencies
```cmd
npm install
```

### Step 5: Run the dev server
```cmd
npm run dev
```

## 🔍 Common Mistakes

### ❌ WRONG - Being in the parent directory
```cmd
C:\Users\Atharv Karekar\Downloads> npm run dev
# This won't work! You're in Downloads, not in the project folder
```

### ✅ CORRECT - Being in the project directory
```cmd
C:\Users\Atharv Karekar\Downloads\decoding-gestures> npm run dev
# This is correct! You're inside the project folder
```

## 📂 Directory Structure Check

Your folder should look like this:

```
decoding-gestures/
├── package.json          ← This file MUST be in the current directory!
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
├── README.md
├── SETUP_INSTRUCTIONS.md
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    └── components/
        └── CameraView.jsx
```

## 🖥️ Quick Test Commands

Run these commands one by one to diagnose:

### 1. Check current directory
```cmd
cd
```
Should show something like: `C:\Users\Atharv Karekar\Downloads\decoding-gestures`

### 2. List files
```cmd
dir
```
You should see `package.json`, `index.html`, `vite.config.js`, etc.

### 3. Check package.json content
```cmd
type package.json
```
Should show the JSON content with scripts including "dev": "vite"

### 4. If all above work, install
```cmd
npm install
```

### 5. Finally run dev
```cmd
npm run dev
```

## 🆘 Still Not Working?

Try these alternative approaches:

### Option A: Use Visual Studio Code
1. Extract the ZIP file
2. Open VS Code
3. File → Open Folder → Select `decoding-gestures` folder
4. Open Terminal in VS Code (Ctrl + `)
5. Run: `npm install`
6. Run: `npm run dev`

### Option B: Full Path Method
```cmd
cd "C:\Users\Atharv Karekar\Downloads\decoding-gestures"
npm install
npm run dev
```

### Option C: Check npm installation
Make sure npm is installed:
```cmd
npm --version
```
Should show a version number like `10.x.x`

If not installed, download Node.js from: https://nodejs.org/

## ✨ Expected Result

When everything works, you should see:

```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

And your browser will automatically open to http://localhost:3000/

## 🎯 Quick Fix Checklist

- [ ] Extracted the ZIP file completely
- [ ] Navigated INTO the `decoding-gestures` folder
- [ ] Verified `package.json` exists in current directory
- [ ] Ran `npm install` successfully
- [ ] Ran `npm run dev`

If you complete all these steps, it WILL work! 🚀

## Need More Help?

Share the output of these commands:
```cmd
cd
dir
type package.json
```

This will help diagnose the exact issue.
