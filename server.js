const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb'); 
const app = express();
const port = 3000;
const mongoose = require('mongoose');

const cors = require('cors');

require('dotenv').config();

const uri = process.env.mongo_URL || "mongodb://127.0.0.1:27017";

const client = new MongoClient(uri);
let collection;

async function connectToDatabase() {
    try {
        await client.connect();
        console.log('✓ MongoDB connected successfully');
        const db = client.db('home');
        collection = db.collection('blogs');
    } catch (err) {
        console.error('✗ Failed to connect to MongoDB:', err);
        console.error('⚠️  Server will continue without MongoDB. Some features may not work.');
        console.error('   Make sure MongoDB is running: net start MongoDB');
        // Don't exit - let server run without MongoDB
    }
}
app.use(express.static('admin'));
app.use(express.json());
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
});
app.use(express.static('public'));
app.use(express.json());


app.get('/crowd', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/data', async (req, res) => {
    console.log('Received request to fetch data');
    
    // Check if MongoDB is connected
    if (!collection) {
        console.log('⚠️  MongoDB not connected. Returning empty data.');
        return res.json({
            data: [],
            maxCrowd: 0,
            averageCrowd: 0,
            preferredShop: { lat: '', lng: '', count: 0 }
        });
    }
    
    try {
        console.log('Fetching data from MongoDB...');
        const data = await collection.find({}).sort({ timestamp: -1 }).limit(50).toArray();
        console.log('✓ Data fetched successfully. Number of documents:', data.length);

        let maxCrowd = 0;
        let totalCrowd = 0;
        let preferredShop = { lat: '', lng: '', count: Infinity };
        
        data.forEach(item => {
            if (item.count > maxCrowd) {
                maxCrowd = item.count;
            }
            totalCrowd += item.count;
            if (item.count < preferredShop.count) {
                preferredShop = { lat: item.coordinates.latitude, lng: item.coordinates.longitude, count: item.count };
            }
        });
        
        const averageCrowd = totalCrowd / data.length || 0;

        res.json({
            data,
            maxCrowd,
            averageCrowd: averageCrowd.toFixed(2),
            preferredShop
        });
    } catch (err) {
        console.error('Error fetching data from MongoDB:', err);
        res.status(500).json({ error: 'Error fetching data from MongoDB' });
    }
});

app.get('/history', async (req, res) => {
    const { lat, lng, minutes } = req.query;
    const timeRange = new Date(Date.now() - minutes * 60 * 1000); 

    try {
        console.log(`Fetching historical data for lat: ${lat}, lng: ${lng}, minutes: ${minutes}`);
        const data = await collection.find({
            "coordinates.latitude": parseFloat(lat),
            "coordinates.longitude": parseFloat(lng),
            timestamp: { $gte: timeRange }
        }).sort({ timestamp: -1 }).toArray();
        console.log('Historical data fetched successfully. Number of documents:', data.length);
        res.json(data);
    } catch (err) {
        console.error('Error fetching historical data from MongoDB:', err);
        res.status(500).json({ error: 'Error fetching historical data from MongoDB' });
    }
});
 
app.post('/update_data', async (req, res) => {
    const { coordinates, count } = req.body;

    // Check if MongoDB is connected
    if (!collection) {
        console.log('⚠️  MongoDB not connected. Data not saved.');
        return res.json({
            status: "warning",
            message: "MongoDB not connected",
            maxCrowd: count,
            averageCrowd: count,
            preferredShop: { lat: coordinates.latitude, lng: coordinates.longitude, count }
        });
    }

    try {
        console.log('Inserting new data into MongoDB:', { coordinates, count });
        const result = await collection.insertOne({
            coordinates,
            count,
            timestamp: new Date()
        });
        console.log("✓ Data inserted into MongoDB:", result.insertedId);

        const data = await collection.find({}).sort({ timestamp: -1 }).limit(50).toArray();
        let maxCrowd = 0;
        let totalCrowd = 0;
        let preferredShop = { lat: '', lng: '', count: Infinity };

        data.forEach(item => {
            if (item.count > maxCrowd) {
                maxCrowd = item.count;
            }
            totalCrowd += item.count;
            if (item.count < preferredShop.count) {
                preferredShop = { lat: item.coordinates.latitude, lng: item.coordinates.longitude, count: item.count };
            }
        });

        const averageCrowd = totalCrowd / data.length || 0;

        res.json({
            status: "success",
            maxCrowd,
            averageCrowd: averageCrowd.toFixed(2),
            preferredShop
        });
    } catch (err) {
        console.error("Error updating MongoDB:", err);
        res.status(500).json({ error: "Error updating MongoDB" });
    }
});
const HistorySchema = new mongoose.Schema({
    count: Number,
    coordinates: {
        latitude: Number,
        longitude: Number
    },
    timestamp: { type: Date }
});

