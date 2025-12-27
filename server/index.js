require('dotenv').config()
const express = require('express');
const app = express();
const cors = require('cors');
const PORT = process.env.PORT || 8000;
const connectDB = require('./config/db_connection');
const cookieParser = require('cookie-parser');
const path = require('path');
const server = require('http').createServer(app);
const multer = require('multer'); // Add multer

const { Server } = require('socket.io');
const { initSocket } = require('./controllers/admin/socket');
// const { cronJobGame1p } = require('./controllers/cronJobController')
const { addUserSocket, removeUserSocket, emitToUser } = require('./utils/socketManager');
const user_module = require('./model/user_module');
const startAllArchiveCronJobs = require('./controllers/cronJobController').startAllArchiveCronJobs;
const startPayinStatusCron = require('./controllers/cronJobController').startPayinStatusCron;
const startPayoutStatusCron = require('./controllers/cronJobController').startPayoutStatusCron;

const logger = require('./utils/logger');
const logger_payIn_webhook = require('./utils/logger_payIn_webhook');


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log API details
// app.use((req, res, next) => {
//     const start = Date.now();

//     res.on("finish", () => {
//         const duration = Date.now() - start;

//         if (req.path == "/api/webhook/dollarbazar") {
//             logger_payIn_webhook.info({
//                 message: "API Request",
//                 method: req.method,
//                 path: req.path,
//                 query: req.query,
//                 body: req.body,
//                 statusCode: res.statusCode,
//                 duration: duration + "ms",
//                 timestamp: new Date().toISOString()
//             });
//         }
//         else {
//             logger.info({
//                 message: "API Request",
//                 method: req.method,
//                 path: req.path,
//                 query: req.query,
//                 body: req.body,
//                 statusCode: res.statusCode,
//                 duration: duration + "ms",
//                 timestamp: new Date().toISOString()
//             });
//         }

//     });

//     next();
// });


const io = new Server(server);

// Socket.IO connection handler
io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    // User identifies themselves with their userId
    socket.on("userIdentify", async (userId) => {
        console.log('📩 User identified:', userId);

        if (userId) {
            // Store the socket connection with user ID
            addUserSocket(userId, socket);

            // Store userId on socket for later cleanup
            socket.userId = userId;

            // Set up interval for periodic balance verification (optional)
            const intervalId = setInterval(async () => {
                try {
                    const user = await user_module.findById(userId);
                    if (user) {
                        socket.emit("balanceUpdate", {
                            success: true,
                            balance: user.balance,
                            timestamp: new Date()
                        });
                    }
                } catch (error) {
                    console.error("Periodic balance check error:", error);
                }
            }, 30000); // Every 30 seconds

            // Store interval ID to clear it later
            socket.userIntervalId = intervalId;
        }
    });

    socket.on('disconnect', (reason) => {
        console.log(`❌ Disconnected (${socket.id}): ${reason}`);

        // Clear the interval when user disconnects
        if (socket.userIntervalId) {
            clearInterval(socket.userIntervalId);
        }

        // Remove from socket manager
        if (socket.userId) {
            removeUserSocket(socket.userId);
        }
    });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors({
    origin: [
        'https://al786.com',
        'http://localhost:5173',
        'http://localhost:5174',
        'https://dvc8xrt6-5173.inc1.devtunnels.ms',
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
}));

app.use(cookieParser(process.env.COOKIEPARSER_SECRET));

// Set view engine to EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use((req, res, next) => {
    console.log('\n\n|||---------Path--------||| :', req.path, '\n\n');
    next();
});

// Import routes
const mobile_route = require('./routes/mobileRoute');
const admin_route = require('./routes/adminRoute');
const payment_route = require('./routes/paymentRoutes');
const pg_logs_route = require('./routes/pgLogsRoute');

// Import middlewares
const { jwt_check_middleware } = require('./middlewares/jwt_check_middleware');
app.use('/', pg_logs_route);
// Routes middleware
app.use('/', jwt_check_middleware, mobile_route, admin_route, payment_route);

connectDB();
startPayinStatusCron();
startPayoutStatusCron();
startAllArchiveCronJobs();
// cronJobGame1p(io);

server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
