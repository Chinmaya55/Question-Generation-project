require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectMongo = require('./config/mongo');
const { connectMySQL } = require('./config/mysql');

// 👇 1. IMPORT YOUR UPLOAD ROUTES HERE
const uploadRoutes = require('./routes/uploadRoutes'); 

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 👇 2. CONNECT THE ROUTES TO YOUR EXPRESS APP HERE
app.use('/api/upload', uploadRoutes);

// Initialize Databases
const initializeDatabases = async () => {
    await connectMongo();
    await connectMySQL();
};

initializeDatabases();

// Basic Health Check Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'Server and databases are running' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});