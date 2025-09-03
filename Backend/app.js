const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'Views'));
app.use('/image/uploads', express.static(path.join(__dirname, 'public/image/uploads')));

// Routes
const login = require('./Routes/loginRoute');
const admin = require('./Routes/adminRoute');
const user = require('./Routes/userRoute');

app.use('/', login);
app.use('/admin', admin);
app.use('/user', user);

app.get('/logout', (req, res) => {
    if (req.cookies["admin"]) {
        res.clearCookie("admin");
    }
    if (req.cookies["User"]) {
        res.clearCookie("User");
    }
    return res.redirect('/');
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log('✅ Connected to MongoDB!');
        app.listen(port, () => {
            console.log(`🚀 Server running at http://localhost:${port}`);
        });
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
    });
