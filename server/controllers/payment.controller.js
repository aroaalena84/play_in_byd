// payment controller.js

const pgLogger = require('../services/pgLogger.service');
const { authenticate, initiateTransaction, checkStatus } = require("../services/dollarbazar.service");
const { getProtonPayConfig, initiateProtonPayTransaction } = require("../services/protonpay.service");
// const { getIndiConnectConfig } = require("../services/indiConnect.service");
// Update the import at the top of payment.controller.js
const { getIndiConnectConfig, initiateIndiConnectTransaction } = require("../services/indiConnect.service");
const { getPayMinatiConfig } = require('../services/payMinati.service')
const add_funds_module = require("../model/add_funds_module");
const user_module = require("../model/user_module");
const wallet_trans_history_module = require("../model/wallet_trans_history_module");
const DollarBazarSettings = require("../model/DollarBazarSettings");

function makeOrderId(prefix = "ORD") {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}${timestamp}${random}`;
}

async function getAvailableGatewaysForAmount(amount) {
  const availableGateways = [];

  // Check Dollar Bazar
  const dollarBazarConfig = await DollarBazarSettings.findOne({ gatewayId: 'dollar_bazar' });
  if (dollarBazarConfig && dollarBazarConfig.status === true) {
    if (amount >= dollarBazarConfig.minAmount && amount <= dollarBazarConfig.maxAmount) {
      const processingFee = dollarBazarConfig.processingFee || 0;
      const finalAmount = amount + (amount * processingFee / 100);

      availableGateways.push({
        gatewayId: 'dollar_bazar',
        name: 'Dollar Bazar',
        displayName: 'Dollar Bazar',
        minAmount: dollarBazarConfig.minAmount,
        maxAmount: dollarBazarConfig.maxAmount,
        processingFee: processingFee,
        finalAmount: finalAmount,
        description: 'Fast and reliable payments'
      });
    }
  }



  // Check Proton Pay
  const protonPayConfig = await getProtonPayConfig();
  if (protonPayConfig && protonPayConfig.status === true) {
    if (amount >= protonPayConfig.minPayin && amount <= protonPayConfig.maxPayin) {
      // Proton Pay doesn't charge processing fee on merchant side
      availableGateways.push({
        gatewayId: 'proton_pay',
        name: 'Proton Pay',
        displayName: 'Proton Pay',
        minAmount: protonPayConfig.minPayin,
        maxAmount: protonPayConfig.maxPayin,
        processingFee: 0,
        finalAmount: amount,
        description: 'Secure payment gateway'
      });
    }
  }



  // Check IndiConnect
  const indiConnectConfig = await getIndiConnectConfig();
  if (indiConnectConfig && indiConnectConfig.status === true) {
    if (amount >= indiConnectConfig.minPayIn && amount <= indiConnectConfig.maxPayIn) {
      availableGateways.push({
        gatewayId: indiConnectConfig?.gatewayId || 'proton_pay',
        name: 'IndiConnect',
        displayName: 'IndiConnect',
        minAmount: indiConnectConfig.minPayIn,
        maxAmount: indiConnectConfig.maxPayIn,
        processingFee: 0,
        finalAmount: amount,
        description: 'Secure payment gateway'
      });
    }
  }



  // Check PayMinati
  const payMinatiConfig = await getPayMinatiConfig();
  if (payMinatiConfig && payMinatiConfig.status === true) {
    if (amount >= payMinatiConfig.minAmount && amount <= payMinatiConfig.maxAmount) {
      availableGateways.push({
        gatewayId: 'pay_minati',
        name: 'PayMinati',
        displayName: 'PayMinati',
        minAmount: payMinatiConfig.minAmount,
        maxAmount: payMinatiConfig.maxAmount,
        processingFee: 0, // Adjust if PayMinati has fees
        finalAmount: amount,
        description: 'Secure UPI payments via PayMinati'
      });
    }
  }




  return availableGateways;
}

async function selectGateway(amount, preferredGateway = null) {
  const availableGateways = await getAvailableGatewaysForAmount(amount);
  console.log("🚀 ~ selectGateway ~ availableGateways:", availableGateways)

  if (availableGateways.length === 0) {
    return {
      success: false,
      msg: `No payment gateway available for amount ₹${amount}`
    };
  }

  // If user specified a gateway, try to use it
  if (preferredGateway) {
    const preferred = availableGateways.find(g => g.gatewayId === preferredGateway);
    if (preferred) {
      return {
        success: true,
        gateway: preferred
      };
    } else {
      return {
        success: false,
        msg: `Selected gateway "${preferredGateway}" is not available for amount ₹${amount}`,
        availableGateways: availableGateways
      };
    }
  }

  // Auto-select logic (you can customize this)
  // Option 1: Select first available
  // Option 2: Select based on lower processing fee
  // Option 3: Round-robin or load balancing

  // For now, select the first available gateway
  return {
    success: true,
    gateway: availableGateways[0]
  };
}


async function addMoneyViaGateway(req, res) {
  try {
    console.log("🚀 Initiating payment gateway transaction via addMoneyViaGateway...");
    // console.log("Request Body:", req.body);

    const {
      amount,
      customerEmail,
      customerMobile,
      transactionRemark,
      payerVpa,
      user_id,
      gateway
    } = req.body;

    const userId = user_id || req?.user?._id;

    // ❌ ERROR: Missing user ID
    if (!userId) {
      // Log gateway selection ----------------------------------------logs ----------------------------------------------

      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "User ID is required",
          request: req.body,
          endpoint: '/api/add-money/payment-gateway',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount
        }
      });
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
      return res.status(400).json({ success: false, msg: "User ID is required" });
    }

    // ❌ ERROR: Invalid amount
    if (!amount || Number(amount) <= 0) {
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Invalid amount: " + amount,
          request: req.body,
          userId: userId,
          endpoint: '/api/add-money/payment-gateway',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount
        }
      });
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
      return res.status(400).json({ success: false, msg: "Invalid amount" });
    }

    const user = await user_module.findById(userId);

    // ❌ ERROR: User not found
    if (!user) {
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "User not found for ID: " + userId,
          request: req.body,
          userId: userId,
          endpoint: '/api/add-money/payment-gateway',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount
        }
      });
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
      return res.status(404).json({ success: false, msg: "User not found" });
    }

    console.log("User found:", user._id);
    console.log("User name found:", user.user_name);

    // Select appropriate gateway
    const gatewaySelection = await selectGateway(Number(amount), gateway);

    // ❌ ERROR: Gateway selection failed
    if (!gatewaySelection.success) {
      // Log gateway selection ----------------------------------------logs ----------------------------------------------
       await pgLogger.logAnyResponse({
        gateway: gateway || 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: gatewaySelection.msg,
          request: req.body,
          userId: user._id,
          endpoint: '/api/add-money/payment-gateway',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount,
          selectionResponse: gatewaySelection
        }
      });
      // Log gateway selection ----------------------------------------logs ----------------------------------------------

      return res.status(400).json({
        success: false,
        msg: gatewaySelection.msg,
        availableGateways: gatewaySelection.availableGateways
      });
    }

    const selectedGateway = gatewaySelection.gateway;
    console.log("Selected Gateway:", selectedGateway.gatewayId);



    const orderId = makeOrderId(selectedGateway.gatewayId === 'dollar_bazar' ? 'DBZDM_' : selectedGateway.gatewayId === 'proton_pay' ? 'PPYDM_' : selectedGateway.gatewayId === 'indi_connect' ? 'ICDM_' : 'PMDM_');
    console.log("Generated Order ID:", orderId);

    let paymentResult;
    let gatewayType;

    // Handle based on selected gateway
    if (selectedGateway.gatewayId === 'dollar_bazar') {
      // Dollar Bazar flow (keep existing)
      gatewayType = 'DOLLARBAZAR';

      const authResp = await authenticate(amount, orderId);

      // ❌ ERROR: Dollar Bazar authentication failed
      if (!authResp || !authResp.api_token || !authResp.id_token) {

        // Log gateway selection ----------------------------------------logs ----------------------------------------------
        await pgLogger.logAnyResponse({
          gateway: 'DOLLARBAZAR',
          logType: 'ERROR',
          responseData: {
            error: "Dollar Bazar authentication failed",
            request: req.body,
            userId: user._id,
            endpoint: '/api/add-money/payment-gateway',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: amount,
            orderId: orderId,
            authResponse: authResp
          }
        });

        return res.status(500).json({
          success: false,
          msg: "Dollar Bazar authentication failed",
          gateway: 'dollar_bazar'
        });
      }
      // Log gateway selection ----------------------------------------logs ----------------------------------------------

      const { api_token, id_token } = authResp;

      const txPayload = {
        amount: String(amount),
        orderId,
        customerEmail: customerEmail || user.email || 'user@example.com',
        customerMobile: customerMobile || user.mobile,
        transactionRemark: transactionRemark || "Wallet Deposit",
        payerVpa: payerVpa || ""
      };

      console.log("Initiating Dollar Bazar transaction...");
      const initResp = await initiateTransaction(api_token, id_token, txPayload);

      // ❌ ERROR: Dollar Bazar transaction initiation failed
      if (!initResp.success) {
        await pgLogger.logAnyResponse({
          gateway: 'DOLLARBAZAR',
          logType: 'ERROR',
          responseData: {
            error: initResp.msg || "Dollar Bazar payment initiation failed",
            request: req.body,
            userId: user._id,
            endpoint: '/api/add-money/payment-gateway',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: amount,
            orderId: orderId,
            transactionResponse: initResp,
            authToken: api_token ? "Present" : "Missing"
          }
        });

        return res.status(400).json({
          success: false,
          msg: initResp.msg || "Dollar Bazar payment initiation failed",
          gatewayResponse: initResp,
          gateway: 'dollar_bazar'
        });
      }

      paymentResult = {
        success: true,
        data: {
          transactionId: initResp.data?.transactionId || "",
          intentUrl: initResp.data?.intentUrl,
          orderId: orderId,
          amount: amount,
          gateway: 'DOLLARBAZAR'
        },
        rawResponse: initResp
      };

    } else if (selectedGateway.gatewayId === 'proton_pay') {
      // Proton Pay flow - Updated with proper data mapping
      gatewayType = 'PROTONPAY';

      const payload = {
        amount: Number(amount),
        orderId: orderId,
        userId: userId,
        userName: user?.user_name || '',
        customerName: user?.user_name || '',
        customerEmail: customerEmail || user.email || '',
        customerMobile: customerMobile || user.mobile || "",
        transactionRemark: transactionRemark || "Wallet Deposit",
        phoneNumber: customerMobile || user.mobile || "",
        email: customerEmail || user.email || ''
      };

      console.log("Initiating Proton Pay transaction with payload:", payload);
      const initResp = await initiateProtonPayTransaction(payload);

      // ❌ ERROR: Proton Pay transaction initiation failed
      if (!initResp.success) {
        await pgLogger.logAnyResponse({
          gateway: 'PROTONPAY',
          logType: 'ERROR',
          responseData: {
            error: initResp.msg || "Proton Pay payment initiation failed",
            request: req.body,
            userId: user._id,
            endpoint: '/api/add-money/payment-gateway',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: amount,
            orderId: orderId,
            transactionResponse: initResp,
            code: initResp.code
          }
        });

        return res.status(400).json({
          success: false,
          msg: initResp.msg || "Proton Pay payment initiation failed",
          gatewayResponse: initResp,
          gateway: 'proton_pay',
          code: initResp.code
        });
      }

      paymentResult = initResp;
      console.log("Proton Pay initiation successful:", {
        transactionId: initResp.data?.transactionId,
        intentUrl: initResp.data?.intentUrl ? "Yes" : "No",
        upiLink: initResp.data?.upiLink ? "Yes" : "No"
      });
    }
    else if (selectedGateway.gatewayId === 'indi_connect') {
      // IndiConnect flow
      gatewayType = 'INDICONNECT';

      const payload = {
        amount: Number(amount),
        orderId: orderId,
        userId: userId,
        userName: user?.user_name || '',
        customerName: user?.user_name || '',
        customerEmail: customerEmail || user.email || '',
        customerMobile: customerMobile || user.mobile || "",
        transactionRemark: transactionRemark || "Wallet Deposit",
        phone: customerMobile || user.mobile || "", // Note: 'phone' not 'phoneNumber'
        email: customerEmail || user.email || ''
      };

      console.log("🚀 Initiating IndiConnect transaction with payload:", {
        ...payload,
        amount: payload.amount,
        orderId: payload.orderId
      });

      const initResp = await initiateIndiConnectTransaction(payload);

      // ❌ ERROR: IndiConnect transaction initiation failed
      if (!initResp.success) {
        console.error("❌ IndiConnect initiation failed:", initResp);
        await pgLogger.logAnyResponse({
          gateway: 'INDICONNECT',
          logType: 'ERROR',
          responseData: {
            error: initResp.msg || "IndiConnect payment initiation failed",
            request: req.body,
            userId: user._id,
            endpoint: '/api/add-money/payment-gateway',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: amount,
            orderId: orderId,
            transactionResponse: initResp,
            code: initResp.code
          }
        });

        return res.status(400).json({
          success: false,
          msg: initResp.msg || "IndiConnect payment initiation failed",
          gatewayResponse: initResp,
          gateway: 'indi_connect',
          code: initResp.code
        });
      }

      paymentResult = initResp;
      console.log("✅ IndiConnect initiation successful:", {
        transactionId: initResp.data?.transactionId,
        intentUrl: initResp.data?.intentUrl ? "Yes" : "No",
        hasIntentLink: !!initResp.data?.intentLink
      });
    }
    else if (selectedGateway.gatewayId === 'pay_minati') {
      // PayMinati flow
      gatewayType = 'PAYMINATI';

      // Import the PayMinati service function
      const { initiatePayMinatiTransaction } = require("../services/payMinati.service");

      const payload = {
        amount: Number(amount),
        orderId: orderId,
        userId: userId,
        customerName: user?.user_name || '',
        customerEmail: customerEmail || user.email || '',
        customerMobile: customerMobile || user.mobile || "",
        transactionRemark: transactionRemark || "Wallet Deposit",
        phone: customerMobile || user.mobile || "",
        email: customerEmail || user.email || ''
      };

      console.log("🚀 Initiating PayMinati transaction with payload:", {
        ...payload,
        amount: payload.amount,
        orderId: payload.orderId
      });

      const initResp = await initiatePayMinatiTransaction(payload);

      // ❌ ERROR: PayMinati transaction initiation failed
      if (!initResp.success) {
        await pgLogger.logAnyResponse({
          gateway: 'PAYMINATI',
          logType: 'ERROR',
          responseData: {
            error: initResp.msg || "PayMinati payment initiation failed",
            request: req.body,
            userId: user._id,
            endpoint: '/api/add-money/payment-gateway',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: amount,
            orderId: orderId,
            transactionResponse: initResp,
            code: initResp.code
          }
        });

        return res.status(400).json({
          success: false,
          msg: initResp.msg || "PayMinati payment initiation failed",
          gatewayResponse: initResp,
          gateway: 'pay_minati',
          code: initResp.code
        });
      }

      paymentResult = initResp;
      console.log("✅ PayMinati initiation successful:", {
        payminati_order_id: initResp.data?.payminati_order_id,
        intentUrl: initResp.data?.intentUrl ? "Yes" : "No",
        upi_intent: initResp.data?.upi_intent ? "Yes" : "No"
      });
    }
    else {
      // ❌ ERROR: Unsupported gateway - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Unsupported payment gateway: " + selectedGateway.gatewayId,
          request: req.body,
          userId: user._id,
          endpoint: '/api/add-money/payment-gateway',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount,
          selectedGateway: selectedGateway
        }
      });

      return res.status(400).json({
        success: false,
        msg: "Unsupported payment gateway"
      });
    }



    console.log("Payment result:", paymentResult.success ? "Success" : "Failed");

    // Save pending transaction
    const transactionData = {
      userDB_id: user._id,
      amount: Number(amount),
      tx_request_number: orderId,
      txn_ref: paymentResult.data?.transactionId || paymentResult.data?.payinId || "",
      payment_method: gatewayType,
      fund_status: 0, // pending
      deposit_type: 1, // auto PG
      gateway_raw_response: paymentResult.rawResponse || paymentResult.data,
      gateway: selectedGateway.gatewayId,
      processing_fee: selectedGateway.processingFee || 0,
      final_amount: selectedGateway.finalAmount || Number(amount),
      merchant_order_id: orderId,
      payin_id: paymentResult.data?.payinId || null
    };

    console.log("Saving transaction to database...");
    const savedTransaction = await add_funds_module.create(transactionData);
    console.log("Transaction saved with ID:", savedTransaction._id);

    // Prepare response - similar to PHP response format
    const responseData = {
      success: true,
      msg: "Payment initiated successfully",
      gateway: selectedGateway.gatewayId,
      gatewayName: selectedGateway.name,
      orderId: orderId,
      paymentId: orderId, // For compatibility with mobile app
      merchantOrderId: orderId, // For Proton Pay
      intentUrl: paymentResult.data?.intentUrl,
      payment_url: paymentResult.data?.intentUrl, // For compatibility
      intent: true, // For compatibility with mobile app
      amount: Number(amount),
      processingFee: selectedGateway.processingFee || 0,
      finalAmount: selectedGateway.finalAmount || Number(amount),
      data: {
        gateway: selectedGateway.gatewayId,
        orderId: orderId,
        merchantOrderId: orderId,
        intentUrl: paymentResult.data?.intentUrl,
        transactionId: paymentResult.data?.transactionId,
        payinId: paymentResult.data?.payinId,
        payinUrl: paymentResult.data?.payinUrl,
        upiLink: paymentResult.data?.upiLink
      }
    };

    console.log("Sending response:", {
      success: true,
      gateway: selectedGateway.gatewayId,
      orderId: orderId,
      hasIntentUrl: !!paymentResult.data?.intentUrl
    });

    return res.json(responseData);

  } catch (err) {
    console.error("❌ addMoneyViaGateway error:", err);
    console.error("Error stack:", err.stack);

    // ❌ ERROR: Catch-all server error
    await pgLogger.logAnyResponse({
      gateway: 'UNKNOWN',
      logType: 'ERROR',
      responseData: {
        error: err.message,
        stack: err.stack,
        request: req.body,
        endpoint: '/api/add-money/payment-gateway',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: req.body?.amount
      }
    });

    return res.status(500).json({
      success: false,
      msg: "Server error during payment initiation",
      error: err.message
    });
  }
}

async function getAvailablePaymentGateways(req, res) {
  try {
    const { amount } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        msg: "Valid amount is required"
      });
    }

    const availableGateways = await getAvailableGatewaysForAmount(Number(amount));

    return res.json({
      success: true,
      data: availableGateways,
      count: availableGateways.length
    });
  } catch (error) {
    console.error("❌ getAvailablePaymentGateways error:", error);
    // ❌ ERROR: Get gateways failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'UNKNOWN',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        stack: error.stack,
        request: req.body,
        endpoint: '/api/get-available-payment-gateways',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: req.body?.amount
      }
    });
    return res.status(500).json({
      success: false,
      msg: "Error fetching available gateways",
      error: error.message
    });
  }
}

// Update refreshPGTransactionStatus to handle all gateways and also the logerror
const refreshPGTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.body;

    // ❌ ERROR: Missing transaction ID
    if (!transactionId) {
      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Transaction ID is required",
          request: req.body,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED"
        }
      });

      return res.status(400).json({ success: false, msg: "Transaction ID is required" });
    }

    const transaction = await add_funds_module.findById(transactionId);

    // ❌ ERROR: Transaction not found
    if (!transaction) {
      await pgLogger.logAnyResponse({
        gateway: 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Transaction not found: " + transactionId,
          request: req.body,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          transactionId: transactionId
        }
      });

      return res.status(404).json({ success: false, msg: "Transaction not found" });
    }

    // Only allow refresh for auto PG transactions
    if (transaction.deposit_type !== 1) {
      await pgLogger.logAnyResponse({
        gateway: transaction.gateway || 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Only auto PG transactions can be refreshed",
          request: req.body,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          transactionId: transactionId,
          deposit_type: transaction.deposit_type
        }
      });
      return res.status(400).json({
        success: false,
        msg: "Only auto PG transactions can be refreshed"
      });
    }

    const orderId = transaction.tx_request_number;
    if (!orderId) {
      await pgLogger.logAnyResponse({
        gateway: transaction.gateway || 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Transaction reference not found",
          request: req.body,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          transactionId: transactionId
        }
      });
      return res.status(400).json({
        success: false,
        msg: "Transaction reference not found"
      });
    }

    let statusResp;

    // Check status based on gateway
    if (transaction.payment_method === 'DOLLARBAZAR' || transaction.gateway === 'dollar_bazar') {
      const authResp = await authenticate(transaction.amount, orderId);

      // ❌ ERROR: Dollar Bazar auth failed for status check
      if (!authResp || !authResp.api_token || !authResp.id_token) {
        await pgLogger.logAnyResponse({
          gateway: 'DOLLARBAZAR',
          logType: 'ERROR',
          responseData: {
            error: "Dollar Bazar authentication failed for status check",
            request: req.body,
            userId: transaction.userDB_id,
            endpoint: '/api/refresh-pg-status',
            timestamp: new Date().toISOString(),
            status: "FAILED",
            amount: transaction.amount,
            orderId: orderId,
            authResponse: authResp
          }
        });

        return res.status(500).json({
          success: false,
          msg: "Dollar Bazar authentication failed"
        });
      }
      statusResp = await checkStatus(authResp.api_token, authResp.id_token, orderId);

    } else if (transaction.payment_method === 'PROTONPAY' || transaction.gateway === 'proton_pay') {
      const { checkProtonPayStatus } = require("../services/protonpay.service");
      statusResp = await checkProtonPayStatus(orderId, transaction.txn_ref);

    } else if (transaction.payment_method === 'INDICONNECT' || transaction.gateway === 'indi_connect') {
      const { checkIndiConnectStatus } = require("../services/indiConnect.service");
      statusResp = await checkIndiConnectStatus(orderId, transaction.txn_ref);

    } else if (transaction.payment_method === 'PAYMINATI' || transaction.gateway === 'pay_minati') {
      const { checkPayMinatiStatus } = require("../services/payMinati.service");
      statusResp = await checkPayMinatiStatus(orderId, transaction.txn_ref);

    } else {
      // ❌ ERROR: Unsupported gateway for status check - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: transaction.gateway || 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: "Unsupported payment gateway for status check: " + transaction.gateway,
          request: req.body,
          userId: transaction.userDB_id,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: transaction.amount,
          orderId: orderId
        }
      });

      return res.status(400).json({
        success: false,
        msg: "Unsupported payment gateway"
      });
    }

    if (statusResp && statusResp.success) {
      // ✅ SUCCESS STATUS CHECK - NO LOG
      let newFundStatus = transaction.fund_status;
      let updateData = {
        gateway_response: statusResp.data || statusResp,
        updated_at: new Date()
      };

      // Process status based on gateway
      if (transaction.payment_method === 'DOLLARBAZAR') {
        const dbData = statusResp.data;
        if (dbData.orderStatus === "PAID" && dbData.bankReference) {
          newFundStatus = 1;
          updateData.fund_status = 1;
          updateData.utr_no = dbData.bankReference;
        } else if (dbData.status === "FAIL" || dbData.orderStatus === "FAIL") {
          newFundStatus = 2;
          updateData.fund_status = 2;
        }
      } else if (transaction.payment_method === 'PROTONPAY') {
        const ppData = statusResp.data;
        if (ppData.status === 'success' || ppData.status === 'SUCCESS') {
          newFundStatus = 1;
          updateData.fund_status = 1;
          updateData.txn_ref = ppData.payinId;
          updateData.utr_no = ppData.paymentId;
        } else if (ppData.status === 'failed' || ppData.status === 'FAILED') {
          newFundStatus = 2;
          updateData.fund_status = 2;
        }
      }

      // If status changed to approved, credit user wallet
      if (newFundStatus === 1 && transaction.fund_status !== 1) {
        await creditUserWallet(transaction.userDB_id, transaction.amount, transaction._id);
      }

      await add_funds_module.findByIdAndUpdate(transactionId, updateData);

      return res.json({
        success: true,
        msg: "Transaction status updated successfully",
        data: {
          newStatus: newFundStatus,
          gateway: transaction.payment_method,
          orderId: orderId
        }
      });
    } else {
      // ❌ ERROR: Status check failed - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: transaction.payment_method || transaction.gateway || 'UNKNOWN',
        logType: 'ERROR',
        responseData: {
          error: statusResp?.msg || "Unable to fetch status from payment gateway",
          request: req.body,
          userId: transaction.userDB_id,
          endpoint: '/api/refresh-pg-status',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: transaction.amount,
          orderId: orderId,
          statusResponse: statusResp
        }
      });

      return res.json({
        success: false,
        msg: statusResp?.msg || "Unable to fetch status from payment gateway",
        gatewayResponse: statusResp
      });
    }

  } catch (error) {
    console.error("❌ Error refreshing PG transaction:", error);

    // ❌ ERROR: Refresh transaction failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'UNKNOWN',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        stack: error.stack,
        request: req.body,
        endpoint: '/api/refresh-pg-status',
        timestamp: new Date().toISOString(),
        status: "FAILED"
      }
    });

    return res.status(500).json({
      success: false,
      msg: "Error refreshing transaction status",
      error: error.message
    });
  }
};


// const refreshPGTransactionStatus = async (req, res) => {
//   try {
//     const { transactionId } = req.body;

//     if (!transactionId) {
//       return res.status(400).json({ success: false, msg: "Transaction ID is required" });
//     }

//     const transaction = await add_funds_module.findById(transactionId);
//     if (!transaction) {
//       return res.status(404).json({ success: false, msg: "Transaction not found" });
//     }

//     // Only allow refresh for auto PG transactions
//     if (transaction.deposit_type !== 1) {
//       return res.status(400).json({
//         success: false,
//         msg: "Only auto PG transactions can be refreshed"
//       });
//     }

//     const orderId = transaction.tx_request_number;
//     if (!orderId) {
//       return res.status(400).json({
//         success: false,
//         msg: "Transaction reference not found"
//       });
//     }

//     let statusResp;

//     // Check status based on gateway
//     console.log("🚀 ~ refreshPGTransactionStatus ~ transaction.payment_method:", transaction.payment_method)

//     if (transaction.payment_method === 'DOLLARBAZAR' || transaction.gateway === 'dollar_bazar') {
//       // Dollar Bazar status check
//       const authResp = await authenticate(transaction.amount, orderId);
//       if (!authResp || !authResp.api_token || !authResp.id_token) {
//         return res.status(500).json({
//           success: false,
//           msg: "Dollar Bazar authentication failed"
//         });
//       }
//       statusResp = await checkStatus(authResp.api_token, authResp.id_token, orderId);

//     }
//     else if (transaction.payment_method === 'PROTONPAY' || transaction.gateway === 'proton_pay') {

//       // Proton Pay status check
//       const { checkProtonPayStatus } = require("../services/protonpay.service");
//       statusResp = await checkProtonPayStatus(orderId, transaction.txn_ref);

//     }
//     else if (transaction.payment_method === 'INDICONNECT' || transaction.gateway === 'indi_connect') {
//       // IndiConnect status check
//       const { checkIndiConnectStatus } = require("../services/indiConnect.service");
//       statusResp = await checkIndiConnectStatus(orderId, transaction.txn_ref);

//       // Since PHP doesn't show status API, we'll mark as pending
//       // Actual status should come from webhook
//       newFundStatus = transaction.fund_status; // Keep existing status
//       // Add PayMinati case in refreshPGTransactionStatus function
//     }
//     else if (transaction.payment_method === 'PAYMINATI' || transaction.gateway === 'pay_minati') {
//       // PayMinati status check
//       const { checkPayMinatiStatus } = require("../services/payMinati.service");
//       statusResp = await checkPayMinatiStatus(orderId, transaction.txn_ref);

//       // Since PHP doesn't show status API, we'll mark as pending
//       // Actual status should come from webhook
//       newFundStatus = transaction.fund_status; // Keep existing status
//     }
//     else {
//       return res.status(400).json({
//         success: false,
//         msg: "Unsupported payment gateway"
//       });
//     }

//     console.log("🔍 Status check response:", statusResp);

//     if (statusResp && statusResp.success) {
//       let newFundStatus = transaction.fund_status;
//       let updateData = {
//         gateway_response: statusResp.data || statusResp,
//         updated_at: new Date()
//       };

//       // Process status based on gateway
//       if (transaction.payment_method === 'DOLLARBAZAR') {
//         const dbData = statusResp.data;
//         if (dbData.orderStatus === "PAID" && dbData.bankReference) {
//           newFundStatus = 1;
//           updateData.fund_status = 1;
//           updateData.utr_no = dbData.bankReference;
//         } else if (dbData.status === "FAIL" || dbData.orderStatus === "FAIL") {
//           newFundStatus = 2;
//           updateData.fund_status = 2;
//         }
//       } else if (transaction.payment_method === 'PROTONPAY') {
//         const ppData = statusResp.data;
//         if (ppData.status === 'success' || ppData.status === 'SUCCESS') {
//           newFundStatus = 1;
//           updateData.fund_status = 1;
//           updateData.txn_ref = ppData.payinId;
//           updateData.utr_no = ppData.paymentId;
//         } else if (ppData.status === 'failed' || ppData.status === 'FAILED') {
//           newFundStatus = 2;
//           updateData.fund_status = 2;
//         }
//       }

//       // If status changed to approved, credit user wallet
//       if (newFundStatus === 1 && transaction.fund_status !== 1) {
//         await creditUserWallet(transaction.userDB_id, transaction.amount, transaction._id);
//       }

//       await add_funds_module.findByIdAndUpdate(transactionId, updateData);

//       return res.json({
//         success: true,
//         msg: "Transaction status updated successfully",
//         data: {
//           newStatus: newFundStatus,
//           gateway: transaction.payment_method,
//           orderId: orderId
//         }
//       });
//     } else {
//       return res.json({
//         success: false,
//         msg: statusResp?.msg || "Unable to fetch status from payment gateway",
//         gatewayResponse: statusResp
//       });
//     }

//   } catch (error) {
//     console.error("❌ Error refreshing PG transaction:", error);
//     return res.status(500).json({
//       success: false,
//       msg: "Error refreshing transaction status",
//       error: error.message
//     });
//   }
// };



// Helper function to credit user wallet
async function creditUserWallet(userId, amount, transactionId) {
  try {
    const user = await user_module.findById(userId);
    if (!user) return;

    user.wallet_balance += amount;
    await user.save();

    await wallet_trans_history_module.create({
      userDB_id: userId,
      amount: amount,
      transaction_type: 1,
      transaction_note: `Deposit via PG Transaction ${transactionId}`,
      amount_status: 19,
      tx_request_number: `WTH${Date.now()}`,
      txn_ref: transactionId.toString()
    });

    console.log(`Wallet credited for user ${userId}: ₹${amount}`);
  } catch (error) {
    console.error("Error crediting user wallet:", error);
    // ❌ ERROR: Credit wallet failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'UNKNOWN',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        userId: userId,
        amount: amount,
        transactionId: transactionId,
        endpoint: 'creditUserWallet',
        timestamp: new Date().toISOString(),
        status: "FAILED"
      }
    });
  }
}

module.exports = {
  addMoneyViaGateway,
  getAvailablePaymentGateways,
  refreshPGTransactionStatus
};