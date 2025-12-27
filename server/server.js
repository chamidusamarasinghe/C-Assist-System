// // const path = require('path');
// // Serve React build static files in production
// if (process.env.NODE_ENV === 'production') {
// 	app.use(express.static(path.join(__dirname, '../client/build')));
// 	app.get('*', (req, res) => {
// 		res.sendFile(path.join(__dirname, '../client/build/index.html'));
// 	});
// }
// const path = require('path');
// const express = require('express');
// const cors = require('cors');
// const dotenv = require('dotenv');
// const connectDB = require('./config/db');
// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// connectDB();

// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/users', require('./routes/userRoutes'));
// app.use('/api/assignments', require('./routes/assignmentRoutes'));
// const studentRoutes = require('./routes/studentRoutes');
// app.use('/api/students', studentRoutes);
// app.use('/api/courses', require('./routes/courseRoutes'));
// const lecturerCourseRoutes = require('./routes/lecturerCourseRoutes');
// app.use('/api/lecturer-courses', lecturerCourseRoutes);


// // Serve React build static files in production
// if (process.env.NODE_ENV === 'production') {
// 	app.use(express.static(path.join(__dirname, '../client/build')));
// 	app.get('*', (req, res) => {
// 		res.sendFile(path.join(__dirname, '../client/build/index.html'));
// 	});
// }

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
// Load env from server/.env or project root .env
dotenv.config();
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded files (so file URLs like /uploads/filename work)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Test endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

console.log('Loading database connection...');
// Start DB connection (don't wait - let it connect in background)
connectDB().catch(err => {
  console.error('Database connection failed, but server will continue');
});

// Add process error handlers to prevent crashes
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

console.log('Loading routes...');
try {
  app.use('/api/auth', require('./routes/authRoutes'));
  console.log('✓ Auth routes loaded');
} catch (e) {
  console.error('✗ Error loading auth routes:', e.message);
}

try {
  app.use('/api/users', require('./routes/userRoutes'));
  console.log('✓ User routes loaded');
} catch (e) {
  console.error('✗ Error loading user routes:', e.message);
}

try {
  app.use('/api/assignments', require('./routes/assignmentRoutes'));
  console.log('✓ Assignment routes loaded');
} catch (e) {
  console.error('✗ Error loading assignment routes:', e.message);
}

try {
  app.use('/api/students', require('./routes/studentRoutes'));
  console.log('✓ Student routes loaded');
} catch (e) {
  console.error('✗ Error loading student routes:', e.message);
}

try {
  app.use('/api/courses', require('./routes/courseRoutes'));
  console.log('✓ Course routes loaded');
} catch (e) {
  console.error('✗ Error loading course routes:', e.message);
}

try {
  app.use('/api/lecturer-courses', require('./routes/lecturerCourseRoutes'));
  console.log('✓ Lecturer course routes loaded');
} catch (e) {
  console.error('✗ Error loading lecturer course routes:', e.message);
}

try {
  app.use('/api/videos', require('./routes/videoRoutes'));
  console.log('✓ Video routes loaded');
} catch (e) {
  console.error('✗ Error loading video routes:', e.message);
}

try {
  app.use('/api/blogs', require('./routes/blogRoutes'));
  console.log('✓ Blog routes loaded');
} catch (e) {
  console.error('✗ Error loading blog routes:', e.message);
}

try {
  app.use('/api/attendance', require('./routes/attendanceRoutes'));
  console.log('✓ Attendance routes loaded');
} catch (e) {
  console.error('✗ Error loading attendance routes:', e.message);
}

try {
  app.use('/api/notices', require('./routes/noticeRoutes'));
  console.log('✓ Notice routes loaded');
} catch (e) {
  console.error('✗ Error loading notice routes:', e.message);
}

try {
  app.use('/api/payments', require('./routes/paymentRoutes'));
  console.log('✓ Payment routes loaded');
} catch (e) {
  console.error('✗ Error loading payment routes:', e.message);
}

try {
  app.use('/api/timetables', require('./routes/timetableRoutes'));
  console.log('✓ Timetable routes loaded');
} catch (e) {
  console.error('✗ Error loading timetable routes:', e.message);
}

try {
  app.use('/api/dashboard', require('./routes/dashboardRoutes'));
  console.log('✓ Dashboard routes loaded');
} catch (e) {
  console.error('✗ Error loading dashboard routes:', e.message);
}

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

const PORT = process.env.PORT || 5000;
console.log('Attempting to start server on port', PORT);
const server = app.listen(PORT, '0.0.0.0', (err) => {
  if (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`Server is listening on all interfaces`);
  console.log('Server object:', server.listening ? 'IS listening' : 'NOT listening');
  console.log('Server address:', server.address());
});

// Error handler for server
server.on('error', (err) => {
  console.error('Server error:', err.code, err.message);
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  }
  process.exit(1);
});

// Log server status
setTimeout(() => {
  console.log('Server status check - port:', PORT);
  console.log('Server is listening:', server.listening);
  if (server.address()) {
    console.log('Server bound to:', server.address());
  }
}, 3000);
