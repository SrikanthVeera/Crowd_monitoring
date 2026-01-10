// Global State
let map;
let markers = {};
let circles = {};
let peakCrowdChart, avgCrowdChart, forecastCrowdChart, trendChart;
let timeLabels = [], peakData = [], avgData = [], forecastData = [];

// Configuration
const shopNames = {
    '13.0569,80.2425': 'Apollo Hospitals Chennai',
    '13.0604,80.2548': 'Fortis Malar Hospital',
    '13.0097,80.2209': 'MIOT International',
    '13.0338,80.2314': 'Kauvery Hospital',
    '13.0878,80.2785': 'Government General Hospital',
};

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initCharts();
    setupInteractions();

    // Initial Data Fetch
    updateDashboard();
    // Periodic Updates
    setInterval(updateDashboard, 5000);
});

// --- Map Logic ---

function initMap() {
    map = L.map('map').setView([13.0569, 80.2425], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    addLegend(map);
}

function addLegend(map) {
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = function () {
        const div = L.DomUtil.create('div', 'legend');
        div.innerHTML = `
            <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.3);">
                <h4 style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold;">Crowd Safety Level</h4>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #10b981; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>SAFE</strong> (0-30)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #f59e0b; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>MODERATE</strong> (31-60)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #f97316; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>CROWDED</strong> (61-90)</span>
                </div>
                <div style="margin: 5px 0; display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #ef4444; border-radius: 50%; margin-right: 8px;"></div>
                    <span style="font-size: 12px;"><strong>HIGH RISK</strong> (90+)</span>
                </div>
            </div>
        `;
        return div;
    };
    legend.addTo(map);
}

function getCrowdLevel(count) {
    if (count <= 30) return { color: '#10b981', level: 'SAFE', icon: '✓', className: 'text-green-500' };
    else if (count <= 60) return { color: '#f59e0b', level: 'MODERATE', icon: '⚠', className: 'text-yellow-500' };
    else if (count <= 90) return { color: '#f97316', level: 'CROWDED', icon: '⚠', className: 'text-orange-500' };
    else return { color: '#ef4444', level: 'HIGH RISK', icon: '✕', className: 'text-red-500' };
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
            font-size: 12px;
            font-weight: bold;
            color: white;
        ">${count}</div>`,
        iconSize: [30, 30]
    });
}

// --- Chart Logic ---

