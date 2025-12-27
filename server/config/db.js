const mongoose = require('mongoose');
const hybridDB = require('./hybridDB');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set in environment. Running in MOCK MODE (no real database).');
    hybridDB.setConnected(false);
    return;
  }

  try {
    console.log('Connecting to MongoDB...');
    // Mongoose v6+ doesn't need useNewUrlParser/useUnifiedTopology options
    await mongoose.connect(uri);
    console.log('✓ MongoDB connected');
    hybridDB.setConnected(true);
  } catch (err) {
    console.error('MongoDB connection error:', err && err.message ? err.message : err);

    if (String(uri).startsWith('mongodb+srv://')) {
      console.error('SRV connection failed. Possible causes:');
      console.error('- DNS SRV lookup failure (no records for the cluster host)');
      console.error('- No internet or DNS resolution issues from this machine/network');
      console.error('- Cluster host name is incorrect or the Atlas cluster was deleted');
      console.error('To debug, run (PowerShell):');
      console.error("  nslookup -type=SRV _mongodb._tcp.<your-cluster-host>");
      console.error('Example: nslookup -type=SRV _mongodb._tcp.unilms.97nppct.mongodb.net');
      console.error('Also ensure your IP is allowed in Atlas Network Access (IP Whitelist).');
      console.error('\n⚠️ Starting server in MOCK MODE - using in-memory database for testing only');
      console.log('Mock database initialized - data will be lost on restart');
      hybridDB.setConnected(false);
      // Don't exit - continue running in mock mode
      return;
    } else {
      console.error('Fatal database error - exiting');
      process.exit(1);
    }
  }
};

module.exports = connectDB;