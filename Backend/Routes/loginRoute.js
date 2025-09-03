const express = require("express");
const loginHelper = require("../Controller/loginController");
const authsign = require("../Middleware/auth");
const AdminToken = require("../Middleware/auth");

const router = express.Router();

// Login Page 
router.get('/', loginHelper.loginGetPage);
router.post('/login', loginHelper.SigninAdminUser);

// Otp File GET
router.get('/otp/verifiction', loginHelper.loginOtpget)
router.post('/otp/verifiction', loginHelper.VerifictionOtp)

module.exports = router;