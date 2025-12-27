const mongoose = require('mongoose');

const paymentGatewayLogSchema = new mongoose.Schema({
    // normalize gateway name (DOLLARBAZAR, PROTONPAY, etc.)
    gateway: {
        type: String,
        index: true,
    },

    // ERROR, PAYIN, WEBHOOK, STATUS_CHECK etc.
    logType: {
        type: String,
        index: true,
    },

    // generic status when applicable
    status: {
        type: String
    },

    // optional values
    amount: Number,
    transactionId: String,
    orderId: String,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        index: true
    },

    // store entire JSON request/response/error without restrictions
    requestData: mongoose.Schema.Types.Mixed,
    responseData: mongoose.Schema.Types.Mixed,

    // errors (message, code, stack)
    error: mongoose.Schema.Types.Mixed,

    endpoint: String,

    insert_date: {
        type: Date,
        default: Date.now
    }
},
{
    timestamps: true,
    strict: false          // <<< IMPORTANT: allow extra fields
});

module.exports = mongoose.model('PaymentGatewayLog', paymentGatewayLogSchema);
