// server/controller/webhook.controller.js

const admin_module = require("../model/admin_module");
const add_funds_module = require("../model/add_funds_module");
const user_module = require("../model/user_module");
const wallet_trans_history_module = require("../model/wallet_trans_history_module");
const withdraw_fund_request_module = require("../model/withdraw_fund_request_module")

const pgLogger = require('../services/pgLogger.service');




async function dollarbazarWebhook(req, res) {
  try {
    const payload = req.body || {};
    console.log("💠 DollarBazar Webhook Received:", payload);

    const {
      amount,
      transaction_status,
      transactionId,
      bankReference,
      orderId,
      merchant_reference
    } = payload;

    // Log webhook received
 await pgLogger.logAnyResponse({
  gateway: 'DOLLARBAZAR',
  logType: 'WEBHOOK_RECEIVED',
  responseData: {
    ...payload,
    endpoint: '/api/webhook/dollarbazar',
    event: 'WEBHOOK_RECEIVED'
  }
});




    const merchantOrderId = orderId;

    if (!merchantOrderId) {
      console.log("❌ Webhook missing orderId");
      return res.status(400).send("orderId missing");
    }

    const deposit = await add_funds_module.findOne({
      tx_request_number: merchantOrderId
    });

    if (!deposit) {
      console.log("⚠ No deposit entry found:", merchantOrderId);
      // return res.status(200).send("no-entry");
      return res.status(200).json({ success: false, msg: "no-entry" });
    }

    if (deposit.fund_status === 1) {
      console.log("⚠ Already processed:", merchantOrderId);
      return res.status(200).json({ success: false, msg: "already-processed" });
    }

    if (String(transaction_status).toUpperCase() === "SUCCESS") {
      const user = await user_module.findById(deposit.userDB_id);

      user.wallet_balance =
        Number(user.wallet_balance || 0) + Number(deposit.amount);
      await user.save();

      deposit.fund_status = 1;
      deposit.txn_ref = transactionId;
      deposit.bankReference = bankReference;
      await deposit.save();

      const adminData = await admin_module.findOne({ admin_type: 0 });
      if (!adminData) {
        console.log("❌ Admin data not found for wallet update");
        return res.status(500).json({ success: false, msg: "Admin data not found" });
      }

      adminData.wallet_amount =
        Number(adminData?.wallet_amount || 0) - Number(deposit?.amount);
      await adminData.save();



      await wallet_trans_history_module.create({
        userDB_id: user._id,
        amount: Number(amount || deposit.amount),
        before_wallet: Number(user.wallet_balance || 0),
        transaction_type: 1, // 1 on deposit/add fund    2 on withdraw fund
        transaction_note: "UPI Auto Deposit - DollarBazar",
        amount_status: 19,
        txn_ref: transactionId,
        tx_request_number: merchantOrderId,
        admin_name: adminData?.username,
        admin_type: adminData?.admin_type
      });

      console.log("✅ Payment success updated:", merchantOrderId);
    } else if (String(transaction_status).toUpperCase() === "FAIL") {
      deposit.fund_status = 2;
      deposit.txn_ref = transactionId;
      await deposit.save();
    }

    // Update log with processing result
    if (deposit) {
      await pgLogger.logAnyResponse({
  gateway: 'DOLLARBAZAR',
  logType: 'WEBHOOK_PROCESSED',
  responseData: {
    orderId: payload.orderId,
    transactionId: payload.transactionId,
    userId: deposit?.userDB_id,
    amount: deposit?.amount,
    finalFundStatus: deposit?.fund_status,
    originalWebhook: payload,
    endpoint: '/api/webhook/dollarbazar'
  }
});

    }

    return res.status(200).json({ success: true, msg: "OK" });
  } catch (err) {
    console.error("❌ Webhook Error:", err);
    // Log webhook error
    await pgLogger.logAnyResponse({
  gateway: 'DOLLARBAZAR',
  logType: 'WEBHOOK_ERROR',
  responseData: {
    orderId: req.body?.orderId,
    error: err?.message,
    stack: err?.stack,
    requestBody: req.body,
    endpoint: '/api/webhook/dollarbazar'
  }
});


    return res.status(500).send("ERR");
  }
}

