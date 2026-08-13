const verifyEmailService = require('../services/verifyEmail');

async function sendVerificationCode(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    const result = await verifyEmailService.sendVerificationCode(email);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function verifyEmail(req, res) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ message: 'Email and code are required' });
    }
    const result = await verifyEmailService.verifyEmail(email, code);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

module.exports = { sendVerificationCode, verifyEmail };
