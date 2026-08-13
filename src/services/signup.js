const user = require("../models/user");
const bcrypt = require("bcrypt");

async function signupUser(name, email, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new user({
        name,
        email,
        password: hashedPassword,
    });
    
    const savedUser = await newUser.save();
    return savedUser;
}

module.exports = { signupUser };