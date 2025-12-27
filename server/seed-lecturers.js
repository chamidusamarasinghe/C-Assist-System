const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Lecturer = require('./models/Lecturer');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb+srv://uniLmsSE:2020ICTS61@unilms.97nppct.mongodb.net/lmsDB';
    await mongoose.connect(mongoUri);
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedLecturers = async () => {
  try {
    // Create sample lecturers
    const lecturersData = [
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@university.edu',
        regNumber: 'LEC001',
        password: 'password123',
        role: 'Lecturer',
        phone: '0711234567',
        department: 'Computer Science'
      },
      {
        name: 'Prof. Michael Chen',
        email: 'michael.chen@university.edu',
        regNumber: 'LEC002',
        password: 'password123',
        role: 'Lecturer',
        phone: '0712345678',
        department: 'Mathematics'
      },
      {
        name: 'Dr. Emily Brown',
        email: 'emily.brown@university.edu',
        regNumber: 'LEC003',
        password: 'password123',
        role: 'Lecturer',
        phone: '0713456789',
        department: 'Physics'
      },
      {
        name: 'Prof. David Wilson',
        email: 'david.wilson@university.edu',
        regNumber: 'LEC004',
        password: 'password123',
        role: 'Lecturer',
        phone: '0714567890',
        department: 'Chemistry'
      },
      {
        name: 'Dr. Lisa Anderson',
        email: 'lisa.anderson@university.edu',
        regNumber: 'LEC005',
        password: 'password123',
        role: 'Lecturer',
        phone: '0715678901',
        department: 'Biology'
      },
      {
        name: 'Prof. James Smith',
        email: 'james.smith@university.edu',
        regNumber: 'LEC006',
        password: 'password123',
        role: 'Lecturer',
        phone: '0716789012',
        department: 'Computer Science'
      }
    ];

    for (const lecturerData of lecturersData) {
      // Check if user already exists
      const existing = await User.findOne({ email: lecturerData.email });
      if (existing) {
        console.log(`User ${lecturerData.email} already exists, skipping...`);
        continue;
      }

      // Create user (without hashing for simplicity in test)
      const user = await User.create({
        _id: lecturerData.regNumber,
        name: lecturerData.name,
        email: lecturerData.email,
        username: lecturerData.regNumber,
        password: lecturerData.password,
        role: lecturerData.role,
        regNumber: lecturerData.regNumber,
        phone: lecturerData.phone
      });

      // Create lecturer profile
      const lecturer = await Lecturer.create({
        user: user._id,
        regNumber: lecturerData.regNumber,
        department: lecturerData.department
      });

      console.log(`✓ Created lecturer: ${lecturerData.name} (${lecturerData.department})`);
    }

    console.log('✓ Lecturers seeded successfully');
  } catch (error) {
    console.error('Error seeding lecturers:', error);
  } finally {
    await mongoose.connection.close();
  }
};

connectDB().then(() => seedLecturers());
