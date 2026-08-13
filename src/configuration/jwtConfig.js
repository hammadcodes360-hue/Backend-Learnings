const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Generate the Random Key

const generateRandomKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

module.exports = { generateRandomKey, jwt };
