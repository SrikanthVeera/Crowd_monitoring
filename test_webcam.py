"""
Test your webcam before running the full system
"""
import cv2

print("=" * 60)
print("Webcam Test")
print("=" * 60)
print("\nTrying to open webcam...")

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("✗ ERROR: Could not open webcam!")
    print("\nTroubleshooting:")
    print("1. Make sure no other app is using the webcam")
    print("2. Check if webcam is connected properly")
    print("3. Try changing source from 0 to 1 or 2")
    exit()

print("✓ Webcam opened successfully!")
print("\nShowing webcam feed...")
print("Press 'q' to quit")
print("=" * 60)

while True:
    ret, frame = cap.read()
    
    if not ret:
        print("✗ Failed to grab frame")
        break
    
    # Add text to frame
    cv2.putText(frame, "Webcam Test - Press 'q' to quit", 
                (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
    
    cv2.imshow('Webcam Test', frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
print("\n✓ Webcam test completed!")
