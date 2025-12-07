# Quick Start Guide - Tamil Nadu Hospital Crowd Monitoring

## 🚀 Setup (First Time Only)

### 1. Make sure MongoDB is running
```powershell
# Check if MongoDB is running
mongosh
```
If it connects, you're good! Type `exit` to close.

### 2. Populate Historical Data (for graphs and predictions)
```powershell
python populate_historical_data.py
```
This creates 7 days of realistic historical data.

### 3. Start the Application
```powershell
.\start.bat
```

### 4. Open in Browser
```
http://localhost:3000/crowd
```

---

## 📊 What You'll See:

### Real-time Dashboard:
- **Interactive Map** - Chennai with 5 hospital locations
- **Live Crowd Counts** - Updates every 10 seconds
- **Peak/Average Statistics** - Real-time calculations
- **Crowd Predictions** - ML-based forecasting
- **Hospital Comparison** - Compare trends between hospitals
- **Historical Charts** - Past crowd patterns

### Tamil Nadu Hospitals:
1. ✅ Apollo Hospitals Chennai (Greams Road)
2. ✅ Fortis Malar Hospital (Adyar)
3. ✅ MIOT International (Manapakkam)
4. ✅ Kauvery Hospital (Alwarpet)
5. ✅ Government General Hospital (Park Town)

---

## 🎯 Features:

### 1. Crowd Prediction
- Select hospital
- Choose time interval (30 min, 1 hour, 2 hours)
- Get AI-predicted crowd count

### 2. Hospital Comparison
- Compare crowd trends between any 2 hospitals
- View historical patterns
- Identify peak hours

### 3. Search Hospitals
- Search by hospital name
- View location on map
- See current crowd count

### 4. Real-time Updates
- Crowd data updates every 10 seconds
- Realistic patterns based on:
  - Time of day (peak hours: 9 AM-12 PM, 4 PM-7 PM)
  - Day of week (weekdays busier)
  - Hospital type (government hospitals busier)

---

## 🛠️ Services Running:

When you run `.\start.bat`, these services start:

1. **Node.js Server** (port 3000) - Web dashboard
2. **Flask ML Server** (port 5000) - Predictions
3. **Data Generator** - Realistic crowd data

---

## 🔧 Troubleshooting:

### MongoDB not connecting?
```powershell
# Start MongoDB service
net start MongoDB
```

### Port already in use?
```powershell
# Kill processes on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

### Prediction not working?
Make sure Flask server is running:
```powershell
python app_model.py
```

---

## 📝 To Use Real Hospital Data:

See `HOSPITAL_DATA_SETUP.md` for:
- Connecting real cameras
- Getting hospital partnerships
- Using RTSP/IP camera streams
- Privacy and legal considerations

---

## 🎨 Customization:

### Change Update Interval:
Edit `generate_realistic_data.py`:
```python
time.sleep(10)  # Change 10 to your desired seconds
```

### Adjust Crowd Patterns:
Edit hospital `base_crowd` values in `generate_realistic_data.py`

### Add More Hospitals:
Add entries to the `HOSPITALS` array in:
- `generate_realistic_data.py`
- `server.js`
- `public/index.html`

---

## 📞 Support:

For issues or questions, check:
- MongoDB connection
- Python dependencies: `pip install -r requirements.txt`
- Node.js dependencies: `npm install`
