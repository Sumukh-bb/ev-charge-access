import app, { ensureDatabase } from './app.js';
import { store } from './data/store.js';

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ev_charge_access';

async function startServer() {
  try {
    console.log(`\n======================================================`);
    console.log(`🔌 EV CHARGE ACCESS — SMART CHARGING ACCESSIBILITY API`);
    console.log(`======================================================`);

    console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
    await ensureDatabase();

    if (store.isMongoConnected) {
      console.log(`✅ MongoDB Connected Successfully.`);
    } else {
      console.warn(`⚠️ MongoDB not reachable at ${MONGODB_URI}.`);
      console.log(`🚀 Using High-Performance Embedded Store with full preloaded seed dataset.`);
      console.log(`ℹ️ To use MongoDB: Start MongoDB locally or set MONGODB_URI in server/.env`);
    }

    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`👉 API Health: http://localhost:${PORT}/api/health`);
      console.log(`👉 Stations:   http://localhost:${PORT}/api/stations`);
      console.log(`\nDemo Credentials:`);
      console.log(`  👤 User:  user@evchargeaccess.in  /  User@123`);
      console.log(`  🛡️ Admin: admin@evchargeaccess.in /  Admin@123`);
      console.log(`======================================================\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
