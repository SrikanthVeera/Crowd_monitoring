"""
Populate MongoDB with historical crowd data for Tamil Nadu hospitals
This creates past data so predictions and graphs work immediately
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
import random

# MongoDB connection
client = MongoClient("mongodb://127.0.0.1:27017")
db = client['home']
collection = db['blogs']

# Tamil Nadu Hospitals
HOSPITALS = [
    {"name": "Apollo Hospitals Chennai", "latitude": 13.0569, "longitude": 80.2425, "base": 80},
    {"name": "Fortis Malar Hospital", "latitude": 13.0604, "longitude": 80.2548, "base": 70},
    {"name": "MIOT International", "latitude": 13.0097, "longitude": 80.2209, "base": 90},
    {"name": "Kauvery Hospital", "latitude": 13.0338, "longitude": 80.2314, "base": 65},
    {"name": "Government General Hospital", "latitude": 13.0878, "longitude": 80.2785, "base": 150}
]

def get_crowd_for_time(base_crowd, hour, day_of_week):
    """Calculate realistic crowd based on time and day"""
    # Time multiplier
    if 9 <= hour <= 12:
        time_mult = random.uniform(1.3, 1.6)
    elif 16 <= hour <= 19:
        time_mult = random.uniform(1.2, 1.5)
    elif 6 <= hour <= 8:
        time_mult = random.uniform(0.8, 1.1)
    elif 20 <= hour <= 23:
        time_mult = random.uniform(0.6, 0.9)
    else:
        time_mult = random.uniform(0.3, 0.5)
    
    # Day multiplier
    if day_of_week < 5:  # Weekday
        day_mult = random.uniform(1.0, 1.2)
    elif day_of_week == 5:  # Saturday
        day_mult = random.uniform(0.8, 1.0)
    else:  # Sunday
        day_mult = random.uniform(0.6, 0.8)
    
    count = int(base_crowd * time_mult * day_mult * random.uniform(0.9, 1.1))
    return max(5, count)

def populate_data(days=7):
    """Populate database with historical data"""
    print(f"Populating {days} days of historical data...")
    print("=" * 60)
    
    records_added = 0
    end_time = datetime.now()
    start_time = end_time - timedelta(days=days)
    
    current_time = start_time
    
    while current_time <= end_time:
        for hospital in HOSPITALS:
            count = get_crowd_for_time(
                hospital['base'],
                current_time.hour,
                current_time.weekday()
            )
            
            data = {
                'coordinates': {
                    'latitude': hospital['latitude'],
                    'longitude': hospital['longitude']
                },
                'count': count,
                'timestamp': current_time.strftime('%Y-%m-%d %H:%M:%S')
            }
            
            collection.insert_one(data)
            records_added += 1
            
            if records_added % 100 == 0:
                print(f"Added {records_added} records...")
        
        # Increment by 30 minutes
        current_time += timedelta(minutes=30)
    
    print("=" * 60)
    print(f"✓ Successfully added {records_added} historical records!")
    print(f"✓ Data range: {start_time.strftime('%Y-%m-%d')} to {end_time.strftime('%Y-%m-%d')}")
    print(f"✓ Hospitals: {len(HOSPITALS)}")
    print("\nYou can now:")
    print("1. Run the application: .\\start.bat")
    print("2. View predictions and historical trends")
    print("3. Compare hospital crowd patterns")

if __name__ == "__main__":
    try:
        # Clear existing data (optional)
        print("Clearing existing data...")
        collection.delete_many({})
        
        # Populate with 7 days of data
        populate_data(days=7)
        
    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure MongoDB is running!")
