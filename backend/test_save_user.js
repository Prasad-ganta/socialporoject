const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/socialapp';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to Mongo');
  const user = new User({ username: 'tmpuser', email: 'tmpuser@example.com', password: 'secret123' });
  try {
    await user.save();
    console.log('Saved user');
  } catch (err) {
    console.error('Save error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