async function dollarbazarPayoutWebhook(req, res) {
  try {
    const body = req.body || {};
    console.log("💠 DollarBazar Webhook Payload:", body);

    let payout = body.successPayout || body.failPayout;
    if (!payout) {
      console.log("⚠ Invalid webhook payload");
      return res.status(400).send("Invalid payload");
    }

    const orderId = payout.orderId;
    const status = payout.status;
    const txnId = payout.txnId;
    const bankRefId = payout.bankRefId || null;

    if (!orderId) return res.status(400).send("orderId missing");

    const withdraw = await withdraw_fund_request_module.findOne({
      tx_request_number: orderId
    });

    if (!withdraw) {
      console.log("⚠ Withdraw request not found:", orderId);
      return res.status(200).send("Withdraw request not found");
    }

    if (withdraw.fund_status === 1) {
      console.log("⚠ Already processed:", orderId);
      return res.status(200).send("already processed");
    }

    // SUCCESS
    if (body.success === true && body.successPayout) {
      const user = await user_module.findById(withdraw.userDB_id);

      const before_wallet = user.wallet_balance;

      user.wallet_balance = Number(user.wallet_balance) - Number(withdraw.amount);
      await user.save();

      withdraw.fund_status = 1;
      withdraw.gateway_txn_id = txnId;
      withdraw.bankReference = bankRefId;
      withdraw.remark = "Payout Success";
      withdraw.payment_method = 7;
      await withdraw.save();

      await wallet_trans_history_module.create({
        userDB_id: user._id,
        amount: Number(withdraw.amount),
        before_wallet,
        transaction_type: 2,
        transaction_note: "Payout Success via DollarBazar",
        tx_request_number: orderId,
        txn_id: txnId,
        txn_ref: bankRefId,
        status: "SUCCESS",
        payby: "Admin"
      });

      console.log("✅ SUCCESS updated:", orderId);
    }

    // FAILED
    else if (body.success === true && body.failPayout) {
      withdraw.fund_status = 2;
      withdraw.gateway_txn_id = txnId;
      withdraw.remark = "Payout Failed";
      await withdraw.save();

      console.log("❌ FAILED updated:", orderId);
    }

    return res.status(200).send("OK");
  } catch (e) {
    console.error("❌ Webhook Error:", e);
    res.status(500).send("ERR");
  }
}







async function protonpayWebhook(req, res) {
  try {
    const payload = req.body;

    console.log("ProtonPay Webhook Received:", payload);

    // Verify webhook signature (add if ProtonPay provides)
    // const signature = req.headers['x-signature'];
    // if (!verifySignature(payload, signature)) {
    //   return res.status(401).json({ success: false, msg: "Invalid signature" });
    // }

    const status = payload.status;
    const orderId = payload.merchantOrderId;
    const payinId = payload.payinId;

    if (!orderId) {
      return res.status(400).json({ success: false, msg: "Invalid payload: missing orderId" });
    }

    // Find transaction
    const transaction = await add_funds_module.findOne({
      tx_request_number: orderId,
      payment_method: 'PROTONPAY'
    });
    console.log("🚀 ~ protonpayWebhook ~ transaction:", transaction)

    if (!transaction) {
      console.error(`Transaction not found for orderId: ${orderId}`);
      return res.status(404).json({ success: false, msg: "Transaction not found" });
    }

    let newFundStatus = transaction.fund_status;
    let updateData = {
      gateway_raw_response: payload,
      updated_at: new Date()
    };

    // Map ProtonPay status
    if (status === 'success' || status === 'SUCCESS') {
      newFundStatus = 1; // Approved
      updateData.fund_status = 1;
      updateData.txn_ref = payinId;
    } else if (status === 'failed' || status === 'FAILED' || status === 'rejected') {
      newFundStatus = 2; // Failed
      updateData.fund_status = 2;
    }
    // If pending, keep as pending (0)

    // Update transaction
    await add_funds_module.findByIdAndUpdate(transaction._id, updateData);

    // Credit wallet if status changed to approved
    if (newFundStatus === 1 && transaction.fund_status !== 1) {
      const user = await user_module.findById(transaction.userDB_id);
      if (user) {
        const before_wallet = user?.wallet_balance;
        user.wallet_balance += transaction.amount;
        await user.save();

        await wallet_trans_history_module.create({
          userDB_id: user._id,
          amount: transaction.amount,
          before_wallet: before_wallet,
          transaction_type: 1,
          transaction_note: `Deposit via ProtonPay ${orderId}`,
          amount_status: 19,
          tx_request_number: `WTH${Date.now()}`,
          txn_ref: payinId
        });

        console.log(`Wallet credited via ProtonPay webhook for order ${orderId}`);
      }
    }

    return res.json({ success: true, msg: "Webhook processed" });

  } catch (error) {
    console.error("ProtonPay Webhook Error:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to process webhook",
      error: error.message
    });
  }
}

