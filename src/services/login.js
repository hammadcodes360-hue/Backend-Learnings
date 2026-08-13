const becrypt = require('bcrypt');
const User = require('../models/user');
const { generateToken } = require('../utils/jwt');

async function login(email, password) {
  // Implementation for login logic
  try {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }
    const isPasswordValid = await becrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }
    const token = generateToken(user);
    return token;
  }
  catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}
module.exports = { login };