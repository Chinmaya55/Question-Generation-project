const mongoose = require('mongoose');

const connectMongo = async () => {
    try {
        // Modern Mongoose doesn't need the deprecated URL parsers
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectMongo;