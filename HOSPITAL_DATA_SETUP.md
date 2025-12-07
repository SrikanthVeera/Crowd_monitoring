# Hospital Crowd Data Setup Guide

## Current Setup: Realistic Simulated Data

The system now generates **realistic crowd data** for Tamil Nadu hospitals based on:

### 🏥 Hospitals Monitored:
1. **Apollo Hospitals Chennai** (Greams Road)
2. **Fortis Malar Hospital** (Adyar)
3. **MIOT International** (Manapakkam)
4. **Kauvery Hospital** (Alwarpet)
5. **Government General Hospital** (Park Town)

### 📊 Realistic Patterns:
- **Peak Hours**: 9 AM - 12 PM, 4 PM - 7 PM (30-60% more crowd)
- **Weekdays**: Busier than weekends
- **Government Hospitals**: 30-60% more crowded than private
- **Night Time**: 50-70% less crowd
- **Random Variations**: ±15% for natural fluctuations

---

## How to Run:

### Option 1: Realistic Simulated Data (Current)
```powershell
.\start.bat
```
This will:
1. Start Node.js server (port 3000)
2. Start Flask prediction server (port 5000)
3. Start realistic data generator

Then open: `http://localhost:3000/crowd`

### Option 2: Use Real Cameras

To use **real hospital cameras**, edit `detection.py`:

```python
CAMERAS = [
    {
        "source": "rtsp://your-camera-ip:554/stream",  # RTSP camera
        "coordinates": {"latitude": 13.0569, "longitude": 80.2425}
    },
    {
        "source": "http://192.168.1.100:8080/video",  # IP Webcam
        "coordinates": {"latitude": 13.0604, "longitude": 80.2548}
    },
    {
        "source": 0,  # USB webcam (0, 1, 2, etc.)
        "coordinates": {"latitude": 13.0097, "longitude": 80.2209}
    }
]
```

Then run:
```powershell
python detection.py
```

---

## Getting Real Hospital Data:

### Method 1: Partner with Hospitals
- Contact hospital administration
- Request access to entrance CCTV feeds
- Get RTSP stream URLs or API access

### Method 2: Install Your Own Cameras
- Install cameras at hospital entrances (with permission)
- Use IP cameras or USB webcams
- Configure camera URLs in `detection.py`

### Method 3: Use Public APIs (if available)
- Some hospitals may provide crowd APIs
- Integrate API endpoints in the code

---

## Data Flow:

```
Camera/Generator → detection.py/generate_realistic_data.py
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

## Customization:

### Change Hospital Locations:
Edit coordinates in:
- `server.js`
- `public/index.html`
- `public/App.js`
- `App.js`
- `generate_realistic_data.py`

### Adjust Crowd Patterns:
Edit `generate_realistic_data.py`:
- `base_crowd`: Average crowd size
- `capacity`: Maximum capacity
- `get_time_multiplier()`: Peak hours
- `get_day_multiplier()`: Weekday patterns

---

## Notes:

⚠️ **Real hospital data requires:**
- Legal permissions
- Privacy compliance (GDPR, HIPAA equivalent)
- Hospital partnership agreements
- Camera installation permits

✅ **Current simulated data:**
- Shows realistic patterns
- Perfect for demos and testing
- No privacy concerns
- No hardware required
