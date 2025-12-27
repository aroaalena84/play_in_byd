const express = require("express");
const router = express.Router();

const { 
    addMoneyViaGateway, 
    getAvailablePaymentGateways,
    refreshPGTransactionStatus 
} = require("../controllers/payment.controller");
// const { 
//     dollarbazarWebhook, 
//     protonpayWebhook 
// } = require("../controllers/webhook.controller");

// Payment endpoints
router.post("/api/add-money/payment-gateway", addMoneyViaGateway);
router.post("/api/get-available-gateways", getAvailablePaymentGateways);
router.post("/pg/refresh-pg-transaction", refreshPGTransactionStatus);



module.exports = router;