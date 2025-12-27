// models/ManualPayment.js
const mongoose = require('mongoose');

const manualPaymentSchema = new mongoose.Schema({
    qrCode: {
        data: {
            type: Buffer,
            required: true
        },
        contentType: {
            type: String,
            required: true
        }
    },
    upiId: {
        type: String,
        default: ""
    },
    bankDetails: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ManualPayment', manualPaymentSchema);