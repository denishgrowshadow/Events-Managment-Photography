const express = require("express");
const adminHelper = require("../Controller/adminController");
const {AdminToken} = require("../Middleware/auth");
const upload = require('../Middleware/Multer.js');
const router = express.Router();

// Admin Dashboard Getpage
router.get('/dashboard', AdminToken, adminHelper.adminDashboard);
router.get('/usercreate', AdminToken, adminHelper.CreateUserget)
router.post('/usercreate', AdminToken, upload.single('avatar'), adminHelper.AdmininsertUser);
router.get('/manageuser', AdminToken, adminHelper.getManageUser);
router.get('/edituser/:id', AdminToken, adminHelper.editForUserget);
router.post('/edituser/:id', AdminToken, upload.single('avatar'),adminHelper.editAllUser);
router.delete('/delete/:id', AdminToken, adminHelper.deleteUser);
router.get('/delete/:id', AdminToken, adminHelper.deleteUser);
router.post('/update-status/:id', AdminToken, adminHelper.updateUserStatus);
router.get('/search-users', AdminToken, adminHelper.paginationOfserching);
router.get('/user/sorting', AdminToken, adminHelper.SortingUSer);


module.exports = router;