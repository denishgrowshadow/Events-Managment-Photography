// Controller/userController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const Users = require('../Model/userModel');
const Client = require('../Model/RegisterEvent');
const Portfolio = require('../Model/PortfoioModel');
const { default: mongoose } = require('mongoose');
const archiver = require('archiver');

const userHelper = {};

// 🏠 User Dashboard
userHelper.userDashboardget = async (req, res) => {
    try {
        const user = await Users.findById(req.user.userId);
        if (!user) return res.redirect('/login');

        res.render('User/UserDashboard', {
            avatar: user.avatar,
            name: user.username,
            email: user.email,
            user
        });

    } catch (err) {
        console.error("Dashboard error:", err.message);
        return res.redirect('/login');
    }
};

// 👤 Profile GET
userHelper.profileGetUser = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await Users.findById(id);
        if (!user) return res.redirect('/user/dashboard');

        res.render('User/ProfileEdit', {
            user,
            avatar: user.avatar,
            name: user.username,
            email: user.email
        });
        // console.log(user);
    } catch (error) {
        console.error("Profile GET Error:", error);
        return res.status(500).redirect('/user/dashboard');
    }
};

// ✏️ Profile Update
userHelper.profileUpdate = async (req, res) => {
    try {
        const id = req.params.id;
        const { username, email, password } = req.body;

        const user = await Users.findById(id);
        if (!user) return res.status(404).send("User not found.");

        const updateProfile = { username, email };

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            updateProfile.password = hashedPassword;
        }

        if (req.file) {
            const oldImagePath = path.join(__dirname, '../public/image/uploads', user.avatar);
            if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
            updateProfile.avatar = req.file.filename;
        }

        await Users.findByIdAndUpdate(id, updateProfile);
        res.redirect('/user/dashboard');

    } catch (error) {
        console.error("Update profile error:", error);
        res.status(500).send("Server error");
    }
};

// 📄 Event Register GET
userHelper.registerclientGet = async (req, res) => {
    try {
        const user = await Users.findById(req.user.userId);
        if (!user) return res.redirect('/login');

        res.render('User/RegisterEvent', {
            avatar: user.avatar,
            name: user.username,
            email: user.email,
            user
        });

    } catch (err) {
        console.error("registerclientGet error:", err.message);
        return res.redirect('/login');
    }
};

// 📝 Event POST
userHelper.registerClientPost = async (req, res) => {
    try {
        const {
            customerName, phone, email, shootTitle, serviceType,
            address, city, month, date
        } = req.body;

        if (!customerName || !phone || !email || !shootTitle || !serviceType ||
            !address || !city || !month || !date) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        // Image data (if uploaded)
        let photo = null;
        if (req.file) {
            photo = req.file.filename;
        }
        console.log(photo);

        const userId = req.user.userId;

        const d_client = new Client({
            customerName,
            phone,
            email,
            shootTitle,
            serviceType,
            address,
            city,
            month,
            date: new Date(date),
            photo,
            createdBy: userId,
        });
        console.log(d_client.photo);


        await d_client.save();
        res.redirect('/user/myevent');

    } catch (error) {
        console.error('RegisterClientPost error:', error);
        res.status(500).json({ error: 'Server error.' });
    }
};

// 📋 View My Events
userHelper.UsereventGet = async (req, res) => {
    try {
        const user = await Users.findById(req.user.userId);
        // console.log(user);

        if (!user) return res.redirect('/login');

        const r_client = await Client.find({ createdBy: req.user.userId });

        // console.log(client);
        res.render('User/MyEvent', {
            avatar: user.avatar,
            name: user.username,
            email: user.email,
            user,
            r_client,

        });
        // console.log("Users", user);


    } catch (err) {
        console.error("UsereventGet error:", err.message);
        return res.redirect('/login');
    }
};

