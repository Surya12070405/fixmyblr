require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: process.env.ADMIN_EMAIL }))) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10)
    });
    console.log('Admin created');
  } else console.log('Admin already exists');
  process.exit();
})();
