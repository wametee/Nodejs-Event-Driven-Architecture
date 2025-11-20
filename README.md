# PetSmart - Event-Driven Backend Architecture

**Intelligent Pet Health Platform - Built with Node.js Event-Driven Architecture**

This project demonstrates a comprehensive event-driven architecture implementation in Node.js/TypeScript, following the principles taught in GeeksforGeeks content on Node.js Event-Driven Architecture.

## 🎯 Overview

PetSmart is a cutting-edge backend platform that transforms how pet owners and veterinarians monitor, analyze, and manage pet health. The architecture leverages Node.js's event-driven, non-blocking I/O model to handle real-time IoT data, health monitoring, and collaborative features.

## 📚 Event-Driven Architecture Concepts

This project implements the core concepts of Node.js Event-Driven Architecture:

### 1. **EventEmitter Module**
- Custom event emitters for different domains (Auth, Health, IoT, Pet, Appointment)
- Events represent state changes in the application
- Non-blocking event emission and handling

### 2. **Events**
- String-based event names (e.g., `user:registered`, `health:critical`)
- Event payloads carry relevant data
- Events are emitted asynchronously

### 3. **Listeners**
- Functions that react to specific events
- Multiple listeners can handle the same event
- Registered using `.on()` method

### 4. **Event Loop**
- Node.js single-threaded event loop handles all operations
- Non-blocking I/O for database, network, and file operations
- Asynchronous processing prevents blocking

## 🏗️ Architecture

```
app/
├── models/              # MongoDB models (User, Pet, HealthData, Device, etc.)
├── events/              # Event emitters (Auth, Health, IoT, Pet, Appointment)
├── services/            # Business logic with event emission
├── routes/              # Express route handlers
├── middleware/          # Authentication, authorization, security
│   ├── auth.ts         # JWT authentication
│   └── security.ts     # XSS sanitization & HPP prevention
├── controllers/         # Controllers for cron jobs and error handling
│   ├── errorController.ts
│   └── cronControllers.ts
├── utils/               # Utility functions
│   ├── catchAsync.ts   # Async error wrapper
│   ├── appError.ts     # Custom error class
│   └── apiFeatures.ts  # Query filtering, sorting, pagination
├── listeners/           # Event listeners that react to events
└── app.ts              # Main Express app (aggregates all routes)
```

## 🚀 Features

### Phase 1: Core Platform ✅
- User authentication and profiles (JWT-based)
- Pet registration and management
- Basic health data visualization
- Event-driven user and pet lifecycle
- Advanced error handling with custom error classes
- Query filtering, sorting, and pagination utilities

### Phase 2: IoT Integration ✅
- Device pairing and management
- Real-time data streaming (event-driven)
- Health alerts and notifications
- Data synchronization
- **Socket.IO for real-time WebSocket communication**
- **MongoDB change streams for live data updates**

### Phase 3: AI Analytics ✅
- Health pattern recognition (via cron jobs)
- Predictive health modeling
- Personalized care recommendations
- Event-driven analytics triggers
- **Automated health pattern analysis**

### Phase 4: Collaboration Tools ✅
- Veterinarian portal
- Appointment scheduling
- Health report sharing
- Event-driven notifications
- **Automated appointment reminders**

## 🔒 Security Features

- **Helmet** - Security HTTP headers
- **CORS** - Cross-origin resource sharing with whitelist
- **MongoDB Sanitization** - Prevents NoSQL injection attacks
- **XSS Protection** - Custom middleware using validator
- **HTTP Parameter Pollution Prevention** - Custom middleware
- **Cookie Parser** - Secure cookie handling
- **Session Management** - Express sessions with secure cookies
- **JWT Authentication** - Token-based authentication
- **Input Validation** - Express-validator for request validation

## 📦 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd nodejs-event-driven
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Build TypeScript**
```bash
npm run build
```

5. **Start the server**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## 🔧 Configuration

Create a `.env` file with the following variables:

```env
PORT=4000
NODE_ENV=development
TZ=UTC
MONGODB_URI=mongodb://localhost:27017/petsmart
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
SESSION_SECRET=petsmart-session-secret-change-this-in-production
```

## 📡 Event-Driven Architecture Examples

### Event Emission (Service Layer)

```typescript
// In AuthService.ts
authEventEmitter.emitUserRegistered(user);
// This is non-blocking - execution continues immediately
```

### Event Listening (Listener Layer)

```typescript
// In eventListeners.ts
authEventEmitter.on('user:registered', (data) => {
  console.log(`User registered: ${data.user.email}`);
  // Send welcome email, create default settings, etc.
});
```

### Multiple Listeners for Same Event

```typescript
// Listener 1: Log the event
healthEventEmitter.on('health:critical', (data) => {
  console.log('Critical health detected');
});

// Listener 2: Send notification
healthEventEmitter.on('health:critical', (data) => {
  sendUrgentNotification(data.petId);
});

// Listener 3: Alert veterinarian
healthEventEmitter.on('health:critical', (data) => {
  notifyVeterinarian(data.petId);
});
```

## 🛣️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Pets
- `POST /api/pets` - Create pet
- `GET /api/pets` - Get all pets for owner
- `GET /api/pets/:id` - Get pet by ID
- `PUT /api/pets/:id` - Update pet
- `POST /api/pets/:id/assign-vet` - Assign veterinarian
- `DELETE /api/pets/:id` - Delete pet

