const express = require('express');
const verifyEmailController = require('../controllers/verifyEmail');

const router = express.Router();

router.post('/', verifyEmailController.verifyEmail);
router.post('/resend', verifyEmailController.sendVerificationCode);

module.exports = router;
