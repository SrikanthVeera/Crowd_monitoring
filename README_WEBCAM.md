# 🏥 Hospital Crowd Monitoring - Webcam Edition

## ✨ What This Does:

Your **webcam** becomes a smart people counter that:
- 📹 Opens your camera and shows live video
- 🤖 Uses AI to detect and count people
- 📊 Sends data to web dashboard in real-time
- 🗺️ Shows crowd on interactive map
- 📈 Creates graphs and predictions
- 🎯 Works with Tamil Nadu hospital locations

---

## 🚀 3-Step Setup:

### 1️⃣ Test Webcam (Optional but Recommended)
```powershell
python test_webcam.py
```
✅ Should show your webcam feed. Press 'q' to close.

### 2️⃣ Add Historical Data (First Time Only)
```powershell
python populate_historical_data.py
```
✅ Creates 7 days of past data for graphs.

### 3️⃣ Start Everything
```powershell
.\start.bat
```
✅ Opens 3 windows:
- Node.js Server
- Flask ML Server  
- **Webcam Detection** (main window)

### 4️⃣ Open Dashboard
Open browser: `http://localhost:3000/crowd`

---

## 🎥 Using the Webcam:

### What You'll See:
```
┌─────────────────────────────────┐
│  Your Webcam Feed               │
│                                 │
│  FPS: 25.3                      │
│  Count: 3  ← People detected    │
│                                 │
│  [Red boxes around people]      │
│                                 │
└─────────────────────────────────┘
```

### Controls:
- **'q'** = Stop detection and close
- Window shows live count
- Red boxes highlight detected people

### Console Output:
```
👥 Hospital Camera 1 - People Count: 3
✓ MongoDB: Saved (Count: 3)
✓ Server: Data sent successfully
```

---

## 🗺️ Web Dashboard Features:

### Real-time Map:
- Shows Apollo Hospitals Chennai location
- Marker updates with your webcam count
- Click marker to see details

### Statistics:
- Peak Crowd (highest count)
- Average Crowd
- Least Crowded Hospital

### Predictions:
1. Select hospital
2. Choose time (30 min, 1 hour, 2 hours)
3. Click "Predict"
4. See AI-predicted crowd count

### Graphs:
- Peak crowd over time
- Average crowd trends
- Forecasted crowd

---

## ⚙️ Configuration:

### Change Your Hospital Location:

Edit `detection.py`:
```python
CAMERAS = [
    {"source": 0, "coordinates": {"latitude": YOUR_LAT, "longitude": YOUR_LNG}},
]
```

Find your coordinates: https://www.latlong.net/

### Multiple Cameras:

If you have multiple webcams:
```python
CAMERAS = [
    {"source": 0, "coordinates": {"latitude": 13.0569, "longitude": 80.2425}},
    {"source": 1, "coordinates": {"latitude": 13.0604, "longitude": 80.2548}},
]
```

### Adjust Detection:

**More Sensitive** (detects more people):
```python
if confidence > 0.3:  # Lower = more sensitive
```

**Less Sensitive** (fewer false positives):
```python
if confidence > 0.5:  # Higher = less sensitive
```

**Faster Processing** (lower accuracy):
```python
frame_skip = 10  # Process every 10th frame
```

---

## 🎯 Best Practices:

### Camera Placement:
- ✅ Point at entrance/doorway
- ✅ 6-8 feet height
- ✅ Good lighting
- ❌ Avoid direct sunlight
- ❌ Don't point at walls

### For Accurate Counts:
- Stand 3-10 feet from camera
- Ensure good lighting
- Avoid crowded/overlapping people
- Test with different positions

### Performance:
- Close other camera apps (Zoom, Teams, etc.)
- Increase `frame_skip` if laggy
- Reduce frame width if slow

---

## 🔧 Troubleshooting:

### ❌ Webcam Won't Open
```
Error: Could not open webcam
```
**Fix:**
1. Close Zoom, Teams, Skype
2. Check Windows camera permissions
3. Try `source: 1` instead of `source: 0`
4. Run `python test_webcam.py`

### ❌ No People Detected
```
Count always shows 0
```
**Fix:**
1. Check lighting (needs to be bright)
2. Stand closer to camera (3-6 feet)
3. Lower confidence to 0.3
4. Make sure you're in frame

### ❌ MongoDB Error
```
MongoDB connection failed
```
**Fix:**
```powershell
net start MongoDB
```

### ❌ Dashboard Not Updating
**Fix:**
1. Refresh browser (Ctrl + F5)
2. Check console for "✓ Server: Data sent"
3. Verify Node.js server is running
4. Check `http://localhost:3000/data`

---

## 📊 Data Flow:

```
Your Webcam
    ↓
AI Detection (MobileNet SSD)
    ↓
Count People
    ↓
MongoDB Database
    ↓
Node.js Server (port 3000)
    ↓
Web Dashboard (Browser)
    ↓
Flask ML Model (port 5000)
    ↓
Predictions & Analytics
```

---

## 🎨 Customization Ideas:

### Add Hospital Name to Video:
```python
cv2.putText(frame, "Apollo Hospital", (5, 90), 
            cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
```

### Change Box Color:
```python
cv2.rectangle(frame, (startX, startY), (endX, endY), 
              (0, 255, 0), 2)  # Green boxes
```

### Save Video Recording:
```python
out = cv2.VideoWriter('output.avi', 
                      cv2.VideoWriter_fourcc(*'XVID'), 
                      20.0, (640, 480))
out.write(frame)
```

---

## 🔒 Privacy & Security:

- ✅ All processing is local (no cloud upload)
- ✅ Only count is saved (no images/video)
- ✅ No facial recognition
- ✅ No personal data collected
- ✅ GDPR/Privacy compliant

---

## 📞 Quick Commands:

```powershell
# Test webcam
python test_webcam.py

# Add historical data
python populate_historical_data.py

# Start system
.\start.bat

# Start only detection
python detection.py

# Start only server
node server.js

# Start only ML model
python app_model.py
```

---

## 🎓 How It Works:

### AI Model: MobileNet SSD
- Pre-trained on COCO dataset
- Detects 20+ object classes
- We filter for "person" class only
- 40% confidence threshold
- Real-time processing

### Detection Process:
1. Capture frame from webcam
2. Resize to 400px width (speed)
3. Convert to blob format
4. Run through neural network
5. Filter for "person" detections
6. Draw boxes and count
7. Send to database

---

## ✅ You're All Set!

Run `.\start.bat` and watch your webcam detect people in real-time! 🎉

The web dashboard will show live updates from your camera on the map.

**Happy Monitoring!** 🏥📹