function initCharts() {
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#4b5563' } } // Dark gray text
        },
        scales: {
            x: {
                title: { display: true, text: 'Time', color: '#6b7280' },
                ticks: { color: '#6b7280' },
                grid: { color: '#e5e7eb' }
            },
            y: {
                title: { display: true, text: 'Crowd Count', color: '#6b7280' },
                ticks: { color: '#6b7280' },
                grid: { color: '#e5e7eb' },
                beginAtZero: true
            }
        }
    };

    peakCrowdChart = new Chart(document.getElementById('peakCrowdChart').getContext('2d'), {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [{
                label: 'Peak Crowd',
                data: peakData,
                borderColor: '#10b981', // Emerald 500
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: commonOptions
    });

    avgCrowdChart = new Chart(document.getElementById('avgCrowdChart').getContext('2d'), {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [{
                label: 'Average Crowd',
                data: avgData,
                borderColor: '#8b5cf6', // Violet 500
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: commonOptions
    });

    forecastCrowdChart = new Chart(document.getElementById('forecastCrowdChart').getContext('2d'), {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [{
                label: 'Forecasted Crowd',
                data: forecastData,
                borderColor: '#f59e0b', // Amber 500
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: commonOptions
    });
}

// --- Data Fetching & Updates ---

function updateDashboard() {
    fetch('/data')
        .then(res => res.ok ? res.json() : Promise.reject(res.statusText))
        .then(data => {
            const fetchedData = data.data;
            let maxCrowd = 0;
            let totalCrowd = 0;
            let numberOfShops = 0;
            let minCrowd = Infinity;
            let minCrowdLocation = '';
            let maxCrowdLocation = '';

            // Map Update Logic
            fetchedData.forEach(item => {
                const latitude = item.coordinates.latitude.toFixed(4);
                const longitude = item.coordinates.longitude.toFixed(4);
                const key = `${latitude},${longitude}`;
                const shopName = shopNames[key] || 'Unknown Hospital';
                const crowdInfo = getCrowdLevel(item.count);

                // Track Stats
                totalCrowd += item.count;
                numberOfShops++;
                if (item.count > maxCrowd) {
                    maxCrowd = item.count;
                    maxCrowdLocation = key;
                }
                if (item.count < minCrowd) {
                    minCrowd = item.count;
                    minCrowdLocation = key;
                }

                // Update Markers
                const popupContent = `
                    <div style="font-family: 'Inter', sans-serif; min-width: 200px;">
                        <h3 style="margin: 0 0 10px 0; color: #111827; font-weight: 600;">${shopName}</h3>
                        <div style="margin: 5px 0; color: #374151;">
                            <strong>Count:</strong> ${item.count} people
                        </div>
                        <div style="margin: 5px 0; padding: 6px 10px; background-color: ${crowdInfo.color}; 
                                    border-radius: 20px; text-align: center; font-weight: bold; font-size: 0.8em;
                                    color: white; display: inline-block;">
                            ${crowdInfo.level}
                        </div>
                    </div>
                `;

                if (!markers[key]) {
                    markers[key] = L.marker([item.coordinates.latitude, item.coordinates.longitude],
                        { icon: createIcon(item.count) }).addTo(map).bindPopup(popupContent);
                } else {
                    markers[key].setPopupContent(popupContent);
                    markers[key].setIcon(createIcon(item.count));
                }

                // Update Circles
                if (circles[key]) circles[key].forEach(c => map.removeLayer(c));
                circles[key] = [];

                // Add circles based on density
                if (item.count > 0) circles[key].push(L.circle([item.coordinates.latitude, item.coordinates.longitude], { color: '#10b981', fillColor: '#10b981', fillOpacity: 0.2, radius: 50 }).addTo(map));
                if (item.count >= 30) circles[key].push(L.circle([item.coordinates.latitude, item.coordinates.longitude], { color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.3, radius: 30 }).addTo(map));
                if (item.count >= 60) circles[key].push(L.circle([item.coordinates.latitude, item.coordinates.longitude], { color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.4, radius: 45 }).addTo(map));
            });

            // Update DOM Stats
            const averageCrowd = numberOfShops > 0 ? (totalCrowd / numberOfShops).toFixed(1) : 0;
            const forecastedCrowd = Math.round(maxCrowd * 1.1);

            document.getElementById('peak-crowd').textContent = maxCrowd;
            document.getElementById('average-crowd').textContent = averageCrowd;

            const minShopName = shopNames[minCrowdLocation] || 'No Data';
            const maxShopName = shopNames[maxCrowdLocation] || 'No Data';

            document.getElementById('preferred-shop').innerHTML = minCrowdLocation ? `<strong>${minShopName}</strong> (${minCrowd})` : 'No data';
            document.getElementById('avoid-shop').innerHTML = maxCrowdLocation ? `<strong>${maxShopName}</strong> (${maxCrowd})` : 'No data';

            // Chart Data Update
            const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

            if (timeLabels.length >= 10) { // Keep last 10 points
                timeLabels.shift();
                peakData.shift();
                avgData.shift();
                forecastData.shift();
            }

            timeLabels.push(currentTime);
            peakData.push(maxCrowd);
            avgData.push(averageCrowd);
            forecastData.push(forecastedCrowd);

            peakCrowdChart.update();
            avgCrowdChart.update();
            forecastCrowdChart.update();

        })
        .catch(err => console.error('Error fetching dashboard data:', err));
}


// --- Interactions (Search, Predict, Comparison) ---

function setupInteractions() {
    // Search Button
    document.getElementById('search-button').addEventListener('click', searchShop);

    // Prediction Form
    const predictForm = document.querySelector('.info-panel form');
    if (predictForm) {
        predictForm.addEventListener('submit', (e) => {
            e.preventDefault();
            predictCount();
        });
    }

    // Comparison Button
    const compareBtn = document.querySelector('.compare-button');
    if (compareBtn) {
        compareBtn.addEventListener('click', drawChart);
    }
}


function searchShop() {
    const searchInput = document.getElementById('search-shop').value.trim().toLowerCase();
    let found = false;

    for (const [coordinates, name] of Object.entries(shopNames)) {
        if (name.toLowerCase().includes(searchInput)) {
            const [latitude, longitude] = coordinates.split(',').map(Number);
            const count = markers[coordinates] ? markers[coordinates].getPopup().getContent().match(/Count:<\/strong> (\d+)/)[1] : 'N/A';

            document.getElementById('search-result').textContent = `${name}: ${count} people`;
            map.setView([latitude, longitude], 16);
            if (markers[coordinates]) markers[coordinates].openPopup();
            found = true;
            break;
        }
    }

    if (!found) {
        document.getElementById('search-result').textContent = 'Hospital not found.';
    }
}

async function predictCount() {
    const selectedShop = document.getElementById('shop-name').value;
    const timeInterval = document.getElementById('time-interval').value;
    const [latitude, longitude] = selectedShop.split(',');

    const resultElem = document.getElementById('prediction-result');
    resultElem.textContent = 'Calculating...';

    try {
        const response = await fetch('/predict', { // Changed to relative path to avoid CORS/port issues if possible
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                time_interval: parseInt(timeInterval)
            })
        });

        // Fallback if local dev uses absolute
        // if (!response.ok) try absolute url: http://127.0.0.1:5000/predict

        const data = await response.json();
        resultElem.innerText = `Predicted crowd count: ${data.predicted_count}`;
    } catch (error) {
        console.error('Error in prediction:', error);
        // Try fallback to port 5000 if relative failed (assuming express serves frontend but flask is backend on 5000?)
        // The original code used 127.0.0.1:5000. If this is a split setup, we might need that.
        // Assuming user runs both.
        try {
            const response = await fetch('http://127.0.0.1:5000/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    time_interval: parseInt(timeInterval)
                })
            });
            const data = await response.json();
            resultElem.innerText = `Predicted crowd count: ${data.predicted_count}`;
        } catch (e2) {
            resultElem.innerText = 'Failed to fetch prediction (Is Flask running?)';
        }
    }
}

