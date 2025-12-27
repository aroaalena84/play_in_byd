const PaymentGatewayLog = require('../model/payment_gateways_log');

class PGLogger {
    constructor() {
        this.gateways = ['DOLLARBAZAR', 'PROTONPAY', 'INDICONNECT', 'PAYMINATI'];
    }

    // ✅ SINGLE METHOD: Store any kind of response
  async logAnyResponse({
    gateway = 'UNKNOWN',
    logType = 'ERROR',
    responseData = {}
}) {
    try {
        const validGateway = this.gateways.includes(gateway?.toUpperCase())
            ? gateway.toUpperCase()
            : 'UNKNOWN';

        // normalize top-level fields for easier searching
        const logEntry = await PaymentGatewayLog.create({
            gateway: validGateway,
            logType: logType?.toUpperCase(),
            status: responseData?.status || null,
            userId: responseData?.userId || null,
            orderId: responseData?.orderId || responseData?.merchantOrderId || null,
            transactionId: responseData?.transactionId || responseData?.txnId || null,
            amount: responseData?.amount || null,

            // store EVERYTHING safely
            responseData: responseData
        });

        console.log(`📝 Log saved: ${validGateway} - ${logType}`);
        return logEntry;
    } catch (error) {
        console.error('❌ Error saving log:', error.message);
        return null;
    }
}


