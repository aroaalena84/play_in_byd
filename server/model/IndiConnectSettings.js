const mongoose = require('mongoose');


const indiConnectSchema = new mongoose.Schema({
    gatewayId: {
        type: String,
        default: 'indi_connect',
        unique: true
    },
    name: {
        type: String,
        default: 'IndiConnect'
    },
    status: {
        type: Boolean,
        default: false
    },

    // URLs
    baseUrl: {
        type: String,
        default: ''
    },

    // API Credentials
    serviceKey: String,
    providerCode: String,

    // Limits (in rupees)
    minPayIn: {
        type: Number,
        default: 0
    },
    maxPayIn: {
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

module.exports = mongoose.model('IndiConnectSettings', indiConnectSchema);