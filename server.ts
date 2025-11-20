import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { Server as SocketIOServer } from 'socket.io';
import app from './app/app';
import { initializeEventListeners } from './app/listeners/eventListeners';
import HealthData from './app/models/HealthData';
import HealthAlert from './app/models/HealthAlert';
import {
  sendAppointmentReminders,
  analyzeHealthPatterns,
  checkDeviceStatus,
  cleanupOldAlerts,
} from './app/controllers/cronControllers';

// Set timezone via environment variable (Node.js built-in support)
if (process.env.TZ) {
  process.env.TZ = process.env.TZ;
}

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  console.log(err);
  process.exit(1);
});

// Load environment variables
dotenv.config({ path: './.env' });

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/petsmart';

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO for real-time features
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// ============ MONGODB CONNECTION ============

mongoose.set('strictQuery', false);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ DB connection successful!');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err);
    process.exit(1);
  });

// MongoDB connection events (built-in event-driven architecture)
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB disconnected');
});

// ============ SOCKET.IO CONNECTION HANDLING ============

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Join room for specific pet (for real-time health updates)
  socket.on('join-pet-room', (petId: string) => {
    socket.join(`pet-${petId}`);
    console.log(`Client ${socket.id} joined pet room: pet-${petId}`);
  });

  // Leave pet room
  socket.on('leave-pet-room', (petId: string) => {
    socket.leave(`pet-${petId}`);
    console.log(`Client ${socket.id} left pet room: pet-${petId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// ============ MONGODB CHANGE STREAMS (Real-time Updates) ============

// Watch for changes in HealthData collection and emit events to clients
const healthDataChangeStream = HealthData.watch();
healthDataChangeStream.on('change', (change) => {
  if (change.operationType === 'insert' && change.fullDocument) {
    const petId = change.fullDocument.petId.toString();
    // Emit to all clients in the pet's room
    io.to(`pet-${petId}`).emit('newHealthData', change.fullDocument);
    console.log(`📊 New health data emitted for pet: ${petId}`);
  }
});

// Watch for changes in HealthAlert collection
const healthAlertChangeStream = HealthAlert.watch();
healthAlertChangeStream.on('change', (change) => {
  if (change.operationType === 'insert' && change.fullDocument) {
    const petId = change.fullDocument.petId.toString();
    // Emit critical alerts to all clients in the pet's room
    io.to(`pet-${petId}`).emit('newHealthAlert', change.fullDocument);
    console.log(`🚨 New health alert emitted for pet: ${petId}`);
  }
});

// ============ CRON JOBS (Scheduled Tasks) ============

// Send appointment reminders - runs every hour
cron.schedule('0 * * * *', async () => {
  try {
    await sendAppointmentReminders();
    console.log('✅ Appointment reminders sent!');
  } catch (error) {
    console.error('❌ Error sending appointment reminders:', error);
  }
});

// Analyze health patterns - runs every hour
cron.schedule('0 * * * *', async () => {
  try {
    await analyzeHealthPatterns();
    console.log('✅ Health pattern analysis completed!');
  } catch (error) {
    console.error('❌ Error analyzing health patterns:', error);
  }
});

// Check device status - runs every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  try {
    await checkDeviceStatus();
    console.log('✅ Device status check completed!');
  } catch (error) {
    console.error('❌ Error checking device status:', error);
  }
});

// Cleanup old alerts - runs daily at midnight
cron.schedule('0 0 * * *', async () => {
  try {
    await cleanupOldAlerts();
    console.log('✅ Old alerts cleanup completed!');
  } catch (error) {
    console.error('❌ Error cleaning up old alerts:', error);
  }
});

// ============ INITIALIZE EVENT LISTENERS ============

// Initialize event listeners BEFORE starting server
// This demonstrates event-driven architecture setup
initializeEventListeners();

// ============ START SERVER ============

server.listen(PORT, () => {
  console.log(`
🚀 PetSmart Backend Server Running
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📡 Event-Driven Architecture: Active
🔌 Socket.IO: Active
⏰ Cron Jobs: Active
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

// ============ GRACEFUL SHUTDOWN ============

const gracefulShutdown = async (signal: string) => {
  console.log(`👋 ${signal} RECEIVED. Shutting down gracefully...`);
  
  server.close(async () => {
    console.log('✅ HTTP server closed');
    
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    
    // Close Socket.IO
    io.close(() => {
      console.log('✅ Socket.IO server closed');
    });
    
    console.log('💥 Process terminated!');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

/**
 * Event-Driven Architecture Notes:
 * 
 * 1. EVENT LOOP: Node.js single-threaded event loop handles all operations
 * 2. NON-BLOCKING: Database connection and server startup are asynchronous
 * 3. EVENT LISTENERS: Initialized before server starts to handle events
 * 4. GRACEFUL SHUTDOWN: Process events (SIGTERM, SIGINT) handled asynchronously
 * 5. SCALABILITY: Can handle many concurrent requests without blocking
 * 6. REAL-TIME: Socket.IO for real-time updates via WebSocket
 * 7. CHANGE STREAMS: MongoDB change streams for real-time data synchronization
 * 8. CRON JOBS: Scheduled tasks for automated health monitoring
 */
