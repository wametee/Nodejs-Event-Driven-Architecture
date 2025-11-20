# Event-Driven Architecture Overview

## 📐 Project Structure

```
nodejs-event-driven/
├── app/
│   ├── app.ts                    # Main Express app (aggregates all routes)
│   ├── models/                   # MongoDB Models
│   │   ├── User.ts
│   │   ├── Pet.ts
│   │   ├── HealthData.ts
│   │   ├── Device.ts
│   │   ├── Appointment.ts
│   │   ├── HealthReport.ts
│   │   └── HealthAlert.ts
│   ├── events/                   # Event Emitters (Event-Driven Core)
│   │   ├── AuthEventEmitter.ts
│   │   ├── PetEventEmitter.ts
│   │   ├── HealthEventEmitter.ts
│   │   ├── IoTEventEmitter.ts
│   │   └── AppointmentEventEmitter.ts
│   ├── services/                 # Business Logic (Emits Events)
│   │   ├── AuthService.ts
│   │   ├── PetService.ts
│   │   ├── HealthService.ts
│   │   ├── DeviceService.ts
│   │   └── AppointmentService.ts
│   ├── routes/                   # Express Route Handlers
│   │   ├── auth.routes.ts
│   │   ├── pet.routes.ts
│   │   ├── health.routes.ts
│   │   ├── device.routes.ts
│   │   └── appointment.routes.ts
│   ├── middleware/               # Middleware
│   │   ├── auth.ts               # JWT authentication & authorization
│   │   └── security.ts           # XSS sanitization & HPP prevention
│   ├── controllers/              # Controllers
│   │   ├── errorController.ts    # Global error handler
│   │   └── cronControllers.ts   # Scheduled task controllers
│   ├── utils/                    # Utility Functions
│   │   ├── catchAsync.ts         # Async error wrapper
│   │   ├── appError.ts           # Custom error class
│   │   └── apiFeatures.ts       # Query filtering, sorting, pagination
│   └── listeners/                # Event Listeners (React to Events)
│       └── eventListeners.ts
├── server.ts                     # Server entry point (HTTP, Socket.IO, Cron)
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript configuration
├── Dockerfile                    # Docker configuration
├── .env.example                  # Environment variables template
├── README.md                     # Main documentation
└── ARCHITECTURE.md              # This file
```

## 🔄 Event-Driven Flow

### 1. Request Flow
```
HTTP Request → Route Handler → Service → Event Emission → Listeners React
```

### 2. Real-Time Data Flow
```
MongoDB Change → Change Stream → Socket.IO → Client (Real-time)
```

### 3. Scheduled Task Flow
```
Cron Schedule → Controller → Service → Event Emission → Listeners React
```

### 4. Example: User Registration
```
1. POST /api/auth/register
   ↓
2. auth.routes.ts (Route Handler)
   ↓
3. AuthService.register() (Service)
   ↓
4. User saved to database
   ↓
5. authEventEmitter.emitUserRegistered(user) (Event Emission)
   ↓
6. Multiple Listeners React (Asynchronously):
   - Log registration
   - Send welcome email
   - Create default settings
   - Update analytics
   ↓
7. Response sent to client (Non-blocking)
```

### 5. Example: Real-Time Health Data
```
1. IoT Device sends data → POST /api/devices/:deviceId/data
   ↓
2. DeviceService.receiveDeviceData()
   ↓
3. HealthData saved to MongoDB
   ↓
4. MongoDB Change Stream detects insert
   ↓
5. Socket.IO emits 'newHealthData' to pet room
   ↓
6. Connected clients receive real-time update
```

## 🎯 Event-Driven Principles Implemented

### 1. **EventEmitter Pattern**
- Each domain has its own EventEmitter class
- Extends Node.js EventEmitter
- Singleton instances for global access

### 2. **Event Naming Convention**
- Format: `domain:action` (e.g., `user:registered`, `health:critical`)
- Descriptive names for clarity
- Consistent across the application

