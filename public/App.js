document.addEventListener('DOMContentLoaded', () => {
    const map = L.map('map').setView([13.0569, 80.2425], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add legend to map
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'legend');
        div.innerHTML = `
            <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.3);">
                <h4 style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold;">Crowd Safety Level</h4>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #00ff00; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>SAFE</strong> (0-30 people)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #ffff00; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>MODERATE</strong> (31-60 people)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #ff9900; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>CROWDED</strong> (61-90 people)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #ff0000; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>HIGH RISK</strong> (90+ people)</span>
                </div>
            </div>
        `;
        return div;
    };
    legend.addTo(map);

    const markers = {};
    let circles = {};
    let peakCrowd = 0;
    let totalCrowd = 0;
    let numberOfShops = 0;
    const shopNames = {
        '13.0569,80.2425': 'Apollo Hospitals Chennai',
        '13.0604,80.2548': 'Fortis Malar Hospital',
        '13.0097,80.2209': 'MIOT International',
        '13.0338,80.2314': 'Kauvery Hospital',
        '13.0878,80.2785': 'Government General Hospital',
    };

    function getCrowdLevel(count) {
        // Define crowd thresholds
        if (count <= 30) {
            return { color: '#00ff00', level: 'SAFE', icon: '✓' }; // Green
        } else if (count <= 60) {
            return { color: '#ffff00', level: 'MODERATE', icon: '⚠' }; // Yellow
        } else if (count <= 90) {
            return { color: '#ff9900', level: 'CROWDED', icon: '⚠' }; // Orange
        } else {
            return { color: '#ff0000', level: 'HIGH RISK', icon: '✕' }; // Red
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

    function updateMap() {
        totalCrowd = 0;
        numberOfShops = 0;

        fetch('/data')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                const fetchedData = data.data;
                let maxCrowd = 0;
                let minCrowd = Infinity;
                let minCrowdLocation = '';
                let maxShopName = '';
                let minShopName = '';
                
                fetchedData.forEach(item => {
                    const latitude = item.coordinates.latitude.toFixed(4);  
                    const longitude = item.coordinates.longitude.toFixed(4); 
                    const key = `${latitude},${longitude}`;

                    const shopName = shopNames[key] || 'Unknown Hospital';
                    const crowdInfo = getCrowdLevel(item.count);
                    
                    // Create popup content with safety status
                    const popupContent = `
                        <div style="font-family: Arial; min-width: 200px;">
                            <h3 style="margin: 0 0 10px 0; color: #333;">${shopName}</h3>
                            <div style="margin: 5px 0;">
                                <strong>Current Crowd:</strong> ${item.count} people
                            </div>
                            <div style="margin: 5px 0; padding: 8px; background-color: ${crowdInfo.color}; 
                                        border-radius: 5px; text-align: center; font-weight: bold;
                                        color: ${item.count > 60 ? 'white' : 'black'};">
                                ${crowdInfo.icon} ${crowdInfo.level}
                            </div>
                            <div style="margin-top: 10px; font-size: 12px; color: #666;">
                                ${crowdInfo.level === 'SAFE' ? '✓ Low crowd - Safe to visit' : 
                                  crowdInfo.level === 'MODERATE' ? '⚠ Moderate crowd - Exercise caution' :
                                  crowdInfo.level === 'CROWDED' ? '⚠ High crowd - Consider waiting' :
                                  '✕ Very crowded - Avoid if possible'}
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

                    if (circles[key]) {
                        circles[key].forEach(circle => map.removeLayer(circle));
                    }
                    circles[key] = [];

                    const greenCircle = L.circle([item.coordinates.latitude, item.coordinates.longitude], {
                        color: 'green',
                        fillColor: 'green',
                        fillOpacity: 0.3,
                        radius: 50 
                    }).addTo(map);
                    circles[key].push(greenCircle);

                    if (item.count >= 2) {
                        const yellowCircle = L.circle([item.coordinates.latitude, item.coordinates.longitude], {
                            color: 'yellow',
                            fillColor: 'yellow',
                            fillOpacity: 0.5,
                            radius: 30 
                        }).addTo(map);
                        circles[key].push(yellowCircle);
                    }

                    if (item.count >= 5) {
                        const redCircle = L.circle([item.coordinates.latitude, item.coordinates.longitude], {
                            color: 'red',
                            fillColor: 'red',
                            fillOpacity: 0.6,
                            radius: 45 
                        }).addTo(map);
                        circles[key].push(redCircle);
                    }

                    if (item.count > maxCrowd) {
                        maxCrowd = item.count;
                        maxCrowdLocation = key;
                        maxShopName = shopNames[maxCrowdLocation] || 'Unknown Shop';
                    }
                    if (item.count < minCrowd) {
                        minCrowd = item.count;
                        minCrowdLocation = key;
                        minShopName = shopNames[minCrowdLocation] || 'Unknown Shop';
                    }

                    totalCrowd += item.count;
                    numberOfShops++;
                });

                const averageCrowd = numberOfShops > 0 ? (totalCrowd / numberOfShops).toFixed(2) : 0;
                peakCrowd = maxCrowd;

                document.getElementById('peak-crowd').textContent = peakCrowd;
                document.getElementById('average-crowd').textContent = averageCrowd;
                document.getElementById('preferred-shop').textContent = minCrowdLocation ? `Shop Name: ${minShopName} with crowd: ${minCrowd}` : 'No data available';
                document.getElementById('avoid-shop').textContent = maxCrowdLocation ? `Shop Name: ${maxShopName} with crowd: ${maxCrowd}` : 'No data available';
            })
            .catch(error => {
                console.error('Error fetching data:', error);
            });
    }

    document.getElementById('search-button').addEventListener('click', () => {
        const searchInput = document.getElementById('search-shop').value.trim().toLowerCase();
        let found = false;

        for (const [coordinates, name] of Object.entries(shopNames)) {
            if (name.toLowerCase() === searchInput) {
                const [latitude, longitude] = coordinates.split(',').map(Number);
                const count = markers[coordinates] ? markers[coordinates].getPopup().getContent().match(/Shop Count: (\d+)/)[1] : 'N/A';

                document.getElementById('search-result').textContent = `Shop Name: ${name}, Coordinates: ${latitude}, ${longitude}, Crowd Count: ${count}`;
                map.setView([latitude, longitude], 16); // Zoom in on the found shop
                found = true;
                break;
            }
        }

        if (!found) {
            document.getElementById('search-result').textContent = 'Shop not found.';
        }
    });

    updateMap();
    setInterval(updateMap, 5000);
});