// User Delate Event 
userHelper.EventDalate = async (req, res) => {
    try {
        const id = req.params.id;
        const data = await Client.findByIdAndDelete(id);

        if (data) {
            res.redirect('/user/myevent');
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

// GET Event Old data 
userHelper.OldEventDataget = async (req, res) => {
    const user = await Users.findById(req.user.userId);

    const id = req.params.id;
    const event = await Client.findById(id);

    if (!event) {
        return res.status(404).json({ message: "User not found!" });
    }
    res.render("User/UpdateEvent", {
        event,
        avatar: user.avatar,
        name: user.username,
        email: user.email,
        user,
    });
}

// POST EventUpdateUser
userHelper.EventUpdateUser = async (req, res) => {
    try {
        const id = req.params.id;
        const { shootTitle, customerName, phone, serviceType, address, city, month, date, email } = req.body;

        // find existing event
        const event = await Client.findById(id);
        if (!event) return res.status(404).send("Event not found.");

        // prepare update object
        const updateData = {
            shootTitle,
            customerName,
            phone,
            serviceType,
            address,
            city,
            month,
            date,
            email,
        };

        if (req.file) {
            // delete old photo if exists
            if (event.photo) {
                const oldImagePath = path.join(__dirname, '../public/image/uploads', event.photo);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                    console.log('Old photo deleted:', event.photo);
                }
            }
            updateData.photo = req.file.filename;
        }

        await Client.findByIdAndUpdate(id, updateData);

        res.redirect('/user/myevent');
    } catch (error) {
        console.error(error);
        res.status(500).send("Error updating event.");
    }
}

// View User Images 
userHelper.Userportfolio = async (req, res) => {
    try {
        const user = await Users.findById(req.user.userId);

        const clientId = req.params.id;
        if (!clientId) {
            return res.status(400).send("Client ID is required");
        }

        const client = await Client.findOne({
            _id: clientId,
            createdBy: req.user.userId
        });

        if (!client) {
            return res.status(404).send("Client not found or you don't have access.");
        }

        const portfolios = await Portfolio.find({
            createdBy: req.user.userId,
            clientId: new mongoose.Types.ObjectId(clientId)
        });
        res.render("User/ViewPage", {
            portfolios,
            data: client,
            avatar: user.avatar,
            name: user.username,
            email: user.email,
            user
        });

    } catch (error) {
        console.error("Error in Userportfolio:", error);
        res.status(500).send("Server error");
    }
};
// Images Upalod 
userHelper.UserImagesCreate = async (req, res) => {
    try {
        const clientId = req.params.clientId;
        const { title, description } = req.body;

        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).send("User ID not found in session.");
        }

        const imageFilenames = req.files.map(file => file.filename);

        const newPortfolio = new Portfolio({
            title,
            description,
            images: imageFilenames,
            createdBy: userId,
            clientId: new mongoose.Types.ObjectId(clientId),
        });

        await newPortfolio.save();
        res.redirect("/user/myevent");
    } catch (error) {
        console.error('Portfolio save error:', error);
        res.status(500).json({ error: 'Server error.' });
    }
}

// portfolio
userHelper.PortfolioClient = async (req, res) => {
    try {
        const clientId = req.params.id;
        // console.log(clientId);
        if (!mongoose.Types.ObjectId.isValid(clientId)) {
            return res.status(400).json({ message: 'Invalid Client ID' });
        }
        const portfolios = await Portfolio.find({ clientId }).select('images');
        // console.log("portfolio :", portfolios);

        const images = portfolios.flatMap(p => p.images);
        if (images.length === 0) {
            return res.status(404).json({ message: 'No images found for this client' });
        }

        // Set Zip 
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename=portfolio_${clientId}.zip`);

        const archive = archiver('zip', { zlib: { level: 9 } });
        archive.pipe(res);

        // Add images to ZIP from the uploads folder
        const uploadDir = path.join(__dirname, '../public/image/uploads');
        images.forEach((img) => {
            const fullPath = path.join(uploadDir, img);
            if (fs.existsSync(fullPath)) {
                archive.file(fullPath, { name: path.basename(img) });
            } else {
                console.warn(`Missing file: ${fullPath}`);
            }
        });
        await archive.finalize();
    } catch (error) {
        console.error('ZIP creation error:', error);
        res.status(500).json({ message: 'Server error while creating ZIP' });
    }
};
module.exports = userHelper;