### 3. **Event Payload**
- Events carry relevant data
- Listeners receive data as function arguments
- Type-safe with TypeScript interfaces

### 4. **Multiple Listeners**
- Same event can have multiple listeners
- Each listener handles a specific concern
- Decoupled and modular

### 5. **Non-Blocking Operations**
- Events are emitted asynchronously
- Listeners execute without blocking the main thread
- Event loop manages all operations

## 📊 Event Categories

### Authentication Events
- `user:registered` - New user registration
- `user:loggedIn` - User login
- `user:loggedOut` - User logout
- `auth:failed` - Authentication failure
- `profile:updated` - Profile update

### Pet Events
- `pet:registered` - New pet registration
- `pet:updated` - Pet information update
- `pet:assignedToVet` - Pet assigned to veterinarian

### Health Events
- `health:dataReceived` - New health data recorded
- `health:critical` - Critical health condition detected
- `health:alertCreated` - Health alert created
- `health:dataSynced` - Health data synchronized
- `health:patternDetected` - AI pattern detection
- `health:recommendation` - AI recommendation generated

### IoT Events
- `iot:devicePaired` - Device successfully paired
- `iot:deviceUnpaired` - Device unpaired
- `iot:dataReceived` - Data received from device
- `iot:deviceDisconnected` - Device disconnected
- `iot:deviceReconnected` - Device reconnected
- `iot:batteryLow` - Device battery low
- `iot:syncComplete` - Device sync completed

### Appointment Events
- `appointment:scheduled` - Appointment scheduled
- `appointment:completed` - Appointment completed
- `appointment:cancelled` - Appointment cancelled
- `appointment:rescheduled` - Appointment rescheduled
- `appointment:reminder` - Appointment reminder triggered

## 🔌 Real-Time Architecture

### Socket.IO Integration
- WebSocket server for real-time bidirectional communication
- Room-based architecture for pet-specific updates
- Automatic reconnection handling

### MongoDB Change Streams
- Real-time database change detection
- Automatic event emission on data changes
- Efficient alternative to polling

### Real-Time Events
- `newHealthData` - Emitted when health data is inserted
- `newHealthAlert` - Emitted when health alert is created

## ⏰ Scheduled Tasks (Cron Jobs)

### 1. Appointment Reminders
- **Schedule**: Every hour (`0 * * * *`)
- **Function**: `sendAppointmentReminders()`
- **Purpose**: Send reminders for appointments 1-2 hours ahead

### 2. Health Pattern Analysis
- **Schedule**: Every hour (`0 * * * *`)
- **Function**: `analyzeHealthPatterns()`
- **Purpose**: Analyze health data for patterns and anomalies

### 3. Device Status Check
- **Schedule**: Every 30 minutes (`*/30 * * * *`)
- **Function**: `checkDeviceStatus()`
- **Purpose**: Monitor IoT device connectivity and battery

### 4. Alert Cleanup
- **Schedule**: Daily at midnight (`0 0 * * *`)
- **Function**: `cleanupOldAlerts()`
- **Purpose**: Resolve old non-critical alerts

## 🛡️ Security Architecture

### Security Middleware Stack
1. **Helmet** - Security HTTP headers
2. **CORS** - Cross-origin resource sharing (whitelist-based)
3. **MongoDB Sanitization** - Prevents NoSQL injection
4. **XSS Protection** - Custom validator-based sanitization
5. **HPP Prevention** - Custom parameter pollution prevention
6. **Cookie Parser** - Secure cookie handling
7. **Session Management** - Express sessions
8. **JWT Authentication** - Token-based auth

### Custom Security Middleware

#### sanitizeInput
- Uses `validator.escape()` for XSS protection
- Recursively sanitizes objects and arrays
- Applied to query parameters and request body

#### preventParameterPollution
- Prevents duplicate query parameters
- Whitelist support for allowed duplicates
- Customizable per route

## 🛠️ Utility Functions

