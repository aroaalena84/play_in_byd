// models/PayMinatiSettings.js
const mongoose = require('mongoose');

const payMinatiSchema = new mongoose.Schema({
    gatewayId: {
        type: String,
        default: 'pay_minati',
        unique: true
    },
    name: {
        type: String,
        default: 'PayMinati'
    },
    status: {
        type: Boolean,
        default: false
    },
    // API URLs
    baseUrl: {
        type: String,
        default: ''
    },

    ivKey: {
        type: String,
        default: ''
    },

    // API Credentials (from PHP: $getApiKey->data)
    secretKey: {
        type: String,
        default: ''
    },

    webhookUrl: {
        type: String,
        default: ''
    },

    // Limits (in rupees)
    minAmount: {
        type: Number,
        default: 1
    },
    maxAmount: {
        type: Number,
        default: 100000
    }

}, {
    timestamps: true
});

// If you need to keep old fields for backward compatibility, add them like this:
// payMinatiSchema.add({
//     // Legacy fields for compatibility
//     serviceKey: {
//         type: String,
//         select: false // Don't include in queries by default
//     },
//     // providerCode: {
//     //     type: String,
//     //     select: false
//     // },
//     // minPayIn: {
//     //     type: Number,
//     //     select: false
//     // },
//     // maxPayIn: {
//     //     type: Number,
//     //     select: false
//     // },
//     // minPayOut: {
//     //     type: Number,
//     //     select: false
//     // },
//     // maxPayOut: {
//     //     type: Number,
//     //     select: false
//     // },
//     minAmount: {
//         type: Number,
//         select: false
//     },
//     maxAmount: {
//         type: Number,
//         select: false
//     }
// });

module.exports = mongoose.model('PayMinatiSettings', payMinatiSchema);