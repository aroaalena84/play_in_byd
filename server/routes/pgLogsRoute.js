// routes/pgLogsRoute.js

const express = require('express');
const router = express.Router();
const PaymentGatewayLog = require('../model/payment_gateways_log'); // Import your actual model

// Get all logs (will work with your existing data)
// router.get('/admin/pg-logs', async (req, res) => {
//     try {
//         const {
//             gateway,
//             status,
//             startDate,
//             endDate,
//             page = 1,
//             limit = 20
//         } = req.query;

//         const query = {};

//         // Filter by gateway
//         if (gateway) {
//             query.gateway = gateway.toUpperCase();
//         }

//         // Filter by status (check both old and new formats)
//         if (status) {
//             query.$or = [
//                 { status: status },
//                 { 'responseData.status': status }
//             ];
//         }

//         // Filter by date range
//         if (startDate || endDate) {
//             const dateField = 'createdAt';
//             query[dateField] = {};
//             if (startDate) query[dateField].$gte = new Date(startDate);
//             if (endDate) query[dateField].$lte = new Date(endDate);
//         }

//         const skip = (page - 1) * limit;

//         // Get all logs (both old and new format)
//         const logs = await PaymentGatewayLog.find(query)
//             .sort({ createdAt: -1 })
//             .skip(skip)
//             .limit(parseInt(limit))
//             .lean();

//         const total = await PaymentGatewayLog.countDocuments(query);

//         // Transform data to consistent format
//         const transformedLogs = logs.map(log => {
//             // If it's old format (direct fields), wrap them in responseData
//             if (log.status && !log.responseData) {
//                 return {
//                     _id: log._id,
//                     gateway: log.gateway || 'UNKNOWN',
//                     logType: log.logType || 'ERROR',
//                     responseData: {
//                         status: log.status,
//                         amount: log.amount,
//                         userId: log.userId,
//                         transactionId: log.transactionId,
//                         createdAt: log.createdAt,
//                         updatedAt: log.updatedAt
//                     },
//                     createdAt: log.createdAt,
//                     updatedAt: log.updatedAt
//                 };
//             }
//             // If it's new format, return as is
//             return log;
//         });

//         return res.json({
//             success: true,
//             data: transformedLogs,
//             pagination: {
//                 page: parseInt(page),
//                 limit: parseInt(limit),
//                 total,
//                 pages: Math.ceil(total / limit)
//             }
//         });
//     } catch (error) {
//         console.error('Error fetching PG logs:', error);
//         return res.status(500).json({
//             success: false,
//             msg: 'Error fetching logs',
//             error: error.message
//         });
//     }
// });

router.get('/admin/pg-logs', async (req, res) => {
    try {
        const {
            gateway,
            status,
            logType,
            hasError,
            startDate,
            endDate,
            page = 1,
            limit = 20
        } = req.query;

        const query = {};

        if (gateway) {
            query.gateway = gateway.toUpperCase();
        }

        if (logType) {
            query.logType = logType.toUpperCase();
        }

        if (status) {
            query.$or = [
                { status },
                { 'responseData.status': status }
            ];
        }

        // 🔥 Error filter
        if (hasError === 'true') {
            query['responseData.error'] = { $exists: true, $ne: '' };
        }
        if (hasError === 'false') {
            query['responseData.error'] = { $exists: false };
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;

        const logs = await PaymentGatewayLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean();

        const total = await PaymentGatewayLog.countDocuments(query);

        return res.json({
            success: true,
            data: logs,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            msg: 'Error fetching logs'
        });
    }
});




// Get log by ID
router.get('/admin/pg-logs/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const log = await PaymentGatewayLog.findById(id).lean();
        
        if (!log) {
            return res.status(404).json({
                success: false,
                msg: 'Log not found'
            });
        }

        // Transform if old format
        if (log.status && !log.responseData) {
            log.responseData = {
                status: log.status,
                amount: log.amount,
                userId: log.userId,
                transactionId: log.transactionId,
                createdAt: log.createdAt,
                updatedAt: log.updatedAt
            };
        }

        return res.json({
            success: true,
            data: log
        });
    } catch (error) {
        console.error('Error fetching log by ID:', error);
        return res.status(500).json({
            success: false,
            msg: 'Error fetching log',
            error: error.message
        });
    }
});

module.exports = router;











// const express = require('express');
// const router = express.Router();
// const pgLogger = require('../services/pgLogger.service');

// // Get all PG logs with filters
// router.get('/admin/pg-logs', async (req, res) => {
//     try {
//         const {
//             logType,
//             gateway,
//             status,
//             startDate,
//             endDate,
//             orderId,
//             userId,
//             page = 1,
//             limit = 20
//         } = req.query;

//         const result = await pgLogger.getErrorLogs({
//             logType,
//             gateway,
//             status,
//             startDate,
//             endDate,
//             orderId,
//             userId,
//             page: parseInt(page),
//             limit: parseInt(limit)
//         });

//         return res.json(result);
//     } catch (error) {
//         console.error('Error fetching PG logs:', error);
//         return res.status(500).json({
//             success: false,
//             msg: 'Error fetching logs',
//             error: error.message
//         });
//     }
// });

// // Get specific log by ID
// router.get('/admin/pg-logs/:id', async (req, res) => {
//     try {
//         const { id } = req.params;
//         const result = await pgLogger.getLogById(id);

//         if (!result.success) {
//             return res.status(404).json(result);
//         }

//         return res.json(result);
//     } catch (error) {
//         console.error('Error fetching log by ID:', error);
//         return res.status(500).json({
//             success: false,
//             msg: 'Error fetching log',
//             error: error.message
//         });
//     }
// });

// // Get logs summary/stats
// router.get('/admin/pg-logs-stats', async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;

//         const query = {};
//         if (startDate || endDate) {
//             query.createdAt = {};
//             if (startDate) query.createdAt.$gte = new Date(startDate);
//             if (endDate) query.createdAt.$lte = new Date(endDate);
//         }

//         // You can add more complex aggregations as needed
//         const stats = {
//             totalLogs: await PaymentGatewayLog.countDocuments(query),
//             byLogType: await PaymentGatewayLog.aggregate([
//                 { $match: query },
//                 { $group: { _id: '$logType', count: { $sum: 1 } } }
//             ]),
//             byGateway: await PaymentGatewayLog.aggregate([
//                 { $match: query },
//                 { $group: { _id: '$gateway', count: { $sum: 1 } } }
//             ]),
//             byStatus: await PaymentGatewayLog.aggregate([
//                 { $match: query },
//                 { $group: { _id: '$status', count: { $sum: 1 } } }
//             ])
//         };

//         return res.json({
//             success: true,
//             data: stats
//         });
//     } catch (error) {
//         console.error('Error fetching PG stats:', error);
//         return res.status(500).json({
//             success: false,
//             msg: 'Error fetching stats',
//             error: error.message
//         });
//     }
// });

// module.exports = router;