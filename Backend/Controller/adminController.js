const Users = require('../Model/userModel.js')
const bcrypt = require('bcrypt');
const nodemailer = require("nodemailer");
const randomstring = require("randomstring");
const otps = require("../Model/otpsModel");
const fs = require('fs');
const path = require('path');
const { log } = require('console');

const adminHelper = {};

// Send Email Function
const sendmail = async (email, otp) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
    });


    const info = await transporter.sendMail({
        from: `"Grow Shadow" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Verification Code....!",
        html: `
      <html>
        <body style="font-family: Arial;">
          <h2>One-Time Password (OTP)</h2>
          <p>Your OTP for verification is:</p>
          <h1 style="color: #4A90E2;">${otp}</h1>
          <p>This code will expire in 10 minutes. Do not share it.</p>
          <a href="http://localhost:3000/user" style="padding:10px 15px; background:#4A90E2; color:white; text-decoration:none; border-radius:5px;">Verify</a>
        </body>
      </html>
    `,
    });

    return info;
};

// Admin Dashboardpages GET
adminHelper.adminDashboard = async (req, res) => {
    const totalUsers = await Users.countDocuments();
    res.render('Admin/AdminDashboard', { totalUsers });
}

// Admin User Form GET
adminHelper.CreateUserget = async (req, res) => {
    res.render('Admin/UserCreate');
}
// Admin Role UserCreate POST
adminHelper.AdmininsertUser = async (req, res) => {
    try {
        const { username, email, password, cpassword } = req.body;

        // Validation
        if (!username || !email || !password || !cpassword) {
            return res.status(400).json({ message: "All fields are required." });
        }

        if (password !== cpassword) {
            return res.status(400).json({ message: "Passwords do not match." });
        }

        const userExists = await Users.findOne({ email });
        if (userExists) {
            return res.status(409).json({ message: "This email is already registered!" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Image data (if uploaded)
        let avatar = null;
        if (req.file) {
            avatar = req.file.filename;
        }

        // Create user 
        const newUser = new Users({
            username,
            email,
            password: hashedPassword,
            isValid: false,
            avatar,
        });
        // console.log(newUser);

        await newUser.save();

        // Generate OTP
        const otp = randomstring.generate({
            length: 6,
            charset: 'numeric',
        });

        await otps.create({ email, otp });

        await sendmail(email, otp);

        res.redirect('/otp/verifiction');
    } catch (error) {
        console.error("User Registration Error:", error.message);
        return res.status(500).json({ message: "Server error during registration" });
    }
};

// Manage-User File GET
adminHelper.getManageUser = async (req, res) => {
    res.render('Admin/ManageUser', {
        data: Users,
        sort: 'asc',
    });
}

// User data get For Edit 
adminHelper.editForUserget = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await Users.findById(id);

        if (!user) {
            return res.status(404).json({ message: "User not found!" });
        }
        res.render("Admin/editUser", { user });
    } catch (error) {
        console.error("Error in getEdituser:", error);
        res.status(500).send("Error fetching user data.");
    }
}
// Post Edit User
adminHelper.editAllUser = async (req, res) => {
    try {
        const id = req.params.id;
        const { username, email, password } = req.body;

        if (!username || !email) {
            return res.status(400).send("Username and Email are required.");
        }

        // Find existing user first
        const user = await Users.findById(id);
        if (!user) {
            return res.status(404).send("User not found.");
        }
        // Prepare update object
        const updateData = {
            username,
            email,
            password,
        };

        // Only hash and update password if provided 
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            updateData.password = hashedPassword;
        }

        // updateImages
        if (req.file) {
            try {
                if (user.avatar) {
                    const oldImagePath = path.join(__dirname, '../public/image/uploads', user.avatar);
                    if (fs.existsSync(oldImagePath)) {
                        fs.unlinkSync(oldImagePath);
                        console.log('Old avatar deleted:', user.avatar);
                    }
                }
                updateData.avatar = req.file.filename;
            } catch (err) {
                console.error('Error updating avatar:', err);
            }
        }

        // Update user
        const updatedUser = await Users.findByIdAndUpdate(id, updateData, { new: true });

        if (updatedUser) {
            res.redirect('/admin/manageuser');
        } else {
            res.status(404).send("User not found.");
        }

    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).send("Error updating user.");
    }
}

// delate User
adminHelper.deleteUser = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await Users.findByIdAndDelete(id);

        if (user) {
            res.redirect('/admin/manageuser');
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

// Status Active - inActive
adminHelper.updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updated = await Users.findByIdAndUpdate(id, { status }, { new: true });

        res.redirect('/admin/manageuser');
    } catch (error) {
        res.status(500).json({ message: 'Error updating status' });
    }
}

// Pagination & Serching
adminHelper.paginationOfserching = async (req, res) => {
    const limit = 6;
    const page = parseInt(req.query.page) || 1;
    const q = req.query.q || '';

    const query = q
        ? {
            $or: [
                { username: { $regex: q, $options: 'i' } },
                { email: { $regex: q, $options: 'i' } }
            ]
        }
        : {};

    try {
        const totalUsers = await Users.countDocuments(query);
        const totalPages = Math.ceil(totalUsers / limit);

        const users = await Users.find(query)
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ username: 1 });

        res.json({
            user: users,
            currentPage: page,
            totalPages,
            limit
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// Sorting User
adminHelper.SortingUSer = async (req, res) => {
    try {
        const sortQuery = req.query.sort === 'desc' ? 'desc' : 'asc';
        const sortOrder = sortQuery === 'desc' ? -1 : 1;
        const data = await Users.find().sort({ username: sortOrder });
        res.render('Admin/Manageuser', {
            data,
            sort: sortQuery
        });
    } catch (err) {
        console.error('Error in SortingUser:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
module.exports = adminHelper;