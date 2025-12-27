/**
 * Database Wrapper - MongoDB Only (No Mock Data)
 */

const mongoose = require('mongoose');

class HybridDB {
  constructor() {
    this.isConnected = false;
  }

  setConnected(status) {
    this.isConnected = status;
    console.log('Database connection status set to:', status);
  }

  // Check if MongoDB is actually connected
  isReallyConnected() {
    const state = mongoose.connection.readyState;
    // readyState: 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
    const connected = this.isConnected && state === 1;
    if (!connected) {
      console.log('MongoDB not connected. readyState:', state, 'isConnected flag:', this.isConnected);
    }
    return connected;
  }

  // Add user to database
  async addUser(userData) {
    if (!this.isReallyConnected()) {
      throw new Error('Database not connected. Cannot add user.');
    }
    const User = require('../models/User');
    return await User.create(userData);
  }

  // Get all users from database
  async getUsers(role, page, limit) {
    if (!this.isReallyConnected()) {
      throw new Error('Database not connected. Cannot fetch users.');
    }

    const User = require('../models/User');
    const query = role ? { role } : {};
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return {
      users,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    };
  }

  // Find user by ID or email or regNumber
  async findUser(query) {
    if (!this.isReallyConnected()) {
      throw new Error('Database not connected. Cannot find user.');
    }
    const User = require('../models/User');
    return await User.findOne(query);
  }

  // Delete user from database
  async deleteUser(userId) {
    console.log('HybridDB deleteUser called with:', userId);

    const User = require('../models/User');
    let deleted = null;

    // Try ObjectId first if valid
    if (mongoose.Types.ObjectId.isValid(userId)) {
      try {
        deleted = await User.findByIdAndDelete(userId);
        console.log('findByIdAndDelete result:', deleted ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findByIdAndDelete error:', err.message);
      }
    }

    if (!deleted) {
      try {
        deleted = await User.findOneAndDelete({ _id: userId });
        console.log('findOneAndDelete by _id result:', deleted ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findOneAndDelete by _id error:', err.message);
      }
    }
    
    // Fallback: First find the user to get their regNumber, then delete by regNumber
    if (!deleted) {
      try {
        console.log('Trying to find user by string _id to get regNumber...');
        const user = await User.findOne({ _id: userId });
        if (user && user.regNumber) {
          console.log('Found user with regNumber:', user.regNumber);
          deleted = await User.findOneAndDelete({ regNumber: user.regNumber });
          console.log('findOneAndDelete by regNumber result:', deleted ? 'Found' : 'Not found');
        }
      } catch (err) {
        console.log('findOneAndDelete by regNumber error:', err.message);
      }
    }
    
    return deleted;
  }

  // Update user in database
  async updateUser(userId, updateData) {
    console.log('HybridDB updateUser called with:', userId, updateData);

    const User = require('../models/User');
    let updated = null;

    // Try ObjectId first if valid
    if (mongoose.Types.ObjectId.isValid(userId)) {
      try {
        updated = await User.findByIdAndUpdate(userId, updateData, { new: true });
        console.log('findByIdAndUpdate result:', updated ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findByIdAndUpdate error:', err.message);
      }
    }

    if (!updated) {
      try {
        updated = await User.findOneAndUpdate({ _id: userId }, updateData, { new: true });
        console.log('findOneAndUpdate by _id result:', updated ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findOneAndUpdate by _id error:', err.message);
      }
    }
    
    // Try by regNumber from updateData
    if (!updated && updateData.regNumber) {
      try {
        console.log('Trying to find by regNumber:', updateData.regNumber);
        updated = await User.findOneAndUpdate({ regNumber: updateData.regNumber }, updateData, { new: true });
        console.log('findOneAndUpdate by regNumber result:', updated ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findOneAndUpdate by regNumber error:', err.message);
      }
    }

    // Last resort: search by email
    if (!updated && updateData.email) {
      try {
        console.log('Trying to find by email:', updateData.email);
        updated = await User.findOneAndUpdate({ email: updateData.email }, updateData, { new: true });
        console.log('findOneAndUpdate by email result:', updated ? 'Found' : 'Not found');
      } catch (err) {
        console.log('findOneAndUpdate by email error:', err.message);
      }
    }
    
    return updated;
  }
}

module.exports = new HybridDB();
