# 🔧 Fix Hospital Comparison Feature

## Problem: Comparison Chart Not Working

If the "Compare Hospital Trends" section shows a blank chart or error, follow these steps:

---

## ✅ Quick Fix (3 Steps):

### Step 1: Start Flask ML Server
```powershell
python app_model.py
```

You should see:
```
Model trained successfully with X records!
 * Running on http://127.0.0.1:5000
```

### Step 2: Test Flask Server
```powershell
python test_flask.py
```

Should show:
```
✓ Flask server is running!
✓ Prediction works!
✓ Past trend works!
```

### Step 3: Refresh Dashboard
Open: `http://localhost:3000/crowd`

Scroll to "Compare Hospital Trends" and click "Compare Hospitals"

---

## 🚀 Easy Way: Use start_all.bat

```powershell
.\start_all.bat
```

This automatically:
1. Checks/starts MongoDB
2. Starts Node.js server
3. Starts Flask ML server
4. Tests all services
5. Opens dashboard

---

## 🔍 Troubleshooting:

### Error: "Failed to fetch data"

**Cause:** Flask server not running

**Fix:**
```powershell
# In a new PowerShell window:
python app_model.py
```

Keep this window open!

---

### Error: "No data available for this location"

**Cause:** No historical data in MongoDB

**Fix:**
```powershell
python populate_historical_data.py
```

This creates 7 days of sample data.

---

### Error: Chart shows "Loading..." forever

**Cause:** Flask server crashed or port 5000 blocked

**Fix:**
1. Check Flask window for errors
2. Restart Flask:
   ```powershell
   python app_model.py
   ```
3. Check if port 5000 is free:
   ```powershell
   netstat -ano | findstr :5000
   ```

---

### Error: "MongoDB connection failed"

**Cause:** MongoDB not running

**Fix:**
```powershell
net start MongoDB
```

Or run as Administrator:
```powershell
Start-Service MongoDB
```

---

## 📊 How Comparison Works:

### Backend (Flask - Port 5000):
1. Receives hospital coordinates
2. Queries MongoDB for historical data
3. Uses ML model to predict past trends
4. Returns 48 data points (24 hours)

### Frontend (Browser):
1. User selects 2 hospitals
2. Clicks "Compare Hospitals"
3. Fetches data from Flask API
4. Draws line chart with Chart.js

### Data Flow:
```
User clicks Compare
    ↓
JavaScript calls fetchPastTrend()
    ↓
POST to http://127.0.0.1:5000/past_trend
    ↓
Flask ML model predicts trends
    ↓
Returns JSON with trend_data
    ↓
Chart.js draws comparison graph
```

---

## 🎯 Manual Test:

### Test Flask API directly:

```powershell
curl -X POST http://127.0.0.1:5000/past_trend `
  -H "Content-Type: application/json" `
  -d '{"latitude": 13.0569, "longitude": 80.2425, "time_interval": 30}'
```

Should return JSON with trend_data array.

---

## ⚙️ Configuration:

### Change Time Range:

Edit `public/index.html`, line ~862:
```javascript
const timeInterval = 30;  // Change to 60 for hourly data
```

### Change Number of Data Points:

Edit `app_model.py`, line ~117:
```python
for i in range(0, 48):  # Change 48 to more/less points
```

---

## 🐛 Common Issues:

### 1. Port 5000 Already in Use

**Symptoms:** Flask won't start, says "Address already in use"

**Fix:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Restart Flask
python app_model.py
```

### 2. CORS Error in Browser Console

**Symptoms:** "Access-Control-Allow-Origin" error

**Fix:** Already fixed in `app_model.py` with:
```python
from flask_cors import CORS
CORS(app)
```

### 3. Chart Not Responsive

**Symptoms:** Chart doesn't fit screen

**Fix:** Already fixed with:
```javascript
responsive: true,
maintainAspectRatio: true
```

---

## ✅ Verification Checklist:

Before using comparison feature, verify:

- [ ] MongoDB is running
- [ ] Node.js server running on port 3000
- [ ] Flask server running on port 5000
- [ ] Historical data exists in MongoDB
- [ ] Browser console shows no errors (F12)
- [ ] Can access http://localhost:3000/crowd
- [ ] Can access http://localhost:5000 (shows Flask page)

---

## 📞 Still Not Working?

### Check Browser Console (F12):
Look for errors like:
- `Failed to fetch` → Flask not running
- `404 Not Found` → Wrong URL
- `500 Internal Server Error` → Flask crashed

### Check Flask Terminal:
Look for errors like:
- `No data available` → Run populate_historical_data.py
- `KeyError` → Data structure mismatch
- `Connection refused` → MongoDB not running

### Check Node.js Terminal:
Should show:
```
✓ Server is running on http://localhost:3000
✓ MongoDB connected successfully
```

---

## 🎓 Understanding the Feature:

### What It Does:
- Compares crowd trends between 2 hospitals
- Shows past 24 hours of predicted crowd levels
- Uses ML model trained on historical data
- Updates in real-time

### What You See:
- Line chart with 2 colored lines
- X-axis: Time (hours)
- Y-axis: Crowd count (people)
- Legend: Hospital names

### Use Cases:
- Find which hospital is less crowded
- Identify peak hours for each hospital
- Plan visits based on trends
- Compare government vs private hospitals

---

## 🚀 Quick Commands:

```powershell
# Start everything
.\start_all.bat

# Test Flask only
python test_flask.py

# Populate data
python populate_historical_data.py

# Restart Flask
taskkill /F /IM python.exe
python app_model.py

# Restart Node
taskkill /F /IM node.exe
node server.js
```

---

## ✨ Success Indicators:

When working correctly, you should see:
1. Two dropdown menus with hospital names
2. "Compare Hospitals" button
3. After clicking: Line chart with 2 colored lines
4. Chart shows past 24 hours of data
5. Smooth lines with different colors
6. Legend showing hospital names

---

**Need more help?** Check the browser console (F12) and Flask terminal for specific error messages.
