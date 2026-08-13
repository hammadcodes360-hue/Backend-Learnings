const express = require('express');
const resetPasswordController = require('../controllers/resetPassword');

const router = express.Router();

router.post('/', resetPasswordController.resetPassword);

module.exports = router;
