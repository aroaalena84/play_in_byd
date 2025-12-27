const axios = require('axios');
const ProtonPaySettings = require('../model/ProtonPaySettings');

async function getProtonPayConfig() {
    return await ProtonPaySettings.findOne({ gatewayId: 'proton_pay' });
}

async function authenticateProtonPay() {
    // Proton Pay uses X-Key header, no separate authentication endpoint
    return true;
}

async function initiateProtonPayTransaction(payload) {
    try {
        const config = await getProtonPayConfig();
        console.log("🚀 ~ initiateProtonPayTransaction ~ config:", config)
        
        if (!config || !config.status) {
            return {
                success: false,
                msg: "Proton Pay gateway is disabled or not configured"
            };
        }

        console.log("Proton Pay Config:", {
            baseUrl: config.baseUrl,
            merchantCode: config.merchantCode,
            // apiKey: config.apiKey ? "***" + config.apiKey.slice(-4) : "Not set",
            apiKey: config.merchantKey,
            status: config.status,
            minPayin: config.minPayin,
            maxPayin: config.maxPayin
        });

        // Validate amount against limits
        const amountInRupees = Number(payload.amount);
        if (amountInRupees < config.minPayin || amountInRupees > config.maxPayin) {
            return {
                success: false,
                msg: `Amount must be between ₹${config.minPayin} and ₹${config.maxPayin}`,
                code: 'INVALID_AMOUNT'
            };
        }

        // Convert amount to paise (minor units) - MUST BE INTEGER
        const amountInPaise = Math.round(amountInRupees * 100);
        
        // Prepare data similar to PHP code
        const requestData = {
            amount: amountInPaise,
            userName: payload.userName || `User${payload.userId}`,
            userId: String(payload.userId),
            phoneNumber: payload.phoneNumber || payload.customerMobile || "",
            email: payload.email || payload.customerEmail || "",
            merchantCode: config.merchantCode,
            merchantOrderId: payload.orderId,
            channel: 'trusted',
            returnUrl: config.returnUrl || 'https://api.protonpay.io/return'
        };
        console.log("🚀 ~ initiateProtonPayTransaction ~ requestData:", requestData)

        console.log("Proton Pay Initiate Request:", {
            url: `${config.baseUrl}/api/payins/initiate`,
            data: requestData,
            amountInPaise: amountInPaise,
            amountInRupees: amountInRupees
        });
        
        // Step 1: Initialize Payin (GET payinId and payinUrl)
        const initResponse = await axios.post(
            `${config.baseUrl}/api/payins/initiate`,
            requestData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Key': config.merchantKey
                },
                timeout: 15000
            }
        );

        console.log("Proton Pay Initiate Response Status:", initResponse.status);
        console.log("Proton Pay Initiate Response Data:", initResponse.data);

        if (initResponse.status === 201) {
            const payinId = initResponse.data.payinId;
            const payinUrl = initResponse.data.payinUrl;
            
            // Step 2: Get UPI Link from assignment API (optional)
            let upiLink = null;
            try {
                const assignmentResponse = await axios.post(
                    `${config.baseUrl}/api/payins/assignment`,
                    {
                        merchantCode: config.merchantCode,
                        merchantOrderId: payload.orderId,
                        payinId: payinId
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Key': config.apiKey
                        },
                        timeout: 10000
                    }
                );

                if (assignmentResponse.status === 200) {
                    upiLink = assignmentResponse.data.upiLink;
                    console.log("Got UPI Link from assignment API:", upiLink);
                }
            } catch (assignmentError) {
                console.log("Assignment API failed, using payinUrl:", assignmentError.message);
                // Continue with payinUrl if assignment fails
            }

            return {
                success: true,
                data: {
                    transactionId: payinId,
                    intentUrl: upiLink || payinUrl, // Prefer UPI link if available
                    payinUrl: payinUrl,
                    upiLink: upiLink,
                    orderId: payload.orderId,
                    amount: payload.amount,
                    gateway: 'PROTONPAY',
                    merchantOrderId: payload.orderId,
                    payinId: payinId
                },
                rawResponse: initResponse.data
            };
        } else {
            return {
                success: false,
                msg: `Proton Pay initiation failed with status ${initResponse.status}`,
                code: 'INITIATION_FAILED',
                response: initResponse.data
            };
        }

    } catch (error) {
        console.error("Proton Pay Initiation Error:", {
            message: error.message,
            code: error.code,
            response: error.response?.data,
            status: error.response?.status,
            url: error.config?.url,
            headers: error.config?.headers ? {
                'X-Key': error.config.headers['X-Key'] ? "***" + error.config.headers['X-Key'].slice(-4) : "Not set"
            } : null
        });
        
        let errorMsg = "Proton Pay payment initiation failed";
        let errorCode = 'API_ERROR';
        
        if (error.response) {
            if (error.response.status === 400) {
                errorMsg = "Invalid request to Proton Pay";
            } else if (error.response.status === 461) {
                errorMsg = "Amount exceeds Proton Pay limits";
                errorCode = 'AMOUNT_LIMIT_EXCEEDED';
            } else if (error.response.status === 404) {
                errorMsg = "Invalid Proton Pay API key or merchant code";
                errorCode = 'INVALID_CREDENTIALS';
            } else if (error.response.data?.message) {
                errorMsg = `Proton Pay: ${error.response.data.message}`;
            } else if (error.response.data?.error) {
                errorMsg = `Proton Pay: ${error.response.data.error}`;
            }
        } else if (error.code === 'ENOTFOUND') {
            errorMsg = "Cannot connect to Proton Pay server. Please check the API URL";
            errorCode = 'CONNECTION_FAILED';
        } else if (error.code === 'ECONNREFUSED') {
            errorMsg = "Proton Pay server refused connection";
            errorCode = 'CONNECTION_REFUSED';
        } else if (error.code === 'ETIMEDOUT') {
            errorMsg = "Connection to Proton Pay timed out";
            errorCode = 'TIMEOUT';
        }

        return {
            success: false,
            msg: errorMsg,
            code: errorCode
        };
    }
}

async function checkProtonPayStatus(orderId, payinId) {
    try {
        const config = await getProtonPayConfig();
        
        if (!config) {
            return {
                success: false,
                msg: "Proton Pay configuration not found"
            };
        }

        const response = await axios.post(
            `${config.baseUrl}/api/payins/checkStatus`,
            {
                merchantCode: config.merchantCode,
                merchantOrderId: orderId,
                payinId: payinId
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Key': config.apiKey
                }
            }
        );

        return {
            success: true,
            data: response.data
        };

    } catch (error) {
        console.error("Proton Pay Status Check Error:", error);
        return {
            success: false,
            msg: error.response?.data?.message || "Failed to check Proton Pay status"
        };
    }
}

// Helper to generate random email/name (similar to PHP)
function generateRandomEmail() {
    return `user${Date.now()}@example.com`;
}

function generateRandomName() {
    return `User${Date.now()}`;
}

module.exports = {
    getProtonPayConfig,
    authenticateProtonPay,
    initiateProtonPayTransaction,
    checkProtonPayStatus,
    generateRandomEmail,
    generateRandomName
};