### Health Data
- `POST /api/health/data` - Record health data
- `GET /api/health/data/:petId` - Get health data
- `GET /api/health/alerts/:petId` - Get health alerts
- `PUT /api/health/alerts/:alertId/read` - Mark alert as read
- `PUT /api/health/alerts/:alertId/resolve` - Resolve alert

### IoT Devices
- `POST /api/devices/pair` - Pair device
- `POST /api/devices/:deviceId/data` - Receive device data
- `POST /api/devices/:deviceId/sync` - Sync device data
- `GET /api/devices/pet/:petId` - Get devices for pet
- `GET /api/devices/:deviceId` - Get device by ID
- `PUT /api/devices/:deviceId` - Update device
- `DELETE /api/devices/:deviceId/unpair` - Unpair device

### Appointments
- `POST /api/appointments` - Schedule appointment
- `GET /api/appointments` - Get appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `PUT /api/appointments/:id/complete` - Complete appointment
- `PUT /api/appointments/:id/cancel` - Cancel appointment
- `PUT /api/appointments/:id/reschedule` - Reschedule appointment

## 🔌 Real-Time Features (Socket.IO)

The server includes Socket.IO for real-time communication:

### Socket Events

**Client → Server:**
- `join-pet-room` - Join a pet's room for real-time updates
- `leave-pet-room` - Leave a pet's room

**Server → Client:**
- `newHealthData` - Emitted when new health data is recorded
- `newHealthAlert` - Emitted when a new health alert is created

### Example Usage

```javascript
// Client-side (JavaScript)
const socket = io('http://localhost:4000');

// Join a pet's room
socket.emit('join-pet-room', 'pet-id-123');

// Listen for new health data
socket.on('newHealthData', (data) => {
  console.log('New health data:', data);
});

// Listen for health alerts
socket.on('newHealthAlert', (alert) => {
  console.log('New alert:', alert);
});
```

## ⏰ Scheduled Tasks (Cron Jobs)

The server runs automated tasks:

1. **Appointment Reminders** - Every hour
   - Sends reminders for appointments scheduled 1-2 hours ahead

2. **Health Pattern Analysis** - Every hour
   - Analyzes health data patterns
   - Detects anomalies and generates recommendations

3. **Device Status Check** - Every 30 minutes
   - Monitors IoT device connectivity
   - Checks battery levels and sync status

4. **Alert Cleanup** - Daily at midnight
   - Resolves old non-critical alerts (30+ days)

## 🎓 Event-Driven Architecture Benefits

### 1. **Scalability**
- Handles many simultaneous operations without performance degradation
- Event loop efficiently manages concurrent requests
- Socket.IO handles real-time connections efficiently

### 2. **Asynchronous Processing & Non-Blocking I/O**
- Operations that take time don't block other operations
- Application remains responsive while waiting for I/O
- MongoDB change streams provide real-time updates without polling

### 3. **Modularity**
- Code organized into smaller, independent modules
- Easy to develop, test, and maintain
- Services emit events, listeners react independently

### 4. **Responsiveness**
- Real-time interactions via WebSocket
- Quick responses to user actions
- Better user experience with immediate feedback

### 5. **Decoupling**
- Services don't need to know about listeners
- Easy to add/remove functionality without changing core logic
- Real-time features decoupled from HTTP endpoints

## 🔄 Event Flow Example

```
1. User registers → AuthService.register()
2. Service emits 'user:registered' event
3. Multiple listeners react:
   - Log the registration
   - Send welcome email
   - Create default settings
   - Update analytics
4. All processing happens asynchronously
5. Response sent to user immediately
```

## 🐳 Docker

Build and run with Docker:

```bash
docker build -t petsmart-backend .
docker run -p 4000:4000 --env-file .env petsmart-backend
```

## 📝 Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production server
- `npm run dev` - Run development server with auto-reload

## 🧪 Testing Event-Driven Architecture

To see events in action:

1. Start the server: `npm run dev`
2. Register a user: `POST /api/auth/register`
3. Watch console for event logs:
   - `✅ User Registered Event`
   - `🐾 Pet Registered` (if you create a pet)
   - `📊 Health Data Received` (if you record health data)
   - `🔌 Client connected` (Socket.IO connections)
   - `📊 New health data emitted` (MongoDB change streams)

## 🛠️ Utility Functions

### catchAsync
Wrapper for async route handlers to eliminate try-catch blocks:

```typescript
import catchAsync from './utils/catchAsync';

export const getPets = catchAsync(async (req, res, next) => {
  const pets = await petService.getPetsByOwner(req.userId!);
  res.json({ pets });
});
```

### AppError
Custom error class for operational errors:

```typescript
import AppError from './utils/appError';

throw new AppError('Pet not found', 404);
```

### APIFeatures
Advanced querying, filtering, sorting, and pagination:

```typescript
import APIFeatures from './utils/apiFeatures';

const features = new APIFeatures(Pet.find(), req.query)
  .filter()
  .sort()
  .limitFields()
  .paginate();
const pets = await features.query;
```

## 📚 Learning Resources

This implementation follows the event-driven architecture principles from:
- GeeksforGeeks: NodeJS Event-Driven Architecture
- Node.js Official Documentation: Events
- EventEmitter API Reference
- Socket.IO Documentation
- MongoDB Change Streams

## 👨‍💻 Author

**Jowamupro** - Senior Backend Engineer with 30+ years of experience

## 📄 License

ISC

---

**Built with ❤️ using Node.js Event-Driven Architecture**