### catchAsync
Wraps async route handlers to automatically catch errors:

```typescript
export const getPets = catchAsync(async (req, res, next) => {
  const pets = await petService.getPetsByOwner(req.userId!);
  res.json({ pets });
});
```

### AppError
Custom error class for operational errors:

```typescript
class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
}
```

### APIFeatures
Advanced query building with filtering, sorting, pagination:

```typescript
const features = new APIFeatures(Pet.find(), req.query)
  .filter()      // Advanced filtering (gte, gt, lte, lt)
  .sort()        // Sorting
  .limitFields() // Field selection
  .paginate();   // Pagination
```

## 🎓 Learning Points

### Why Event-Driven Architecture?

1. **Scalability**: Handle many concurrent operations
2. **Responsiveness**: Non-blocking I/O keeps app responsive
3. **Modularity**: Services and listeners are independent
4. **Flexibility**: Easy to add new features without changing core logic
5. **Maintainability**: Clear separation of concerns
6. **Real-Time**: Socket.IO enables instant updates
7. **Automation**: Cron jobs handle scheduled tasks

### Key Takeaways

- **Events represent state changes** in your application
- **Listeners react to events** asynchronously
- **Services emit events** after operations
- **Event loop** manages all asynchronous operations
- **Non-blocking** operations prevent performance issues
- **Change streams** provide real-time database updates
- **Socket.IO** enables bidirectional real-time communication

## 🔍 Code Examples

### Emitting an Event (Service)
```typescript
// In AuthService.ts
await user.save();
authEventEmitter.emitUserRegistered(user);
// Execution continues immediately - non-blocking
```

### Listening to Events (Listener)
```typescript
// In eventListeners.ts
authEventEmitter.on('user:registered', (data) => {
  // This runs asynchronously
  console.log(`User registered: ${data.user.email}`);
  sendWelcomeEmail(data.user);
});
```

### Multiple Listeners
```typescript
// Listener 1
healthEventEmitter.on('health:critical', (data) => {
  logCriticalEvent(data);
});

// Listener 2
healthEventEmitter.on('health:critical', (data) => {
  sendUrgentNotification(data);
});

// Listener 3
healthEventEmitter.on('health:critical', (data) => {
  alertVeterinarian(data);
});
```

### Real-Time with Socket.IO
```typescript
// Server-side: Emit to room
io.to(`pet-${petId}`).emit('newHealthData', healthData);

// Client-side: Join room and listen
socket.emit('join-pet-room', petId);
socket.on('newHealthData', (data) => {
  updateDashboard(data);
});
```

### MongoDB Change Streams
```typescript
const changeStream = HealthData.watch();
changeStream.on('change', (change) => {
  if (change.operationType === 'insert') {
    io.to(`pet-${petId}`).emit('newHealthData', change.fullDocument);
  }
});
```

## 🚀 Server Architecture

### HTTP Server
- Uses `http.createServer()` for better control
- Express app mounted on HTTP server
- Enables Socket.IO integration

### Socket.IO Server
- Real-time WebSocket communication
- Room-based architecture
- Automatic reconnection

### MongoDB Connection
- Mongoose ODM for MongoDB
- Connection event handling
- Change streams for real-time updates

### Cron Jobs
- node-cron for scheduled tasks
- Multiple scheduled jobs
- Error handling for each job

### Graceful Shutdown
- SIGTERM and SIGINT handling
- Closes HTTP server
- Closes MongoDB connection
- Closes Socket.IO server

## 🚀 Next Steps for Learning

1. **Run the server** and observe event logs
2. **Make API calls** and watch events fire
3. **Connect via Socket.IO** and see real-time updates
4. **Add custom listeners** to see event-driven architecture in action
5. **Modify event emitters** to understand event creation
6. **Experiment** with event payloads and multiple listeners
7. **Monitor cron jobs** in the console
8. **Test MongoDB change streams** by inserting data

---

**Built by Jowamupro - Demonstrating 30+ years of backend engineering experience**
