const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    shootTitle: {
        type: String,
        required: true,
        trim: true
    },
    serviceType: {
        type: String,
        required: true,
        enum: ['Photography', 'Videography', 'Both']
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    month: {
        type: String,
        required: true,
        enum: [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ]
    },
    date: {
        type: Date,
        required: true,
    },
    photo: {
        type: String,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' },

});

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;
