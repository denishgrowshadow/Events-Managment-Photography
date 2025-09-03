// Middleware/multer.js
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/image/uploads'));
    },
    filename: function (req, file, cb) {
        // Create unique file name using random bytes
        crypto.randomBytes(10, function (err, bytes) {
            if (err) return cb(err);
            const uniqueName = bytes.toString("hex") + path.extname(file.originalname);
            cb(null, uniqueName);
        });
    }
});

const upload = multer({ storage });

module.exports = upload;
