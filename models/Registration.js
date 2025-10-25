
const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    contact: {
        type: String,
        required: true
    },
    activity: {
        type: String,
        required: true
    },
    paymentStatus: {
        type: String,
        default: 'pending'
    },
    out_trade_no: {
        type: String
    },
    money: {
        type: Number
    }
}, { timestamps: true });

module.exports = mongoose.model('Registration', RegistrationSchema);