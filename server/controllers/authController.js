const User = require('../models/User');
const Lecturer = require('../models/Lecturer');
const Student = require('../models/Student');
const AdminProfile = require('../models/AdminProfile');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    console.log('Register endpoint body:', req.body);
    const { name, email, username, password, role, regNumber, department, employeeId, program, batch, agreed } = req.body;
    
    // regNumber is now REQUIRED for all users
    if (!regNumber) {
      return res.status(400).json({ message: 'Registration number is required' });
    }

    // check unique email, username, and regNumber
    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ message: 'Email already exists' });
    if (username) {
      const existingUsername = await User.findOne({ username });
      if (existingUsername) return res.status(400).json({ message: 'Username already exists' });
    }
    const existingReg = await User.findOne({ regNumber });
    if (existingReg) return res.status(400).json({ message: 'Registration number already exists' });

    const hash = await bcrypt.hash(password, 10);
    // Set _id to regNumber
    const user = new User({ _id: regNumber, name, email, username, password: hash, role, regNumber });
    await user.save();

    // create role-specific profile document
    if (role === 'Lecturer') {
      const lec = new Lecturer({ user: user._id, regNumber: regNumber || '', department: department || '' });
      await lec.save();
    } else if (role === 'Student') {
      // use provided batch if supplied; otherwise derive from regNumber if possible (first 4 digits)
      let studentBatch = (typeof batch === 'string' ? batch.trim() : '');
      if (!studentBatch && regNumber) {
        const m = regNumber.match(/^(\d{4})/);
        if (m) studentBatch = m[1];
      }

      if (!studentBatch) {
        // enforce batch presence for students
        return res.status(400).json({ message: 'Batch is required for student registration' });
      }

      const stu = new Student({
        user: user._id,
        regNumber: regNumber || '',
        program: program || '',
        batch: studentBatch,
        fullName: name,
        email,
        username,
        agreeToTerms: !!agreed
      });
      console.log('Creating Student profile object:', {
        user: stu.user,
        regNumber: stu.regNumber,
        program: stu.program,
        batch: stu.batch,
        agreeToTerms: stu.agreeToTerms
      });
      await stu.save();
    } else if (role === 'Admin') {
      const adm = new AdminProfile({ user: user._id, employeeId: employeeId || '', department: department || '' });
      await adm.save();
    }

    // return created profile for debugging/confirmation
    const result = { message: 'User registered', userId: user._id };
    if (role === 'Student') result.student = await Student.findOne({ user: user._id }).lean();
    if (role === 'Lecturer') result.lecturer = await Lecturer.findOne({ user: user._id }).lean();
    if (role === 'Admin') result.admin = await AdminProfile.findOne({ user: user._id }).lean();

    console.log('Register result:', result);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    // Allow login with either username or email
    const user = await User.findOne({ $or: [ { username }, { email } ] });
    if (!user) return res.status(400).json({ message: 'Invalid username/email or password' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid username/email or password' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, role: user.role });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
