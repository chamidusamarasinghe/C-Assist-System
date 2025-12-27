/**
 * In-Memory Mock Database
 * Used for testing when MongoDB is unavailable
 * Data is stored in memory and will be lost on server restart
 */

const mockDB = {
  users: [
    {
      _id: 'user1',
      regNumber: 'ICTS/2023/47',
      name: 'John Doe',
      username: 'johndoe',
      email: 'john@example.com',
      role: 'Student',
      password: 'hashed_password'
    },
    {
      _id: 'user2',
      regNumber: 'ICTS/2023/48',
      name: 'Jane Smith',
      username: 'janesmith',
      email: 'jane@example.com',
      role: 'Student',
      password: 'hashed_password'
    },
    {
      _id: 'lecturer1',
      regNumber: 'LECT/2023/01',
      name: 'Dr. Ahmed Hassan',
      username: 'ahmedhassan',
      email: 'ahmed@university.edu',
      role: 'Lecturer',
      password: 'hashed_password'
    }
  ],
  courses: [
    {
      _id: 'course1',
      code: 'CS101',
      name: 'Introduction to Programming',
      lecturer: 'lecturer1',
      students: ['user1', 'user2'],
      credits: 3
    }
  ],
  attendance: [],
  
  // Helper methods for CRUD operations
  collections: {}
};

// Initialize collections
mockDB.collections['User'] = mockDB.users;
mockDB.collections['Course'] = mockDB.courses;
mockDB.collections['Attendance'] = mockDB.attendance;

module.exports = mockDB;
