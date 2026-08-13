const express = require('express');
const app = express();
const port = process.env.PORT || 5000;
const cors = require('cors');

const signupRoutes = require('./routes/signup');
const loginRoutes = require('./routes/login');
const forgotPasswordRoutes = require('./routes/forgotPassword');
const resetPasswordRoutes = require('./routes/resetPassword');
const verifyEmailRoutes = require('./routes/verifyEmail');

app.use(cors());
app.use(express.json());

// Routes
app.use('/user', signupRoutes);
app.use('/user/login', loginRoutes);
app.use('/user/forgot-password', forgotPasswordRoutes);
app.use('/user/reset-password', resetPasswordRoutes);
app.use('/user/verify-email', verifyEmailRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
