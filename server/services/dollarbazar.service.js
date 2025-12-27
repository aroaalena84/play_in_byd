// services/dollarbazar.service.js


// services/dollarbazar.service.js
const axios = require("axios");
const crypto = require("crypto");
const dollarBazarPgModule = require('../model/DollarBazarSettings');
const pgLogger = require('./pgLogger.service'); // Add this import

const BASE = process.env.DBZ_BASE_URL || "https://collect.dollarbazar.co/collect-service";

async function dollarBazarPgDetails() {
  const data = await dollarBazarPgModule.findOne({ gatewayId: "dollar_bazar" }).lean();
  return data;
}

async function makeHash(amount, orderId) {
  const dbz_pg_details = await dollarBazarPgDetails();
  console.log("🚀 ~ makeHash ~ dbz_pg_details:", dbz_pg_details);

  // ❌ ERROR: DollarBazar configuration not found
  if (!dbz_pg_details) {
    console.warn("DollarBazar details missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");
    
    // Log configuration missing error
    await pgLogger.logAnyResponse({
      gateway: 'DOLLARBAZAR',
      logType: 'ERROR',
      responseData: {
        error: "DollarBazar configuration not found in database",
        endpoint: 'makeHash',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: amount,
        orderId: orderId
      }
    });
    
    return null;
  }

  // ❌ ERROR: Required credentials missing
  if (!dbz_pg_details?.payinApiKey || !dbz_pg_details?.payinClientId || !dbz_pg_details?.payinSalt) {
    console.warn("DollarBazar env vars missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");
    
    const missingFields = [];
    if (!dbz_pg_details?.payinApiKey) missingFields.push('payinApiKey');
    if (!dbz_pg_details?.payinClientId) missingFields.push('payinClientId');
    if (!dbz_pg_details?.payinSalt) missingFields.push('payinSalt');
    
    // Log credentials missing error
    await pgLogger.logAnyResponse({
      gateway: 'DOLLARBAZAR',
      logType: 'ERROR',
      responseData: {
        error: `DollarBazar credentials missing: ${missingFields.join(', ')}`,
        endpoint: 'makeHash',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: amount,
        orderId: orderId,
        missingFields: missingFields
      }
    });
    
    return null;
  }

  const raw = `apiKey=${dbz_pg_details?.payinApiKey}~clientId=${dbz_pg_details?.payinClientId}~amount=${amount}~orderId=${orderId}${dbz_pg_details?.payinSalt}`;
  console.log("🚀 ~ makeHash ~ raw:", raw);
  return crypto.createHash("sha256").update(raw).digest("hex").toUpperCase();
}

async function authenticate(amount, orderId) {
  try {
    const hash = await makeHash(amount, orderId);
    
    // ❌ ERROR: Hash generation failed
    if (!hash) {
       await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: "Hash generation failed for authentication",
          endpoint: 'authenticate',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount,
          orderId: orderId,
          hashGenerated: false
        }
      });
      
      return null;
    }
    
    const dbz_pg_details_1 = await dollarBazarPgDetails();
    const body = {
      amount,
      apiKey: dbz_pg_details_1?.payinApiKey,
      clientId: dbz_pg_details_1?.payinClientId,
      orderId,
      hash
    };
    console.log("🚀 ~ authenticate ~ body:", body);

    const url = `${BASE}/api/authenticateByHash`;
    console.log("🔐 Authenticating with DollarBazar:", url);
    
    const r = await axios.post(url, body, { 
      headers: { "Content-Type": "application/json" }, 
      timeout: 15000 
    });
    
    console.log("✅ DollarBazar authenticate response status:", r.status);
    console.log("✅ DollarBazar authenticate response data:", r.data);
    
    // Check if response has required tokens
    if (!r.data || (!r.data.api_token && !r.data.id_token)) {
      // ❌ ERROR: Authentication response missing tokens - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: "DollarBazar authentication response missing required tokens",
          endpoint: 'authenticate',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: amount,
          orderId: orderId,
          requestData: { amount, orderId },
          responseData: r.data,
          hasApiToken: !!r.data?.api_token,
          hasIdToken: !!r.data?.id_token
        }
      });
      
      return null;
    }
    
    return r.data;
    
  } catch (error) {
    console.error("❌ DollarBazar authenticate error:", error.message);
    
    // ❌ ERROR: Authentication API call failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'DOLLARBAZAR',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        endpoint: 'authenticate',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: amount,
        orderId: orderId,
        url: `${BASE}/api/authenticateByHash`,
        requestData: { amount, orderId },
        responseData: error.response?.data || error.message,
        statusCode: error.response?.status
      }
    });
    
    return null;
  }
}