const History = mongoose.model('History', HistorySchema);

app.get('/history', async (req, res) => {
    const { shop, time } = req.query;

    if (!shop || !time) {
        return res.status(400).json({ error: 'Shop and time parameters are required.' });
    }

    const currentTime = new Date();
    const pastTime = new Date(currentTime - time * 60 * 1000);  

    const shopCoordinates = {
        'Apollo Hospitals Chennai': { latitude: 13.0569, longitude: 80.2425 },
        'Fortis Malar Hospital': { latitude: 13.0604, longitude: 80.2548 },
        'MIOT International': { latitude: 13.0097, longitude: 80.2209 },
        'Kauvery Hospital': { latitude: 13.0338, longitude: 80.2314 },
        'Government General Hospital': { latitude: 13.0878, longitude: 80.2785 }
        
    };

    const coordinates = shopCoordinates[shop];

    if (!coordinates) {
        return res.status(404).json({ error: 'Shop not found.' });
    }

    try {
        const history = await History.find({
            'coordinates.latitude': coordinates.latitude,
            'coordinates.longitude': coordinates.longitude,
            timestamp: { $gte: pastTime, $lte: currentTime }
        }).sort({ timestamp: -1 }); 

        if (history.length === 0) {
            return res.json({ message: 'No data available for the selected time range.' });
        }
        res.json(history);
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

mongoose.connect(process.env.mongo_URL || 'mongodb://127.0.0.1:27017/crowd_monitoring').then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection failed:', err);
});

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);

const shopSchema = new mongoose.Schema({
    shopName: String,
    coordinates: String,
    videoFeed: String
});
const Shop = mongoose.model('Shop', shopSchema);

app.use(express.static(path.join(__dirname, 'admin')));

// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
// });

app.get('/addShop', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'shopDetails.html'));
});

app.post('/signup', async (req, res) => {
    const { email, password } = req.body;

    try {
        const newUser = new User({ email, password });
        await newUser.save();
        res.redirect('/crowd'); 
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).send('Error registering user');
    }
});

app.post('/signin', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).send('User not found');

        if (password === user.password) {
            res.redirect('/crowd'); 
        } else {
            res.status(401).send('Invalid password');
        }
    } catch (error) {
        console.error('Error logging in:', error);
        res.status(500).send('Error logging in');
    }
});

app.post('/addShop', async (req, res) => {
    try {
        const newShop = new Shop({
            shopName: req.body.shopName,
            coordinates: req.body.coordinates,
            videoFeed: req.body.videoFeed
        });
        await newShop.save();
        res.status(201).send('Shop details saved successfully!');
    } catch (error) {
        console.error('Error saving shop details:', error);
        res.status(500).send('Error saving shop details');
    }
});
app.get('/shops', async (req, res) => {
    try {
        const shops = await Shop.find(); 
        res.status(200).json(shops); 
    } catch (error) {
        console.error('Error fetching shop details:', error);
        res.status(500).send('Error fetching shop details');
    }
});
const crowdSchema = new mongoose.Schema({
    count: Number,
    coordinates: {
        latitude: Number,
        longitude: Number
    },
    timestamp: String
});

const Crowd = mongoose.model('Crowd', crowdSchema);

app.get('/api/top-shops', async (req, res) => {
    try {
        const topShops = await Crowd.aggregate([
            { $group: { _id: "$coordinates", totalCrowd: { $sum: "$count" } } },
            { $sort: { totalCrowd: -1 } },
            { $limit: 5 }
        ]);
        res.json(topShops);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/historical-data', async (req, res) => {
    const { latitude, longitude } = req.query;
    try {
        const historicalData = await Crowd.find({
            "coordinates.latitude": latitude,
            "coordinates.longitude": longitude
        }).sort({ timestamp: 1 }).limit(50); 
        res.json(historicalData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/heatmap', async (req, res) => {
    try {
        const heatmapData = await Crowd.find({}).select('coordinates count');
        res.json(heatmapData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Start server regardless of MongoDB connection
app.listen(port, () => {
    console.log('=' * 60);
    console.log(`✓ Server is running on http://localhost:${port}`);
    console.log(`✓ Dashboard: http://localhost:${port}/crowd`);
    console.log(`✓ Admin: http://localhost:${port}/`);
    console.log('=' * 60);
});

// Connect to MongoDB (non-blocking)
connectToDatabase();

