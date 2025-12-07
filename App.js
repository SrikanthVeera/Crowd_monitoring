document.addEventListener('DOMContentLoaded', () => {
    const map = L.map('map').setView([13.0569, 80.2425], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const markers = {};
    let peakCrowd = 0;
    let totalCrowd = 0;
    let numberOfShops = 0;

    function getCrowdLevel(count) {
        if (count <= 30) {
            return { color: '#00ff00', level: 'SAFE', icon: '✓' };
        } else if (count <= 60) {
            return { color: '#ffff00', level: 'MODERATE', icon: '⚠' };
        } else if (count <= 90) {
            return { color: '#ff9900', level: 'CROWDED', icon: '⚠' };
        } else {
            return { color: '#ff0000', level: 'HIGH RISK', icon: '✕' };
        }
    }

    function createIcon(count) {
        const crowdInfo = getCrowdLevel(count);
        return L.divIcon({
            className: 'custom-icon',
            html: `<div style="
                background-color: ${crowdInfo.color}; 
                width: 30px; 
                height: 30px; 
                border-radius: 50%; 
                border: 3px solid white;
                box-shadow: 0 0 10px rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                font-weight: bold;
                color: ${count > 60 ? 'white' : 'black'};
            ">${crowdInfo.icon}</div>`,
            iconSize: [30, 30]
        });
    }

    // Fetch and update the map with current data
    function updateMap() {
        fetch('/data')
            .then(response => response.json())
            .then(data => {
                let maxCrowd = 0;
                let minCrowd = Infinity;
                let minCrowdLocation = '';

                totalCrowd = 0;
                numberOfShops = 0;

                data.forEach(item => {
                    const key = `${item.coordinates.latitude},${item.coordinates.longitude}`;
                    const crowdInfo = getCrowdLevel(item.count);
                    
                    const popupContent = `
                        <div style="font-family: Arial; min-width: 200px;">
                            <h3 style="margin: 0 0 10px 0;">Hospital</h3>
                            <div><strong>Crowd:</strong> ${item.count} people</div>
                            <div style="margin-top: 8px; padding: 8px; background-color: ${crowdInfo.color}; 
                                        border-radius: 5px; text-align: center; font-weight: bold;
                                        color: ${item.count > 60 ? 'white' : 'black'};">
                                ${crowdInfo.icon} ${crowdInfo.level}
                            </div>
                        </div>
                    `;

                    if (!markers[key]) {
                        const marker = L.marker([item.coordinates.latitude, item.coordinates.longitude], 
                            { icon: createIcon(item.count) }).addTo(map)
                            .bindPopup(popupContent);
                        markers[key] = marker;
                    } else {
                        markers[key].setPopupContent(popupContent);
                        markers[key].setIcon(createIcon(item.count));
                    }

                    // Calculate statistics
                    if (item.count > maxCrowd) {
                        maxCrowd = item.count;
                    }
                    if (item.count < minCrowd) {
                        minCrowd = item.count;
                        minCrowdLocation = `${item.coordinates.latitude},${item.coordinates.longitude}`;
                    }

                    totalCrowd += item.count;
                    numberOfShops++;
                });

                // Update statistics
                const averageCrowd = numberOfShops > 0 ? (totalCrowd / numberOfShops).toFixed(2) : 0;
                peakCrowd = maxCrowd;

                document.getElementById('peak-crowd').textContent = peakCrowd;
                document.getElementById('average-crowd').textContent = averageCrowd;
                document.getElementById('preferred-shop').textContent = minCrowdLocation ? 
                    `Shop Location: ${minCrowdLocation} with crowd: ${minCrowd}` : 'No data available';
            })
            .catch(error => {
                console.error('Error fetching data:', error);
            });
    }

    // Function to fetch and display historical data for a selected location
    function fetchHistoricalData(lat, lng, minutes) {
        fetch(`/history?lat=${lat}&lng=${lng}&minutes=${minutes}`)
            .then(response => response.json())
            .then(data => {
                const historyContainer = document.getElementById('history');
                historyContainer.innerHTML = '';

                data.forEach(item => {
                    const historyItem = document.createElement('div');
                    historyItem.textContent = `Time: ${item.timestamp}, Count: ${item.count}`;
                    historyContainer.appendChild(historyItem);
                });
            })
            .catch(error => {
                console.error('Error fetching historical data:', error);
            });
    }

    updateMap();
    setInterval(updateMap, 5000);

    // Event listener for viewing historical data
    document.getElementById('view-history').addEventListener('click', () => {
        const lat = document.getElementById('lat').value;
        const lng = document.getElementById('lng').value;
        const minutes = document.getElementById('time-range').value;

        if (lat && lng && minutes) {
            fetchHistoricalData(lat, lng, minutes);
        }
    });
    document.addEventListener('DOMContentLoaded', () => {
        const map = L.map('map').setView([13.0569, 80.2425], 13);
    
        // Adding OpenStreetMap tiles (background)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    
        // Step 1: Initialize heatmap layer (but leave it empty for now)
        let heat = L.heatLayer([], { radius: 25 }).addTo(map);
    
        // Step 2: Fetch data from server and update heatmap
        function updateHeatmap() {
            fetch('/data')  // Assuming your crowd data is at /data
                .then(response => response.json())  // Convert the response to JSON
                .then(data => {
                    // Step 3: Prepare the heatmap data in the format [lat, lng, intensity]
                    const heatmapData = data.map(item => [
                        item.coordinates.latitude, 
                        item.coordinates.longitude, 
                        item.count // Use crowd count as intensity
                    ]);
    
                    // Step 4: Update the heatmap layer with new data
                    heat.setLatLngs(heatmapData);
                })
                .catch(error => {
                    console.error('Error fetching heatmap data:', error);
                });
        }
    
        // Step 5: Update the heatmap every 5 seconds to reflect changes in crowd data
        updateHeatmap();  // Run it once to load data initially
        setInterval(updateHeatmap, 5000);  // Run it every 5 seconds
    });
    
});
