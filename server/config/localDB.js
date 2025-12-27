/**
 * Local File-Based Database
 * Provides a simple JSON-based storage for testing when MongoDB is unavailable
 * Persists data to files in the local data/ directory
 */

const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const getFilePath = (collection) => path.join(dataDir, `${collection}.json`);

const loadCollection = (collection) => {
  try {
    const filePath = getFilePath(collection);
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
    return [];
  } catch (err) {
    console.error(`Error loading ${collection}:`, err);
    return [];
  }
};

const saveCollection = (collection, data) => {
  try {
    const filePath = getFilePath(collection);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error saving ${collection}:`, err);
  }
};

const initializeData = () => {
  // Initialize with sample data if files don't exist
  const collections = {
    User: [
      {
        _id: 'user1',
        regNumber: 'ICTS/2023/47',
        name: 'John Doe',
        username: 'johndoe',
        email: 'john@example.com',
        role: 'Student'
      },
      {
        _id: 'user2',
        regNumber: 'ICTS/2023/48',
        name: 'Jane Smith',
        username: 'janesmith',
        email: 'jane@example.com',
        role: 'Student'
      },
      {
        _id: 'lecturer1',
        regNumber: 'LECT/2023/01',
        name: 'Dr. Ahmed Hassan',
        username: 'ahmedhassan',
        email: 'ahmed@university.edu',
        role: 'Lecturer'
      }
    ],
    Course: [
      {
        _id: 'course1',
        code: 'CS101',
        name: 'Introduction to Programming',
        lecturer: 'lecturer1',
        students: ['user1', 'user2'],
        credits: 3
      }
    ],
    Attendance: []
  };

  for (const [collection, data] of Object.entries(collections)) {
    const filePath = getFilePath(collection);
    if (!fs.existsSync(filePath)) {
      saveCollection(collection, data);
      console.log(`Initialized ${collection} collection`);
    }
  }
};

const localDB = {
  loadCollection,
  saveCollection,
  initialize: initializeData,
  
  // Convenience methods
  findUser: (query) => {
    const users = loadCollection('User');
    if (query._id) return users.find(u => u._id === query._id);
    if (query.regNumber) return users.find(u => u.regNumber === query.regNumber);
    if (query.email) return users.find(u => u.email === query.email);
    return null;
  },
  
  findCourse: (courseId) => {
    const courses = loadCollection('Course');
    return courses.find(c => c._id === courseId);
  },
  
  getAllCourses: () => loadCollection('Course'),
  
  saveAttendance: (attendance) => {
    const records = loadCollection('Attendance');
    records.push(attendance);
    saveCollection('Attendance', records);
    return attendance;
  }
};

module.exports = localDB;