async function protonPayPayoutWebhook(req, res) {
  try {
    const payload = req.body;
    console.log("ProtonPay Payout Webhook:", payload);

    const { status, merchantOrderId, payoutId } = payload;

    if (!merchantOrderId) {
      return res.status(400).json({ success: false, msg: "Invalid payload" });
    }

    // Find withdraw request
    const withdrawRequest = await withdraw_fund_request_module.findOne({
      tx_request_number: merchantOrderId,
      payment_method: 8 // ProtonPay
    });

    if (!withdrawRequest) {
      console.error(`Withdraw request not found: ${merchantOrderId}`);
      return res.json({ success: true, msg: "Request not found" });
    }

    // Update based on webhook status
    if (status === 'success') {
      // Success - update if needed
      withdrawRequest.remark = "Payout completed successfully via webhook";
      withdrawRequest.utr = payload.paymentId || payoutId;
      await withdrawRequest.save();

      await wallet_trans_history_module.create({
        userDB_id: user._id,
        amount: record.amount,
        transaction_type: 2,
        transaction_note: `Withdraw via ${payment_method === 7 ? 'DollarBazar' : 'ProtonPay'} Payout`,
        utr: utr,
        status: "SUCCESS"
      });


    } else if (status === 'failed') {
      // Failed - refund user
      withdrawRequest.fund_status = 2;
      withdrawRequest.remark = "Payout failed via webhook";
      await withdrawRequest.save();

      // Refund user wallet
      const user = await user_module.findById(withdrawRequest.userDB_id);
      if (user) {
        user.wallet_balance += withdrawRequest.amount;
        await user.save();
      }
    }

    return res.json({ success: true, msg: "Webhook processed" });

  } catch (error) {
    console.error("ProtonPay Payout Webhook Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};





// Add this function to your webhook controller
async function indiconnectWebhook(req, res) {
  try {
    const payload = req.body;
    console.log("📩 IndiConnect Webhook Received:", payload);

    // Extract data from payload
    const status = payload.collectTransactionStatus;
    const transactionId = payload.transactionId;
    const orderId = payload.orderId;
    const upiTransactionId = payload.upiTransactionId;
    const amount = payload.amount;

    // Validate required fields
    if (!transactionId) {
      console.error("Missing transactionId in webhook");
      return res.status(400).json({
        success: false,
        message: 'transactionId is required'
      });
    }

    if (!status) {
      console.error("Missing status in webhook");
      return res.status(400).json({
        success: false,
        message: 'collectTransactionStatus is required'
      });
    }

    // Find transaction by transactionId (txn_ref)
    let deposit = await add_funds_module.findOne({
      txn_ref: transactionId,
      payment_method: 'INDICONNECT'
    });

    // If not found by txn_ref, try by orderId
    if (!deposit && orderId) {
      deposit = await add_funds_module.findOne({
        tx_request_number: orderId,
        payment_method: 'INDICONNECT'
      });
    }

    if (!deposit) {
      console.error("Transaction not found:", {
        transactionId: transactionId,
        orderId: orderId
      });
      return res.status(200).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    console.log("Found transaction:", {
      transactionId: deposit._id,
      orderId: deposit.tx_request_number,
      currentStatus: deposit.fund_status,
      amount: deposit.amount
    });

    // Check if already processed
    if (deposit.fund_status === 1) {
      console.log("⚠ Already processed:", orderId || transactionId);
      return res.status(200).json({ success: true, msg: "already-processed" });
    }

    let updateData = {
      gateway_raw_response: payload,
      updated_at: new Date()
    };

    // Process based on status
    if (status === 'SUCCESS') {
      // Update transaction status
      updateData.fund_status = 1; // Success
      updateData.txn_date = new Date();

      if (upiTransactionId) {
        updateData.utr_no = upiTransactionId;
      }

      await add_funds_module.findByIdAndUpdate(deposit._id, updateData);

      // Get user and admin data
      const user = await user_module.findById(deposit.userDB_id);
      const adminData = await admin_module.findOne({ admin_type: 0 });

      if (!user) {
        console.error("User not found:", deposit.userDB_id);
        return res.status(500).json({ success: false, msg: "User not found" });
      }

      // Update user wallet
      const before_wallet = user.wallet_balance || 0;
      user.wallet_balance = Number(before_wallet) + Number(deposit.final_amount || deposit.amount);
      await user.save();

      // Update admin wallet if admin data exists
      if (adminData) {
        adminData.wallet_amount = Number(adminData?.wallet_amount || 0) - Number(deposit?.amount);
        await adminData.save();
      }

      // Create wallet transaction history
      await wallet_trans_history_module.create({
        userDB_id: user._id,
        amount: Number(deposit.final_amount || deposit.amount),
        before_wallet: Number(before_wallet),
        transaction_type: 1, // Deposit
        transaction_note: "UPI Auto Deposit - IndiConnect",
        amount_status: 19, // Success code
        txn_ref: transactionId,
        tx_request_number: deposit.tx_request_number || orderId,
        admin_name: adminData?.username,
        admin_type: adminData?.admin_type
      });

      console.log("✅ IndiConnect payment success updated:", {
        orderId: orderId || deposit.tx_request_number,
        transactionId: transactionId,
        userId: user._id,
        amount: deposit.amount
      });

    } else if (status === 'FAILED' || status === 'FAIL') {
      // Mark as failed
      updateData.fund_status = 2; // Failed
      await add_funds_module.findByIdAndUpdate(deposit._id, updateData);
      console.log("❌ IndiConnect payment failed:", orderId || transactionId);
    } else {
      console.log("ℹ️ IndiConnect payment status unchanged:", status);
      // For pending or other statuses, just update the response
      await add_funds_module.findByIdAndUpdate(deposit._id, updateData);
    }

    // Always return success to IndiConnect (to avoid webhook retries)
    return res.status(200).json({ success: true, msg: "Webhook processed successfully" });

  } catch (err) {
    console.error("❌ IndiConnect Webhook Error:", err);
    return res.status(500).json({
      success: false,
      msg: "Internal server error",
      error: err.message
    });
  }
}

// Also add a payout webhook handler for IndiConnect if they support it
// async function indiconnectPayoutWebhook(req, res) {
//   try {
//     const payload = req.body;
//     console.log("📩 IndiConnect Payout Webhook Received:", payload);

//     // This is a placeholder since PHP code doesn't show payout webhook
//     // You'll need to implement based on IndiConnect's payout webhook format
//     const status = payload.status;
//     const orderId = payload.orderId;
//     const transactionId = payload.transactionId;

//     if (!orderId) {
//       return res.status(400).json({ success: false, msg: "Invalid payload" });
//     }

//     // Find withdraw request
//     const withdraw = await withdraw_fund_request_module.findOne({
//       tx_request_number: orderId,
//       payment_method: 9 // Assuming 9 is for IndiConnect
//     });

//     if (!withdraw) {
//       console.log("⚠ Withdraw request not found:", orderId);
//       return res.status(200).json({ success: false, msg: "Withdraw request not found" });
//     }

//     if (withdraw.fund_status === 1) {
//       console.log("⚠ Already processed:", orderId);
//       return res.status(200).json({ success: true, msg: "already processed" });
//     }

//     if (status === 'SUCCESS') {
//       const user = await user_module.findById(withdraw.userDB_id);
//       const before_wallet = user.wallet_balance;

//       // Update withdraw status
//       withdraw.fund_status = 1;
//       withdraw.gateway_txn_id = transactionId;
//       withdraw.remark = "Payout Success via IndiConnect";
//       withdraw.payment_method = 9; // IndiConnect payment method code
//       await withdraw.save();

//       // Create wallet transaction history
//       await wallet_trans_history_module.create({
//         userDB_id: user._id,
//         amount: Number(withdraw.amount),
//         before_wallet,
//         transaction_type: 2, // Withdrawal
//         transaction_note: "Payout Success via IndiConnect",
//         tx_request_number: orderId,
//         txn_ref: transactionId,
//         status: "SUCCESS",
//         payby: "Admin"
//       });

//       console.log("✅ IndiConnect payout success:", orderId);
//     } else if (status === 'FAILED') {
//       withdraw.fund_status = 2;
//       withdraw.gateway_txn_id = transactionId;
//       withdraw.remark = "Payout Failed via IndiConnect";
//       await withdraw.save();

//       console.log("❌ IndiConnect payout failed:", orderId);
//     }

//     return res.status(200).json({ success: true, msg: "OK" });

//   } catch (err) {
//     console.error("❌ IndiConnect Payout Webhook Error:", err);
//     return res.status(500).json({
//       success: false,
//       msg: "Internal server error",
//       error: err.message
//     });
//   }
// }












module.exports = {
  dollarbazarWebhook,
  dollarbazarPayoutWebhook,
  protonpayWebhook,
  protonPayPayoutWebhook,
  indiconnectWebhook
};