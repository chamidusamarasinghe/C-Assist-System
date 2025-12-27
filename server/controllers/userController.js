const User = require('../models/User');
const bcrypt = require('bcryptjs');
const xlsx = require('xlsx');
const hybridDB = require('../config/hybridDB');

// Get all users with pagination
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role; // Filter by role if provided

    const result = await hybridDB.getUsers(role, page, limit);
    
    // Remove passwords from response
    const users = result.users.map(u => {
      const userObj = u.toObject ? u.toObject() : { ...u };
      delete userObj.password;
      return userObj;
    });

    res.json({
      users,
      pagination: { 
        page: result.page, 
        limit: result.limit, 
        total: result.total, 
        pages: result.pages 
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};
exports.updateUser = async (req, res) => {
  try {
    console.log('Update user request - ID:', req.params.id);
    console.log('Update data:', req.body);
    
    const { name, email, phone, regNumber, role } = req.body;
    const updateData = {};
    
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (regNumber) updateData.regNumber = regNumber;
    if (role) updateData.role = role;
    
    console.log('Calling hybridDB.updateUser with:', req.params.id, updateData);
    // Use hybridDB to support both MongoDB and mock database
    const user = await hybridDB.updateUser(req.params.id, updateData);
    console.log('Update result:', user ? 'Found' : 'Not found');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    res.json({ message: 'User updated successfully', user: userObj });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};
exports.deleteUser = async (req, res) => {
  try {
    console.log('Delete user request - ID:', req.params.id);
    const result = await hybridDB.deleteUser(req.params.id);
    console.log('Delete result:', result ? 'Success' : 'Attempted');
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

// Current user profile
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.updateMe = async (req, res) => {
  try {
    const updates = {};
    const allowed = ['name', 'email', 'phone', 'themePreference'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (req.file) {
      console.log('Profile image file received:', {
        fieldname: req.file.fieldname,
        originalname: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        path: req.file.path
      });
      
      updates.profileImage = {
        fileName: req.file.filename,
        path: `/uploads/profile/${req.file.filename}`
      };
      console.log('Saved profileImage to database:', updates.profileImage);
    } else {
      console.log('No profile image in request');
    }

    // Handle password change if provided
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ message: 'Provide current, new, and confirm passwords' });
      }
      if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'New passwords do not match' });
      }
      const existing = await User.findById(req.user._id);
      if (!existing) return res.status(404).json({ message: 'User not found' });
      const ok = await bcrypt.compare(currentPassword, existing.password || '');
      if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });
      updates.password = await bcrypt.hash(newPassword, 10);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    console.log('User updated successfully:', { id: user._id, name: user.name, hasProfileImage: !!user.profileImage });
    res.json(user);
  } catch (error) {
    console.error('updateMe error:', error);
    res.status(500).json({ message: 'Server error updating profile', error: error.message });
  }
};

// Create a single user (manual add by admin)
exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, regNumber, role, password } = req.body;

    // Validation
    if (!name || !email || !regNumber || !role || !password) {
      return res.status(400).json({ message: 'Missing required fields: name, email, regNumber, role, password' });
    }

    // Check if user already exists
    const existing = await hybridDB.findUser({ $or: [{ email }, { regNumber }] });
    if (existing) {
      return res.status(400).json({ message: `User with email or reg number already exists` });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      _id: regNumber, // Use regNumber as the ID
      name,
      email,
      phone: phone || '',
      regNumber,
      role,
      password: hashedPassword,
      username: regNumber // Use reg number as username
    };

    const user = await hybridDB.addUser(userData);
    
    const userResponse = user.toObject ? user.toObject() : { ...user };
    delete userResponse.password;

    res.status(201).json({ message: 'User created successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};

// Bulk upload users from Excel
exports.bulkUploadUsers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const workbook = xlsx.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(sheet);

    if (data.length === 0) {
      return res.status(400).json({ message: 'Excel file is empty' });
    }

    const results = { created: [], failed: [] };

    for (const row of data) {
      try {
        const { Name, Email, Phone, RegNumber, Role, Password } = row;

        // Validate required fields
        if (!Name || !Email || !RegNumber || !Role || !Password) {
          results.failed.push({
            row: row,
            error: 'Missing required fields: Name, Email, RegNumber, Role, Password'
          });
          continue;
        }

        // Convert all fields to strings to handle Excel numeric conversions
        const name = String(Name).trim();
        const email = String(Email).trim().toLowerCase();
        const phone = Phone ? String(Phone).trim() : '';
        const regNumber = String(RegNumber).trim();
        const role = String(Role).trim();
        const password = String(Password).trim();

        // Validate role
        if (!['Student', 'Lecturer', 'Admin'].includes(role)) {
          results.failed.push({
            row: row,
            error: `Invalid role: ${role}. Must be Student, Lecturer, or Admin`
          });
          continue;
        }

        // Check if user already exists
        const existing = await hybridDB.findUser({ email: email });
        if (existing) {
          results.failed.push({
            row: row,
            error: `User with email ${email} already exists`
          });
          continue;
        }

        const existingReg = await hybridDB.findUser({ regNumber: regNumber });
        if (existingReg) {
          results.failed.push({
            row: row,
            error: `User with reg number ${regNumber} already exists`
          });
          continue;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const userData = {
          _id: regNumber, // Use regNumber as the ID
          name: name,
          email: email,
          phone: phone,
          regNumber: regNumber,
          role: role,
          password: hashedPassword,
          username: regNumber
        };

        await hybridDB.addUser(userData);
        results.created.push({
          name: Name,
          email: Email,
          regNumber: RegNumber,
          role: Role
        });
      } catch (error) {
        results.failed.push({
          row: row,
          error: error.message
        });
      }
    }

    res.json({
      message: `Uploaded ${results.created.length} users, ${results.failed.length} failed`,
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing file', error: error.message });
  }
};

// Get Excel template
exports.getExcelTemplate = async (req, res) => {
  try {
    const template = [
      {
        Name: 'John Doe',
        Email: 'john.doe@university.edu',
        Phone: '1234567890',
        RegNumber: 'STU001',
        Role: 'Student',
        Password: 'password123'
      }
    ];

    const workbook = xlsx.utils.book_new();
    const sheet = xlsx.utils.json_to_sheet(template);
    xlsx.utils.book_append_sheet(workbook, sheet, 'Users');

    // Set column widths
    const colWidths = [
      { wch: 20 },
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 12 },
      { wch: 15 }
    ];
    sheet['!cols'] = colWidths;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="user-template.xlsx"');

    // Use buffer to avoid stream issues in some environments
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.end(buffer);
  } catch (error) {
    res.status(500).json({ message: 'Error generating template', error: error.message });
  }
};
