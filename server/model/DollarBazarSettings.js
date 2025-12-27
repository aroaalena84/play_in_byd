const mongoose = require('mongoose');


const dollarBazarSchema = new mongoose.Schema({
    gatewayId: {
        type: String,
        default: 'dollar_bazar',
        unique: true
    },
    name: {
        type: String,
        default: 'Dollar Bazar'
    },
    status: {
        type: Boolean,
        default: false
    },
    // PayIn Credentials
    payinApiKey: String,
    payinSalt: String,
    payinClientId: String,
    payinBaseUrl: {
        type: String,
        default: ''
    },

    // Payout Credentials
    payoutApiKey: String,
    payoutSalt: String,
    payoutClientId: String,
    payoutBaseUrl: {
        type: String,
        default: ''
    },

    // Keep these
    minAmount: {
        type: Number,
        default: 0
    },
    maxAmount: {
        type: Number,
        default: 100
    },
    processingFee: {
        type: Number,
        default: 0
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('DollarBazarSettings', dollarBazarSchema);