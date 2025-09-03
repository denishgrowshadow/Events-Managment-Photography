const { default: mongoose } = require("mongoose")

const AdminSchema = mongoose.Schema({
    username: {
        type: String,
        require: true,
    },
    email: {
        type: String,
        require: true,
    },
    password: {
        type: String,
        require: true,
    },
    cpassword: {
        type: String,
        require: true,
    },
    accountrole: {
        type: String,
        default: "user"
    },
    avatar: {
        type: String,
    },
})

module.exports = mongoose.model('Admins', AdminSchema);
