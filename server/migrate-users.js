const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Lecturer = require('./models/Lecturer');

async function migrateUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find all users with old ObjectId format
    const users = await User.find();
    console.log(`Found ${users.length} users to migrate`);

    let migrated = 0;
    let failed = 0;

    for (const user of users) {
      try {
        // Check if user already has regNumber field
        if (!user.regNumber) {
          console.log(`Skipping user ${user._id} - no regNumber field`);
          failed++;
          continue;
        }

        // If _id is already the regNumber, skip
        if (user._id === user.regNumber) {
          console.log(`User ${user._id} already migrated`);
          migrated++;
          continue;
        }

        // Create new user document with regNumber as _id
        const newUser = new User({
          _id: user.regNumber,
          email: user.email,
          username: user.username,
          password: user.password,
          name: user.name,
          role: user.role
        });

        await newUser.save();
        console.log(`✓ Migrated user: ${user._id} → ${user.regNumber}`);

        // Update profile references
        if (user.role === 'Student') {
          await Student.updateMany(
            { user: user._id },
            { user: user.regNumber }
          );
        } else if (user.role === 'Lecturer') {
          await Lecturer.updateMany(
            { user: user._id },
            { user: user.regNumber }
          );
        }

        // Delete old user document
        await User.deleteOne({ _id: user._id });
        migrated++;
      } catch (err) {
        console.error(`✗ Failed to migrate user ${user._id}:`, err.message);
        failed++;
      }
    }

    console.log(`\nMigration complete: ${migrated} migrated, ${failed} failed`);
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

migrateUsers();
