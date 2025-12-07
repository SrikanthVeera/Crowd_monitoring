"""
Quick test to check if Flask server is working
"""
import requests
import json

print("=" * 60)
print("Testing Flask ML Server")
print("=" * 60)

# Test 1: Check if server is running
print("\n1. Checking if Flask server is running on port 5000...")
try:
    response = requests.get('http://127.0.0.1:5000/', timeout=2)
    print("✓ Flask server is running!")
except requests.exceptions.ConnectionError:
    print("✗ Flask server is NOT running!")
    print("\nTo start Flask server:")
    print("  python app_model.py")
    exit(1)
except Exception as e:
    print(f"✗ Error: {e}")
    exit(1)

# Test 2: Test prediction endpoint
print("\n2. Testing /predict endpoint...")
try:
    data = {
        'latitude': 13.0569,
        'longitude': 80.2425,
        'time_interval': 30
    }
    response = requests.post('http://127.0.0.1:5000/predict', 
                            json=data,
                            headers={'Content-Type': 'application/json'})
    
    if response.status_code == 200:
        result = response.json()
        print(f"✓ Prediction works! Predicted count: {result.get('predicted_count', 'N/A')}")
    else:
        print(f"✗ Prediction failed with status: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"✗ Error testing prediction: {e}")

# Test 3: Test past_trend endpoint
print("\n3. Testing /past_trend endpoint...")
try:
    data = {
        'latitude': 13.0569,
        'longitude': 80.2425,
        'time_interval': 30
    }
    response = requests.post('http://127.0.0.1:5000/past_trend', 
                            json=data,
                            headers={'Content-Type': 'application/json'})
    
    if response.status_code == 200:
        result = response.json()
        trend_data = result.get('trend_data', [])
        print(f"✓ Past trend works! Got {len(trend_data)} data points")
        if len(trend_data) > 0:
            print(f"   Sample: {trend_data[0]}")
    else:
        print(f"✗ Past trend failed with status: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"✗ Error testing past trend: {e}")

print("\n" + "=" * 60)
print("Test Complete!")
print("=" * 60)
