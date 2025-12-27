// Example API usage for frontend integration:
//
// Register (POST /api/auth/register):
// {
//   "name": "Alex Student",
//   "email": "alex@student.com",
//   "username": "alex123",
//   "password": "password123",
//   "role": "Student"
// }
//
// Login (POST /api/auth/login):
// {
//   "email": "alex@student.com",
//   "password": "password123"
// }
//
// On success, login returns: { token, user: { id, name, email, role } }
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const User = require("../models/User");

// Register
router.post('/register', authController.register);
// Login (controller-based)
router.post('/login', authController.login);

// Optionally, if you want to use the custom login logic below instead of the controller, comment out the above line and uncomment the following:

/*
router.post("/login", async (req, res) => {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email, password, role });
  if (user) {
    res.json({ message: "Login successful", user });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});
*/

module.exports = router;