// --- Comparison Logic ---

async function fetchPastTrend(latitude, longitude, timeInterval) {
    // Same dual-fetch logic (relative first, then absolute) or just absolute if we know it's Flask
    const url = 'http://127.0.0.1:5000/past_trend'; // Keeping original URL for safety as it likely hits python backend
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude, longitude, time_interval: timeInterval })
        });
        if (!response.ok) throw new Error(response.statusText);
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        return data.trend_data;
    } catch (err) {
        console.error('Trend fetch error:', err);
        throw err;
    }
}

function formatTimeToHour(timestamp) {
    const date = new Date(timestamp);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    if (minutes >= 30) hours = (hours + 1) % 24;
    const period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes < 10 ? '00' : '30'} ${period}`;
}

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) color += letters[Math.floor(Math.random() * 16)];
    return color;
}

async function drawChart() {
    const shops = [
        { name: 'MIOT International', latitude: 13.0097, longitude: 80.2209 },
        { name: 'Fortis Malar Hospital', latitude: 13.0604, longitude: 80.2548 },
        { name: 'Apollo Hospitals Chennai', latitude: 13.0569, longitude: 80.2425 }
    ];
    const timeInterval = 30;

    const shop1Index = parseInt(document.getElementById('shop1').value);
    const shop2Index = parseInt(document.getElementById('shop2').value);
    const selectedShops = [shops[shop1Index], shops[shop2Index]];

    const ctx = document.getElementById('trendCanvas').getContext('2d');

    // Reset/Loading state
    if (trendChart) trendChart.destroy();

    // Better loading visual
    const datasets = [];
    let allTimestamps = [];

    // Note: This logic assumes sequential data fetching. 
    for (const shop of selectedShops) {
        try {
            const trendData = await fetchPastTrend(shop.latitude, shop.longitude, timeInterval);
            if (!trendData || trendData.length === 0) continue;

            const timestamps = trendData.map(item => formatTimeToHour(item.timestamp));
            const counts = trendData.map(item => Math.round(item.predicted_count));

            if (allTimestamps.length === 0) allTimestamps = timestamps;

            datasets.push({
                label: shop.name,
                data: counts,
                borderColor: getRandomColor(),
                backgroundColor: 'transparent',
                tension: 0.3,
                borderWidth: 2
            });
        } catch (err) {
            console.error(err);
        }
    }

    if (datasets.length === 0) {
        alert("No data available or backend error.");
        return;
    }

    trendChart = new Chart(ctx, {
        type: 'line',
        data: { labels: allTimestamps, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: { display: true, text: 'Hospital Crowd Trends' }
            }
        }
    });
}
