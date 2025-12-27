// services/payminati.service.js
const axios = require('axios');
const crypto = require('crypto');
const PayMinatiSettings = require('../model/PayMinatiSettings');

async function getPayMinatiConfig() {
    return await PayMinatiSettings.findOne({ gatewayId: 'pay_minati' });
}

// Helper to generate random order ID (like PHP's Str::random(10))
function generateOrderId(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Helper functions for name/email generation (from PHP)
function generateRandomNameList() {
    const firstNames = ['Raj', 'Amit', 'Suresh', 'Priya', 'Anjali', 'Vikas'];
    const lastNames = ['Sharma', 'Patel', 'Singh', 'Kumar', 'Verma', 'Yadav'];
    return {
        first: firstNames[Math.floor(Math.random() * firstNames.length)],
        last: lastNames[Math.floor(Math.random() * lastNames.length)]
    };
}

function generateRandomEmail() {
    const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com'];
    const randomString = Math.random().toString(36).substring(7);
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `${randomString}@${domain}`;
}

// AES-256-CBC encryption (same as PHP's openssl_encrypt)
function encryptPayMinatiPayload(payload, config) {
    try {
        const key = Buffer.from(config.encryptionKey, 'base64');
        // IV from hex string as per PHP code
        const iv = Buffer.from(config.ivKey.replace(/-/g, ''), 'hex');
        
        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'binary');
        encrypted += cipher.final('binary');
        
        return Buffer.from(encrypted, 'binary').toString('base64');
    } catch (error) {
        console.error('PayMinati encryption error:', error);
        throw new Error('Encryption failed');
    }
}

async function initiatePayMinatiTransaction(payload) {
    try {
        const config = await getPayMinatiConfig();
        
        if (!config || !config.status) {
            return {
                success: false,
                msg: "PayMinati gateway is disabled or not configured"
            };
        }

        // Validate amount against limits
        const amount = Number(payload.amount);
        if (amount < config.minAmount || amount > config.maxAmount) {
            return {
                success: false,
                msg: `Amount must be between ₹${config.minAmount} and ₹${config.maxAmount}`,
                code: 'INVALID_AMOUNT'
            };
        }

        // Check for required credentials
        if (!config.secretKey) {
            return {
                success: false,
                msg: "PayMinati configuration is incomplete (missing secret key)",
                code: 'CONFIG_INCOMPLETE'
            };
        }

        // Generate order ID (like PHP's Str::random(10))
        const orderId = generateOrderId(10);
        
        // Get user info from payload or generate random
        const userName = generateRandomNameList();
        const userEmail = payload.customerEmail || payload.email || generateRandomEmail();
        
        // Prepare request data as per PHP code
        const requestData = {
            merchant_order_id: orderId,
            first_name: userName.first,
            last_name: userName.last,
            email: userEmail,
            phone_number: payload.customerMobile || payload.phone || "",
            amount: amount,
            membership_duration: 3,
            response_url: config.webhookUrl || `${process.env.BASE_URL}/api/payment/payminati-webhook`,
            webhook_url: config.webhookUrl || `${process.env.BASE_URL}/api/payment/payminati-webhook`
        };

        console.log("📤 PayMinati Request Payload:", requestData);
        console.log("📤 PayMinati config.baseUrl:", config.baseUrl);

        // Encrypt the payload
        const encryptedData = encryptPayMinatiPayload(requestData, config);
        
        const apiData = {
            encryted_data: encryptedData,
        };

        console.log("📤 PayMinati Encrypted Data (first 100 chars):", encryptedData.substring(0, 100));
        console.log("📤 PayMinati secret key", config.secretKey);


        // Make API request
        const headers = {
            'Authorization': `Bearer ${config.secretKey}`,
            'Content-Type': 'application/json'
        };

        const response = await axios.post(`${config.baseUrl}/v2/upi/payin`, apiData, {
            headers: headers,
            timeout: 30000
        });
        console.log("🚀 ~ initiatePayMinatiTransaction ~ response:", response)

        console.log("📥 PayMinati Response Status:", response.status);
        console.log("📥 PayMinati Response Data:", response.data);

        // Process response as per PHP code
        if (response.data && response.data.status === "authenticate") {
            const payMinatiOrderId = response.data.payminati_order_id;
            
            return {
                success: true,
                data: {
                    transactionId: payMinatiOrderId,
                    intentUrl: response.data.upi_intent,
                    upi_intent: response.data.upi_intent,
                    orderId: orderId,
                    merchantOrderId: orderId,
                    amount: payload.amount,
                    gateway: 'PAYMINATI',
                    payminati_order_id: payMinatiOrderId
                },
                rawResponse: response.data
            };
        } else {
            const errorMessage = response.data?.message || 
                                response.data?.error || 
                                'PayMinati initiation failed';
            
            return {
                success: false,
                msg: errorMessage,
                code: 'INITIATION_FAILED',
                response: response.data
            };
        }

    } catch (error) {
        console.error("❌ PayMinati Initiation Error:", {
            message: error.message,
            code: error.code,
            response: error.response?.data,
            status: error.response?.status,
            url: error.config?.url
        });
        
        let errorMsg = "PayMinati payment initiation failed";
        let errorCode = 'API_ERROR';
        
        if (error.response) {
            if (error.response.status === 400) {
                errorMsg = "Invalid request to PayMinati";
            } else if (error.response.status === 401) {
                errorMsg = "Invalid PayMinati API credentials";
                errorCode = 'INVALID_CREDENTIALS';
            } else if (error.response.data?.message) {
                errorMsg = `PayMinati: ${error.response.data.message}`;
            }
        }

        return {
            success: false,
            msg: errorMsg,
            code: errorCode
        };
    }
}

async function checkPayMinatiStatus(orderId, transactionId) {
    // Note: PHP code doesn't show status API endpoint
    // PayMinati likely uses webhooks only
    return {
        success: true,
        data: {
            status: 'pending',
            orderId: orderId,
            transactionId: transactionId,
            message: 'Status updates via webhook only'
        }
    };
}

module.exports = {
    getPayMinatiConfig,
    initiatePayMinatiTransaction,
    checkPayMinatiStatus
};