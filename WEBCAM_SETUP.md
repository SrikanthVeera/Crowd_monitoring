# 📹 Webcam Detection Setup Guide

## How It Works:

Your webcam will:
1. ✅ Open and show live video feed
2. ✅ Detect people using AI (MobileNet SSD)
3. ✅ Draw red boxes around detected people
4. ✅ Count total people in frame
5. ✅ Send count to MongoDB and web dashboard
6. ✅ Update map with your location's crowd count

---

## 🚀 Quick Start:

### Step 1: Test Your Webcam
```powershell
python test_webcam.py
```
- Should open webcam window
- Press 'q' to close
- If it works, proceed to Step 2

### Step 2: Populate Historical Data (First Time Only)
```powershell
python populate_historical_data.py
```

### Step 3: Start the System
```powershell
.\start.bat
```

This will:
1. Start Node.js server (port 3000)
2. Start Flask ML server (port 5000)
3. **Open your webcam** with people detection

### Step 4: Open Dashboard
```
http://localhost:3000/crowd
```

---

## 📊 What You'll See:

### Webcam Window:
- Live video feed from your camera
- Red boxes around detected people
- FPS counter (top left)
- People count (top left)
- Press **'q'** to stop detection

### Web Dashboard:
- Map showing Apollo Hospitals Chennai location
- Real-time crowd count from your webcam
- Updates every few seconds
- Graphs showing crowd trends
- Prediction feature

---

## 🎯 Detection Features:

### AI Model: MobileNet SSD
- Detects people in real-time
- Works in various lighting conditions
- Confidence threshold: 40%
- Processes every 5th frame for speed

### What Gets Detected:
- ✅ People standing
- ✅ People sitting
- ✅ People walking
- ✅ Multiple people at once
- ✅ People at different distances

### What Doesn't Get Detected:
- ❌ Objects (chairs, tables, etc.)
- ❌ Pets
- ❌ Partially visible people (sometimes)

---

## ⚙️ Configuration:

### Change Hospital Location:
Edit `detection.py`:
```python
CAMERAS = [
    {"source": 0, "coordinates": {"latitude": 13.0569, "longitude": 80.2425}},
]
```

### Use Multiple Webcams:
```python
CAMERAS = [
    {"source": 0, "coordinates": {"latitude": 13.0569, "longitude": 80.2425}},
    {"source": 1, "coordinates": {"latitude": 13.0604, "longitude": 80.2548}},
    {"source": 2, "coordinates": {"latitude": 13.0097, "longitude": 80.2209}},
]
```

### Adjust Detection Sensitivity:
Edit `detection.py`, line ~95:
```python
if confidence > 0.4:  # Change 0.4 to 0.3 (more sensitive) or 0.5 (less sensitive)
```

### Change Update Frequency:
Edit `detection.py`, line ~82:
```python
frame_skip = 5  # Process every 5th frame (increase for faster, decrease for more accurate)
```

---

## 🔧 Troubleshooting:

### Webcam Not Opening?
```powershell
# Test webcam first
python test_webcam.py

# If fails, try different camera index:
# Edit detection.py, change source from 0 to 1 or 2
{"source": 1, "coordinates": {...}}
```

### No People Detected?
- Make sure there's good lighting
- Stand in front of camera (2-10 feet away)
- Lower confidence threshold to 0.3
- Check if red boxes appear (even if count is 0)

### Webcam Lag/Slow?
- Increase `frame_skip` value (try 10 or 15)
- Close other applications using camera
- Reduce frame size in detection.py:
  ```python
  frame = imutils.resize(frame, width=300)  # Change from 400 to 300
  ```

### MongoDB Connection Error?
```powershell
# Start MongoDB
net start MongoDB

# Or check if running
mongosh
```

### Dashboard Not Updating?
- Check if detection.py is running
- Look for "✓ Server: Data sent successfully" messages
- Refresh browser (Ctrl + F5)
- Check Node.js server is running on port 3000

---

## 📝 Tips for Best Results:

### Camera Placement:
- Mount camera at entrance/doorway
- Height: 6-8 feet from ground
- Angle: Slightly downward (30-45 degrees)
- Avoid direct sunlight/backlighting

### Lighting:
- Good lighting improves detection
- Avoid shadows
- Indoor lighting works best

### Testing:
1. Start with yourself in frame
2. Walk around to test detection
3. Have multiple people test together
4. Check if count matches actual people

---

## 🎨 Customization:

### Change Detection Box Color:
Edit `detection.py`, line ~98:
```python
cv2.rectangle(frame, (startX, startY), (endX, endY), (0, 0, 255), 2)
# (0, 0, 255) = Red
# (0, 255, 0) = Green
# (255, 0, 0) = Blue
```

### Add Hospital Name to Video:
Edit `detection.py`, add after line ~110:
```python
cv2.putText(frame, "Apollo Hospitals Chennai", (5, 90), 
            cv2.FONT_HERSHEY_COMPLEX_SMALL, 1, (0, 255, 0), 1)
```

---

## 🔒 Privacy Note:

- Video is processed locally (not uploaded)
- Only crowd count is saved to database
- No video recording by default
- No facial recognition
- Complies with privacy standards

---

## 📞 Need Help?

### Common Issues:
1. **Webcam in use**: Close Zoom, Teams, Skype, etc.
2. **Permission denied**: Allow camera access in Windows settings
3. **No detection**: Check lighting and distance
4. **Slow performance**: Increase frame_skip value

### Check Logs:
- Node.js server: Check terminal window
- Detection: Look for "✓" or "✗" messages
- MongoDB: Run `mongosh` to verify connection
