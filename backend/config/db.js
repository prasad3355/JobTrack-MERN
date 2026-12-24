const mongoose = require('mongoose');
const dns = require('dns');

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    const dnsServers = process.env.MONGO_DNS_SERVERS
      ?.split(',')
      .map((server) => server.trim())
      .filter(Boolean);

    if (dnsServers?.length) {
      dns.setServers(dnsServers);
    }

    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not configured');
    }

    connectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        dbName: 'jobtrack',
        serverSelectionTimeoutMS: 15000,
      })
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        console.log(`Database: ${conn.connection.name}`);
        return conn.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
};

module.exports = connectDB;
