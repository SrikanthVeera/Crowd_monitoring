"""
Generate realistic hospital crowd data for Tamil Nadu hospitals
This simulates realistic crowd patterns based on time, day, and hospital type
"""

import requests
import time
import random
from datetime import datetime
import json

# Tamil Nadu Hospitals with realistic crowd patterns
HOSPITALS = [
    {
        "name": "Apollo Hospitals Chennai",
        "coordinates": {"latitude": 13.0569, "longitude": 80.2425},
        "type": "private",
        "base_crowd": 80,  # Average crowd
        "capacity": 150
    },
    {
        "name": "Fortis Malar Hospital",
        "coordinates": {"latitude": 13.0604, "longitude": 80.2548},
        "type": "private",
        "base_crowd": 70,
        "capacity": 120
    },
    {
        "name": "MIOT International",
        "coordinates": {"latitude": 13.0097, "longitude": 80.2209},
        "type": "private",
        "base_crowd": 90,
        "capacity": 180
    },
    {
        "name": "Kauvery Hospital",
        "coordinates": {"latitude": 13.0338, "longitude": 80.2314},
        "type": "private",
        "base_crowd": 65,
        "capacity": 110
    },
    {
        "name": "Government General Hospital",
        "coordinates": {"latitude": 13.0878, "longitude": 80.2785},
        "type": "government",
        "base_crowd": 150,  # Government hospitals are busier
        "capacity": 300
    }
]

SERVER_URL = 'http://localhost:3000/update_data'

def get_time_multiplier():
    """Returns crowd multiplier based on time of day"""
    hour = datetime.now().hour
    
    # Peak hours: 9 AM - 12 PM and 4 PM - 7 PM
    if 9 <= hour <= 12:
        return random.uniform(1.3, 1.6)  # Morning rush
    elif 16 <= hour <= 19:
        return random.uniform(1.2, 1.5)  # Evening rush
    elif 6 <= hour <= 8:
        return random.uniform(0.8, 1.1)  # Early morning
    elif 20 <= hour <= 23:
        return random.uniform(0.6, 0.9)  # Night
    else:
        return random.uniform(0.3, 0.5)  # Late night/early morning

def get_day_multiplier():
    """Returns crowd multiplier based on day of week"""
    day = datetime.now().weekday()
    
    # Monday-Friday: busier
    if day < 5:
        return random.uniform(1.0, 1.2)
    # Saturday: moderate
    elif day == 5:
        return random.uniform(0.8, 1.0)
    # Sunday: less busy
    else:
        return random.uniform(0.6, 0.8)

def get_hospital_multiplier(hospital_type):
    """Government hospitals are generally busier"""
    if hospital_type == "government":
        return random.uniform(1.3, 1.6)
    else:
        return random.uniform(0.9, 1.1)

def generate_crowd_count(hospital):
    """Generate realistic crowd count for a hospital"""
    base = hospital["base_crowd"]
    time_mult = get_time_multiplier()
    day_mult = get_day_multiplier()
    hospital_mult = get_hospital_multiplier(hospital["type"])
    
    # Add some randomness
    random_factor = random.uniform(0.85, 1.15)
    
    count = int(base * time_mult * day_mult * hospital_mult * random_factor)
    
    # Ensure count doesn't exceed capacity
    count = min(count, hospital["capacity"])
    count = max(count, 5)  # Minimum 5 people
    
    return count

def send_data(hospital, count):
    """Send crowd data to server"""
    data = {
        'count': count,
        'coordinates': hospital['coordinates']
    }
    
    try:
        response = requests.post(SERVER_URL, json=data, headers={'Content-Type': 'application/json'})
        if response.status_code == 200:
            print(f"✓ {hospital['name']}: {count} people - Sent successfully")
        else:
            print(f"✗ {hospital['name']}: Failed (Status: {response.status_code})")
    except Exception as e:
        print(f"✗ {hospital['name']}: Error - {e}")

def main():
    print("=" * 60)
    print("Realistic Hospital Crowd Data Generator")
    print("Tamil Nadu Hospitals - Chennai")
    print("=" * 60)
    print("\nGenerating realistic crowd data every 10 seconds...")
    print("Press Ctrl+C to stop\n")
    
    while True:
        try:
            current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            print(f"\n[{current_time}]")
            
            for hospital in HOSPITALS:
                count = generate_crowd_count(hospital)
                send_data(hospital, count)
            
            print(f"\nNext update in 10 seconds...")
            time.sleep(10)
            
        except KeyboardInterrupt:
            print("\n\nStopping data generation...")
            break
        except Exception as e:
            print(f"Error: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()