    // ✅ Get all logs with flexible filtering
    async getLogs({
        gateway,
        logType,
        status,
        startDate,
        endDate,
        page = 1,
        limit = 20
    }) {
        try {
            const query = {};

            // Filter by gateway
            if (gateway) {
                query.gateway = gateway.toUpperCase();
            }

            // Filter by logType
            if (logType) {
                query.logType = logType.toUpperCase();
            }

            // Filter by status in responseData
            if (status) {
                query['responseData.status'] = status;
            }

            // Filter by date range
            if (startDate || endDate) {
                query.createdAt = {};
                if (startDate) query.createdAt.$gte = new Date(startDate);
                if (endDate) query.createdAt.$lte = new Date(endDate);
            }

            const skip = (page - 1) * limit;

            // Get logs with proper population
            const logs = await PaymentGatewayLog.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean();

            const total = await PaymentGatewayLog.countDocuments(query);

            return {
                success: true,
                data: logs,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            console.error('Error fetching logs:', error);
            return {
                success: false,
                msg: 'Error fetching logs',
                error: error.message
            };
        }
    }
}

// Create singleton instance
const pgLogger = new PGLogger();
module.exports = pgLogger;








// const PaymentGatewayLog = require('../model/payment_gateway_log_module');

// class PGLogger {
//     constructor() {
//         this.gateways = ['DOLLARBAZAR', 'PROTONPAY', 'INDICONNECT', 'PAYMINATI'];
//     }

//     // ✅ ONLY log errors (not success, not pending, not processing)
//     async logError({
//         gateway = 'UNKNOWN',
//         logType = 'ERROR',
//         userId = null,
//         amount = 0,
//         orderId = null,
//         transactionId = null,
//         error,
//         endpoint = '',
//         requestData = {},
//         responseData = {},
//         errorCode = 'UNKNOWN'
//     }) {
//         try {
//             // Only create log entry when there's an actual error
//             if (!error) {
//                 console.log('No error provided, skipping log');
//                 return null;
//             }

//             const logEntry = await PaymentGatewayLog.create({
//                 logType: logType, // Always 'ERROR' for error logs
//                 gateway: gateway,
//                 userId: userId,
//                 orderId: orderId,
//                 transactionId: transactionId,
//                 amount: amount,
//                 status: 'FAILED', // Always FAILED for errors
//                 fundStatus: 2, // Always 2 (failed) for errors
//                 requestData: requestData,
//                 responseData: responseData,
//                 rawResponse: responseData,
//                 error: {
//                     message: error?.message || 'Unknown error occurred',
//                     stack: error?.stack || '',
//                     code: error?.code || errorCode
//                 },
//                 endpoint: endpoint,
//                 ipAddress: requestData?.ipAddress,
//                 userAgent: requestData?.userAgent,
//                 createdAt: new Date(),
//                 updatedAt: new Date()
//             });
            
//             console.log(`❌ PG ERROR Logged: ${gateway} - ${error?.message}`);
//             return logEntry;
//         } catch (logError) {
//             console.error('❌ Failed to create error log:', logError);
//             return null;
//         }
//     }

//     // ✅ Get ONLY error logs
//     async getErrorLogs({
//         gateway,
//         startDate,
//         endDate,
//         orderId,
//         userId,
//         page = 1,
//         limit = 20
//     }) {
//         try {
//             const query = {
//                 logType: 'ERROR' // Only get ERROR type logs
//             };

//             if (gateway) query.gateway = gateway;
//             if (orderId) query.orderId = orderId;
//             if (userId) query.userId = userId;

//             if (startDate || endDate) {
//                 query.createdAt = {};
//                 if (startDate) query.createdAt.$gte = new Date(startDate);
//                 if (endDate) query.createdAt.$lte = new Date(endDate);
//             }

//             const skip = (page - 1) * limit;

//             const logs = await PaymentGatewayLog.find(query)
//                 .sort({ createdAt: -1 })
//                 .skip(skip)
//                 .limit(limit)
//                 .populate('userId', 'user_name email mobile')
//                 .lean();

//             const total = await PaymentGatewayLog.countDocuments(query);

//             return {
//                 success: true,
//                 data: logs,
//                 pagination: {
//                     page,
//                     limit,
//                     total,
//                     pages: Math.ceil(total / limit)
//                 }
//             };
//         } catch (error) {
//             console.error('Error fetching error logs:', error);
//             return {
//                 success: false,
//                 msg: 'Error fetching error logs',
//                 error: error.message
//             };
//         }
//     }

//     // ✅ Get error log by ID
//     async getErrorLogById(logId) {
//         try {
//             const log = await PaymentGatewayLog.findOne({
//                 _id: logId,
//                 logType: 'ERROR'
//             })
//             .populate('userId', 'user_name email mobile')
//             .lean();

//             if (!log) {
//                 return {
//                     success: false,
//                     msg: 'Error log not found'
//                 };
//             }

//             return {
//                 success: true,
//                 data: log
//             };
//         } catch (error) {
//             console.error('Error fetching error log by ID:', error);
//             return {
//                 success: false,
//                 msg: 'Error fetching error log',
//                 error: error.message
//             };
//         }
//     }
// }

// // Create singleton instance
// const pgLogger = new PGLogger();
// module.exports = pgLogger;












// const PaymentGatewayLog = require('../model/payment_gateway_log_module');

// class PGLogger {
//     constructor() {
//         this.gateways = ['DOLLARBAZAR', 'PROTONPAY', 'INDICONNECT', 'PAYMINATI'];
//     }
    

//     // Create a new log entry
//     async createLog(logData) {
//         console.log("🚀 ~ PGLogger ~ createLog ~ logData:", logData)
//         try {
//             const logEntry = await PaymentGatewayLog.create({
//                 ...logData,
//                 createdAt: new Date(),
//                 updatedAt: new Date()
//             });
//             console.log("🚀 ~ PGLogger ~ createLog ~ logEntry:", logEntry)

//             // console.log(`📝 PG Log created: ${logEntry._id} - ${logEntry.logType} - ${logEntry.gateway}`);
//             return logEntry;
//         } catch (error) {
//             console.error('❌ Error creating PG log:', error);
//             return null;
//         }
//     }

//     // Log payin initiation
//     async logPayinInitiation({ gateway, userId, orderId, amount, requestData, responseData, error = null }) {
//         return this.createLog({
//             logType: 'PAYIN',
//             gateway,
//             userId,
//             orderId,
//             transactionId: responseData?.transactionId || responseData?.payinId,
//             merchantOrderId: orderId,
//             amount,
//             status: error ? 'FAILED' : (responseData?.success ? 'PENDING' : 'FAILED'),
//             fundStatus: 0,
//             requestData,
//             responseData,
//             rawResponse: responseData,
//             error: error ? {
//                 message: error.message,
//                 stack: error.stack,
//                 code: error.code
//             } : undefined,
//             endpoint: '/api/add-money/payment-gateway'
//         });
//     }

//     // Log webhook
//     async logWebhook({ gateway, orderId, webhookPayload, status, fundStatus, error = null }) {
//         return this.createLog({
//             logType: 'WEBHOOK',
//             gateway,
//             orderId,
//             transactionId: webhookPayload?.transactionId || webhookPayload?.payinId,
//             status: status || webhookPayload?.status,
//             fundStatus: fundStatus || 0,
//             webhookPayload,
//             responseData: webhookPayload,
//             rawResponse: webhookPayload,
//             error: error ? {
//                 message: error.message,
//                 stack: error.stack
//             } : undefined,
//             endpoint: '/api/webhook/' + gateway.toLowerCase()
//         });
//     }

//     // Log payout
//     async logPayout({ gateway, userId, orderId, amount, requestData, responseData, error = null }) {
//         return this.createLog({
//             logType: 'PAYOUT',
//             gateway,
//             userId,
//             orderId,
//             transactionId: responseData?.transactionId || responseData?.payoutId,
//             amount,
//             status: error ? 'FAILED' : (responseData?.success ? 'PROCESSING' : 'FAILED'),
//             fundStatus: 0,
//             requestData,
//             responseData,
//             rawResponse: responseData,
//             error: error ? {
//                 message: error.message,
//                 stack: error.stack,
//                 code: error.code
//             } : undefined,
//             endpoint: '/api/payout'
//         });
//     }

//     // Log status check
//     async logStatusCheck({ gateway, orderId, statusResponse, error = null }) {
//         return this.createLog({
//             logType: 'STATUS_CHECK',
//             gateway,
//             orderId,
//             status: statusResponse?.status,
//             fundStatus: this.mapStatusToFundStatus(statusResponse?.status),
//             responseData: statusResponse,
//             rawResponse: statusResponse,
//             error: error ? {
//                 message: error.message,
//                 stack: error.stack
//             } : undefined,
//             endpoint: '/api/refresh-pg-status'
//         });
//     }

//     // Log error
//     async logError({ gateway, logType, orderId, userId, error, endpoint }) {
//         return this.createLog({
//             logType: logType || 'ERROR',
//             gateway: gateway || 'UNKNOWN',
//             userId,
//             orderId,
//             status: 'FAILED',
//             fundStatus: 2,
//             error: {
//                 message: error.message,
//                 stack: error.stack,
//                 code: error.code
//             },
//             endpoint
//         });
//     }

//     // Helper to map status to fundStatus
//     mapStatusToFundStatus(status) {
//         if (!status) return 0;

//         const statusMap = {
//             'SUCCESS': 1,
//             'PAID': 1,
//             'success': 1,
//             'FAILED': 2,
//             'FAIL': 2,
//             'failed': 2,
//             'PENDING': 0,
//             'pending': 0,
//             'PROCESSING': 0
//         };

//         return statusMap[status.toUpperCase()] || 0;
//     }

//     // Get logs with filters
//     async getLogs({
//         logType,
//         gateway,
//         status,
//         startDate,
//         endDate,
//         orderId,
//         userId,
//         page = 1,
//         limit = 20
//     }) {
//         try {
//             const query = {};

//             if (logType) query.logType = logType;
//             if (gateway) query.gateway = gateway;
//             if (status) query.status = status;
//             if (orderId) query.orderId = orderId;
//             if (userId) query.userId = userId;

//             if (startDate || endDate) {
//                 query.createdAt = {};
//                 if (startDate) query.createdAt.$gte = new Date(startDate);
//                 if (endDate) query.createdAt.$lte = new Date(endDate);
//             }

//             const skip = (page - 1) * limit;

//             const logs = await PaymentGatewayLog.find(query)
//                 .sort({ createdAt: -1 })
//                 .skip(skip)
//                 .limit(limit)
//                 .populate('userId', 'user_name email mobile')
//                 .lean();

//             const total = await PaymentGatewayLog.countDocuments(query);

//             return {
//                 success: true,
//                 data: logs,
//                 pagination: {
//                     page,
//                     limit,
//                     total,
//                     pages: Math.ceil(total / limit)
//                 }
//             };
//         } catch (error) {
//             console.error('Error fetching PG logs:', error);
//             return {
//                 success: false,
//                 msg: 'Error fetching logs',
//                 error: error.message
//             };
//         }
//     }

//     // Get log by ID
//     async getLogById(logId) {
//         try {
//             const log = await PaymentGatewayLog.findById(logId)
//                 .populate('userId', 'user_name email mobile')
//                 .lean();

//             if (!log) {
//                 return {
//                     success: false,
//                     msg: 'Log not found'
//                 };
//             }

//             return {
//                 success: true,
//                 data: log
//             };
//         } catch (error) {
//             console.error('Error fetching log by ID:', error);
//             return {
//                 success: false,
//                 msg: 'Error fetching log',
//                 error: error.message
//             };
//         }
//     }
// }

// // Create singleton instance
// const pgLogger = new PGLogger();
// module.exports = pgLogger;