const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'userController.js');
let content = fs.readFileSync(filePath, 'utf8');

// Fix createUser - add _id: regNumber
content = content.replace(
  'const userData = {\n      name,',
  'const userData = {\n      _id: regNumber, // Use regNumber as the ID\n      name,'
);

// Fix bulkUploadUsers - add _id: regNumber
content = content.replace(
  'const userData = {\n          name: name,',
  'const userData = {\n          _id: regNumber, // Use regNumber as the ID\n          name: name,'
);

fs.writeFileSync(filePath, content);
console.log('✓ Updated userController.js - now using regNumber as _id for all users');
