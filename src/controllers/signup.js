const userService = require("../services/signup");

async function createUser(req, res) {
    try {
        const { name, email, password } = req.body;
        const user = await userService.signupUser(name, email, password);
        res.status(201).json({ message: "User created successfully", user });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
}

module.exports = { createUser };
    