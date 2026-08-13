const loginService = require('../services/login');
async function login(req, res) {
    try {
        const { email, password } = req.body;
        const token = await loginService.login(email, password);
        res.json({ token: token, message: 'Login successful' });
    }
    catch (error) {
        res.status(401).json({ message: error.message || 'Login failed' });
    }
}
module.exports = { login };