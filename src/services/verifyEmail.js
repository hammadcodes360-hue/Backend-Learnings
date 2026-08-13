const crypto = require('crypto');
const User = require('../models/user');

async function sendVerificationCode(email) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('No account found with that email');
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const codeExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  user.verificationCode = code;
  user.verificationCodeExpires = codeExpires;
  await user.save();

  console.log(`[VERIFY] Code for ${email}: ${code}`);
  return { message: 'Verification code sent to your email' };
}

async function verifyEmail(email, code) {
  const user = await User.findOne({
    email,
    verificationCode: code,
    verificationCodeExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new Error('Invalid or expired verification code');
  }

  user.isVerified = true;
  user.verificationCode = null;
  user.verificationCodeExpires = null;
  await user.save();

  return { message: 'Email verified successfully' };
}

module.exports = { sendVerificationCode, verifyEmail };
