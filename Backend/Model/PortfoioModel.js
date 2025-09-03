// models/Portfolio.js
const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    images: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
});

module.exports = mongoose.model('Portfolio', portfolioSchema);