async function initiateTransaction(api_token, id_token, payload) {
  try {
    // ❌ ERROR: Missing authentication tokens
    if (!api_token || !id_token) {
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: "Missing authentication tokens for transaction initiation",
          endpoint: 'initiateTransaction',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: payload?.amount,
          orderId: payload?.orderId,
          hasApiToken: !!api_token,
          hasIdToken: !!id_token
        }
      });
      
      return {
        success: false,
        msg: "Authentication tokens missing",
        data: null
      };
    }
    
    // ❌ ERROR: Missing required payload fields
    const requiredFields = ['amount', 'orderId', 'customerEmail', 'customerMobile'];
    const missingFields = requiredFields.filter(field => !payload[field]);
    
    if (missingFields.length > 0) {
       await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: `Missing required fields: ${missingFields.join(', ')}`,
          endpoint: 'initiateTransaction',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          payload: payload,
          missingFields: missingFields
        }
      });
      
      return {
        success: false,
        msg: `Missing required fields: ${missingFields.join(', ')}`,
        data: null
      };
    }
    
    const url = `${BASE}/api/upi/initiate/transaction`;
    const headers = {
      "Content-Type": "application/json",
      "api-authorization": `Bearer ${api_token}`,
      "Authorization": `Bearer ${id_token}`
    };
    
    console.log("💸 Initiating DollarBazar transaction:", {
      url,
      amount: payload.amount,
      orderId: payload.orderId
    });
    
    const r = await axios.post(url, payload, { headers, timeout: 15000 });
    
    console.log("✅ DollarBazar initiateTransaction response status:", r.status);
    console.log("✅ DollarBazar initiateTransaction response data:", r.data);
    
    // Check if transaction was successful
    if (!r.data || !r.data.success) {
      // ❌ ERROR: Transaction initiation failed - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: r.data?.msg || "DollarBazar transaction initiation failed",
          endpoint: 'initiateTransaction',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          amount: payload.amount,
          orderId: payload.orderId,
          requestData: payload,
          responseData: r.data,
          success: r.data?.success || false
        }
      });
    }
    
    return r.data;
    
  } catch (error) {
    console.error("❌ DollarBazar initiateTransaction error:", error.message);
    
    // ❌ ERROR: Transaction API call failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'DOLLARBAZAR',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        endpoint: 'initiateTransaction',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        amount: payload?.amount,
        orderId: payload?.orderId,
        requestData: payload,
        responseData: error.response?.data || error.message,
        statusCode: error.response?.status
      }
    });
    
    
    // Return a structured error response
    return {
      success: false,
      msg: error.response?.data?.msg || error.message || "DollarBazar transaction initiation failed",
      data: error.response?.data || null
    };
  }
}

async function checkStatus(api_token, id_token, orderId) {
  try {
    // ❌ ERROR: Missing authentication tokens
    if (!api_token || !id_token) {
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: "Missing authentication tokens for status check",
          endpoint: 'checkStatus',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          orderId: orderId,
          hasApiToken: !!api_token,
          hasIdToken: !!id_token
        }
      });
      
      return {
        success: false,
        msg: "Authentication tokens missing",
        data: null
      };
    }
    
    // ❌ ERROR: Missing order ID
    if (!orderId) {
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: "Missing orderId for status check",
          endpoint: 'checkStatus',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          hasApiToken: !!api_token,
          hasIdToken: !!id_token
        }
      });
      
      return {
        success: false,
        msg: "Order ID is required",
        data: null
      };
    }
    
    const url = `${BASE}/api/upi/check/status/${orderId}`;
    const headers = {
      "api-authorization": `Bearer ${api_token}`,
      "Authorization": `Bearer ${id_token}`
    };
    
    console.log("🔍 Checking DollarBazar status for order:", orderId);
    
    const r = await axios.get(url, { headers, timeout: 15000 });
    
    console.log("✅ DollarBazar checkStatus response status:", r.status);
    console.log("✅ DollarBazar checkStatus response data:", r.data);
    
    // Check if status check was successful
    if (!r.data || r.data.error) {
      // ❌ ERROR: Status check failed - UPDATED LOGGER
      await pgLogger.logAnyResponse({
        gateway: 'DOLLARBAZAR',
        logType: 'ERROR',
        responseData: {
          error: r.data?.error || "DollarBazar status check failed",
          endpoint: 'checkStatus',
          timestamp: new Date().toISOString(),
          status: "FAILED",
          orderId: orderId,
          responseData: r.data,
          hasError: !!r.data?.error
        }
      });
    }
    
    return r.data;
    
  } catch (error) {
    console.error("❌ DollarBazar checkStatus error:", error.message);
    
    // ❌ ERROR: Status API call failed - UPDATED LOGGER
    await pgLogger.logAnyResponse({
      gateway: 'DOLLARBAZAR',
      logType: 'ERROR',
      responseData: {
        error: error.message,
        endpoint: 'checkStatus',
        timestamp: new Date().toISOString(),
        status: "FAILED",
        orderId: orderId,
        url: `${BASE}/api/upi/check/status/${orderId}`,
        responseData: error.response?.data || error.message,
        statusCode: error.response?.status
      }
    });
    
    // Return a structured error response
    return {
      success: false,
      msg: error.response?.data?.msg || error.message || "DollarBazar status check failed",
      data: error.response?.data || null
    };
  }
}

