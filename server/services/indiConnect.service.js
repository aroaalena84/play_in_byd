// services/indiConnect.service.js
const axios = require('axios');
const IndiConnectSettings = require('../model/IndiConnectSettings');

async function getIndiConnectConfig() {
    return await IndiConnectSettings.findOne({ gatewayId: 'indi_connect' });
}

async function initiateIndiConnectTransaction(payload) {
    try {
        const config = await getIndiConnectConfig();
        
        if (!config || !config.status) {
            return {
                success: false,
                msg: "IndiConnect gateway is disabled or not configured"
            };
        }

        console.log("🔌 IndiConnect Config:", {
            baseUrl: config.baseUrl,
            providerCode: config.providerCode,
            status: config.status,
            minPayIn: config.minPayIn,
            maxPayIn: config.maxPayIn
        });

        // Validate amount against limits
        const amount = Number(payload.amount);
        if (amount < config.minPayIn || amount > config.maxPayIn) {
            return {
                success: false,
                msg: `Amount must be between ₹${config.minPayIn} and ₹${config.maxPayIn}`,
                code: 'INVALID_AMOUNT'
            };
        }

        // Check for required credentials
        if (!config.serviceKey || !config.providerCode) {
            return {
                success: false,
                msg: "IndiConnect configuration is incomplete",
                code: 'CONFIG_INCOMPLETE'
            };
        }

        // Prepare headers as per PHP code
        const headers = {
            'Authorization': 'x-api-access indc_live_8acb4c1ccc7b9e42:ac_live_884bc0e3640a4071', // This seems to be static in PHP
            'service-key': config.serviceKey,
            'providercode': config.providerCode,
            'Content-Type': 'application/json'
        };

        // Prepare request data as per PHP code
        const requestData = {
            customerName: payload.customerName || payload.userName || `User${payload.userId}`,
            amount: amount, // Float value as in PHP
            phone: payload.phone || payload.customerMobile || payload.phoneNumber || "",
            paymentRemark: payload.transactionRemark || `Payment intent for order_id ${payload.orderId}`,
            orderId: payload.orderId
        };

        // Use the URL from PHP code
        const apiUrl = config.baseUrl || 'https://laxmimatatraders.xyz/pg/indicollect/upi/intent/request';

        console.log("📤 IndiConnect Request:", {
            url: apiUrl,
            headers: {
                ...headers,
                'service-key': '***' + (config.serviceKey ? config.serviceKey.slice(-4) : ''),
                'providercode': config.providerCode ? '***' + config.providerCode.slice(-4) : ''
            },
            data: requestData
        });

        // Make API request using axios
        const response = await axios.post(apiUrl, requestData, {
            headers: headers,
            timeout: 30000,
            validateStatus: function (status) {
                return status < 500; // Reject only server errors
            }
        });

        console.log("📥 IndiConnect Response Status:", response.status);
        console.log("📥 IndiConnect Response Data:", response.data);

        // Check response structure as per PHP code
        if (response.data && response.data.status === 'SUCCESS') {
            const transactionId = response.data.data?.transactionId;
            const intentLink = response.data.data?.intentLink;

            if (!intentLink) {
                console.error("No intent link in response");
                return {
                    success: false,
                    msg: "No payment link received from IndiConnect",
                    code: 'NO_PAYMENT_LINK',
                    response: response.data
                };
            }

            return {
                success: true,
                data: {
                    transactionId: transactionId,
                    intentUrl: intentLink,
                    intentLink: intentLink,
                    orderId: payload.orderId,
                    amount: payload.amount,
                    gateway: 'INDICONNECT',
                    merchantOrderId: payload.orderId
                },
                rawResponse: response.data
            };
        } else {
            const errorMessage = response.data?.message || 
                                response.data?.error || 
                                `IndiConnect initiation failed with status: ${response.data?.status || response.status}`;
            
            return {
                success: false,
                msg: errorMessage,
                code: 'INITIATION_FAILED',
                response: response.data
            };
        }

    } catch (error) {
        console.error("❌ IndiConnect Initiation Error:", {
            message: error.message,
            code: error.code,
            response: error.response?.data,
            status: error.response?.status,
            url: error.config?.url
        });
        
        let errorMsg = "IndiConnect payment initiation failed";
        let errorCode = 'API_ERROR';
        
        if (error.response) {
            if (error.response.status === 400) {
                errorMsg = "Invalid request to IndiConnect";
            } else if (error.response.status === 401) {
                errorMsg = "Invalid IndiConnect API credentials";
                errorCode = 'INVALID_CREDENTIALS';
            } else if (error.response.data?.message) {
                errorMsg = `IndiConnect: ${error.response.data.message}`;
            }
        } else if (error.code === 'ENOTFOUND') {
            errorMsg = "Cannot connect to IndiConnect server";
            errorCode = 'CONNECTION_FAILED';
        } else if (error.code === 'ECONNREFUSED') {
            errorMsg = "IndiConnect server refused connection";
            errorCode = 'CONNECTION_REFUSED';
        } else if (error.code === 'ETIMEDOUT') {
            errorMsg = "Connection to IndiConnect timed out";
            errorCode = 'TIMEOUT';
        }

        return {
            success: false,
            msg: errorMsg,
            code: errorCode
        };
    }
}

async function checkIndiConnectStatus(orderId, transactionId) {
    try {
        const config = await getIndiConnectConfig();
        
        if (!config || !config.status) {
            return {
                success: false,
                msg: "IndiConnect gateway is disabled"
            };
        }

        // You might need to implement this based on IndiConnect's status API
        // Since PHP code doesn't show status check, this is a placeholder
        return {
            success: true,
            data: {
                status: 'pending', // Default status
                orderId: orderId,
                transactionId: transactionId,
                message: 'Check webhook for actual status'
            }
        };
        
    } catch (error) {
        console.error("IndiConnect status check error:", error);
        return {
            success: false,
            msg: "Failed to check IndiConnect status",
            error: error.message
        };
    }
}

module.exports = {
    getIndiConnectConfig,
    initiateIndiConnectTransaction,
    checkIndiConnectStatus
};