const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Admins = require('../Model/adminmodel');
const Users = require('../Model/userModel');
const otps = require('../Model/otpsModel')
const loginHelper = {};


loginHelper.loginGetPage = async (req, res) => {
    res.render('LoginPage', { errorMessage: null });
}
loginHelper.SigninAdminUser = async (req, res) => {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
        return res.render('LoginPage', { errorMessage: "Email and password are required" });
    }
    try {
        const admin = await Admins.findOne({ email });
        const user = await Users.findOne({ email });

        if (!admin && !user) {
            return res.render('LoginPage', { errorMessage: "User does not exist" });
        }

        // Admin login
        if (admin) {
            if (admin.password !== password) {
                return res.render('LoginPage', { errorMessage: "Invalid password for admin" });
            }

            const token = jwt.sign(
                { userId: admin._id, role: "admin", },
                process.env.SECRET_TOKEN,
                { expiresIn: '24h' }
            );
            // console.log(token);

            res.cookie("admin", token, { httpOnly: true });
            return res.redirect("/admin/dashboard");
        }

        // User login
        if (user) {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.render('LoginPage', { errorMessage: "Invalid email or password for user" });
            }

            if (user.status === 'Inactive') {
                return res.render('LoginPage', { errorMessage: "User account is inactive" });
            }

            const token = jwt.sign(
                { userId: user._id, role: "user", avatar: user.avatar, email: user.email },
                process.env.SECRET_TOKEN,
                { expiresIn: '24h' }
            );
            // console.log(token);


            res.cookie("User", token, { httpOnly: true, secure: false, sameSite: "strict" });
            return res.redirect("/user/dashboard");
        }

    } catch (error) {
        console.error("Login error:", error.message);
        return res.render('LoginPage', { errorMessage: "Server error: " + error.message });
    }
};

// Verifiction Otps
loginHelper.loginOtpget = async (req, res) => {
    res.render('Admin/VerifictionOtp');
}
loginHelper.VerifictionOtp = async (req, res) => {
    const { otp } = req.body;

    const otpRecord = await otps.findOne({ otp });
    if (!otpRecord) {
        return res.status(400).json({ message: "Invalid OTP" });
    }
    await Users.updateOne(
        { $set: { isValid: true } }
    );

    await otps.deleteOne({ otp });

    return res.redirect("/admin/dashboard")
}

loginHelper.Adminuserpages = async (req, res) => {
    const users = await Users.find();
    res.render('Manageuser', {
        data: users,
        sort: 'asc',
    });
}
module.exports = loginHelper;