module.exports = {
  authenticate,
  initiateTransaction,
  checkStatus
};

















// const axios = require("axios");
// const crypto = require("crypto");
// const dollarBazarPgModule = require('../model/DollarBazarSettings')

// const BASE = process.env.DBZ_BASE_URL || "https://collect.dollarbazar.co/collect-service";

// async function dollarBazarPgDetails() {
//   const data = await dollarBazarPgModule.findOne({ gatewayId: "dollar_bazar" }).lean();
//   return data;
// }


// async function makeHash(amount, orderId) {

//   const dbz_pg_details = await dollarBazarPgDetails();
//   console.log("🚀 ~ makeHash ~ dbz_pg_details:", dbz_pg_details)

//   if (!dbz_pg_details) {
//     console.warn("DollarBazar details missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");
//     console.log("dollar bazar pg details not found")
//     return null
//   }


//   if (!dbz_pg_details?.payinApiKey || !dbz_pg_details?.payinClientId || !dbz_pg_details?.payinSalt) {

//     console.warn("DollarBazar env vars missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");

//   }



//   const raw = `apiKey=${dbz_pg_details?.payinApiKey}~clientId=${dbz_pg_details?.payinClientId}~amount=${amount}~orderId=${orderId}${dbz_pg_details?.payinSalt}`;
//   console.log("🚀 ~ makeHash ~ raw:", raw)
//   return crypto.createHash("sha256").update(raw).digest("hex").toUpperCase();
// }


// async function authenticate(amount, orderId) {
//   const hash = await makeHash(amount, orderId);
//   const dbz_pg_details_1 = await dollarBazarPgDetails();
//   const body = {
//     amount,
//     apiKey: dbz_pg_details_1?.payinApiKey,
//     clientId: dbz_pg_details_1?.payinClientId,
//     orderId,
//     hash
//   };
//   console.log("🚀 ~ authenticate ~ body:", body)

//   const url = `${BASE}/api/authenticateByHash`;
//   const r = await axios.post(url, body, { headers: { "Content-Type": "application/json" }, timeout: 15000 });
//   console.log("🚀 ~ authenticate ~ r:", r)
//   // r.data expected to contain api_token and id_token
//   console.log("🚀 ~ authenticate ~ r.data:", r.data)
//   return r.data;
// }


// async function initiateTransaction(api_token, id_token, payload) {
//   // payload must include: amount, orderId, customerEmail, customerMobile, transactionRemark, payerVpa
//   const url = `${BASE}/api/upi/initiate/transaction`;
//   const headers = {
//     "Content-Type": "application/json",
//     "api-authorization": `Bearer ${api_token}`,
//     "Authorization": `Bearer ${id_token}`
//   };
//   const r = await axios.post(url, payload, { headers, timeout: 15000 });
//   console.log("🚀 ~ initiateTransaction ~ r:", r)
//   return r.data;
// }

// async function checkStatus(api_token, id_token, orderId) {
//   const url = `${BASE}/api/upi/check/status/${orderId}`;
//   const headers = {
//     "api-authorization": `Bearer ${api_token}`,
//     "Authorization": `Bearer ${id_token}`
//   };
//   const r = await axios.get(url, { headers, timeout: 15000 });
//   return r.data;
// }



// module.exports = {
//   authenticate,        // Required - gets tokens
//   initiateTransaction, // Required - initiates PayIn
//   checkStatus          // Required - checks transaction status
// };