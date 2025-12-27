const mongoose = require('mongoose');


const protonPaySchema = new mongoose.Schema({
    gatewayId: {
        type: String,
        default: 'proton_pay',
        unique: true
    },
    name: {
        type: String,
        default: 'Proton Pay'
    },
    status: {
        type: Boolean,
        default: false
    },

    // API Credentials
    merchantCode: String,
    merchantKey: String,

    // URLs
    baseUrl: {
        type: String,
        default: 'https://api.protonpay.io'
    },
    returnUrl: String,
    notifyUrl: String,

    // Limits (in rupees)
    minPayin: {
        type: Number,
        default: 0
    },
    maxPayin: {
        type: Number,
        default: 0
    },
    minPayOut: {
        type: Number,
        default: 0
    },
    maxPayOut: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ProtonPaySettings', protonPaySchema);