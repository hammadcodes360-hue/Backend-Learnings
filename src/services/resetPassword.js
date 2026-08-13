const bcrypt = require('bcrypt');
const User = require('../models/user');

async function resetPassword(token, newPassword) {
  const user = await User.findOne({
    resetToken: token,
    resetTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new Error('Invalid or expired reset token');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  user.resetToken = null;
  user.resetTokenExpires = null;
  await user.save();

  return { message: 'Password reset successful' };
}

module.exports = { resetPassword };
