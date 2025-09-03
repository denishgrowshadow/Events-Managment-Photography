// Routes/user.js
const express = require("express");
const userHelper = require("../Controller/userController");
const { UserToken } = require("../Middleware/auth");
const upload = require("../Middleware/Multer");
const router = express.Router();

router.get('/dashboard', UserToken, userHelper.userDashboardget);
router.get('/profile/:id', UserToken, userHelper.profileGetUser);
router.post('/profile/:id', UserToken, upload.single('avatar'), userHelper.profileUpdate);
router.get('/registerclient', UserToken, userHelper.registerclientGet);
router.post('/registerclient', UserToken, upload.single('photo'), userHelper.registerClientPost);
router.get('/myevent', UserToken, userHelper.UsereventGet);
router.post('/eventdelate/:id', UserToken, userHelper.EventDalate);
router.get('/eventupdate/:id', UserToken, userHelper.OldEventDataget)
router.post('/eventupdate/:id', UserToken, upload.single('photo'), userHelper.EventUpdateUser);
router.get('/viewimage/:id', UserToken, userHelper.Userportfolio);
router.post('/viewimage/:clientId', UserToken, upload.array("images"), userHelper.UserImagesCreate);
router.get('/portfolio/:id/download', UserToken, userHelper.PortfolioClient);

module.exports = router;
