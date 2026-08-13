const crypto = require('crypto');
const bcrypt = require('bcrypt');
const User = require('../models/user');

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('No account found with that email');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  user.resetToken = resetToken;
  user.resetTokenExpires = resetTokenExpires;
  await user.save();

  return { message: 'Reset link sent to your email', resetToken };
}

module.exports = { forgotPassword };
