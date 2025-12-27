// dollarbazar.payout.service.js

const axios = require("axios");
const crypto = require("crypto");

const dollarBazarPgModule = require('../model/DollarBazarSettings')

const DBZ_BASE = "https://api.dollarbazar.co/finance-service";

const USERNAME = process.env.DBZ_USERNAME;


async function dollarBazarPgDetails() {
  const data = await dollarBazarPgModule.findOne({ gatewayId: "dollar_bazar" }).lean();
  return data;
}




//----------------------------------------
// 1. AUTHENTICATION
//----------------------------------------
async function getAuthTokens(amount, orderId) {


    const dbz_pg_details = await dollarBazarPgDetails();

    console.log("🚀 ~ makeHash ~ dbz_pg_details:", dbz_pg_details)

    if (!dbz_pg_details) {
        console.warn("DollarBazar details missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");
        console.log("dollar bazar pg details not found")
        return null
    }

    if (!dbz_pg_details?.payoutApiKey || !dbz_pg_details?.payoutClientId || !dbz_pg_details?.payoutSalt) {

    console.warn("DollarBazar env vars missing: DBZ_API_KEY, DBZ_CLIENT_ID, DBZ_SALT");

  }


    const str =
        `apiKey=${dbz_pg_details?.payoutApiKey}~clientId=${dbz_pg_details?.payoutClientId}~amount=${amount}~orderId=${orderId}${dbz_pg_details?.payoutSalt}`
    console.log("🚀 ~ getAuthTokens ~ str:", str)

    const hash = crypto.createHash("sha256").update(str).digest("hex").toUpperCase();
    console.log("🚀 ~ getAuthTokens ~ hash:", hash)

    const body = {
        amount,
        apiKey: dbz_pg_details?.payoutApiKey,
        clientId: dbz_pg_details?.payoutClientId,
        orderId,
        hash,
    };
    console.log("🚀 ~ getAuthTokens ~ auth hash log :", `${DBZ_BASE}/api/authenticateByHash`)

    const res = await axios.post(`${DBZ_BASE}/api/authenticateByHash`, body);
    console.log("🚀 ~ getAuthTokens ~ res--data:", res.data)
    if (!res?.data || !res?.data || !res?.data?.api_token) {
        throw new Error("DollarBazar Authentication failed");
    }

    return {
        api_token: res?.data.api_token,
        // api_token: 'BSX4MzMZKnb4g0JFYGEzk-pvPx4a7ZtQfduKmkfHhTsJJNsfLaNHlPufPSfA',
        id_token: res?.data.id_token,
    };
}

//----------------------------------------
// 2. DO PAYOUT
//----------------------------------------
async function doPayout(amount, bank, orderId, userData) {
    console.log("🚀 ~ doPayout ~ userData:", userData)
    console.log("🚀 ~ amount ~ amount:", amount)
    console.log("🚀 ~ orderId ~ orderId:", orderId)
    const dbz_pg_details = await dollarBazarPgDetails();

    const auth = await getAuthTokens(amount, orderId);

    const payoutBody = {
        amount: String(amount),
        orderId: String(orderId),
        api_token: auth.api_token,
        id_token: auth.id_token,
        userName: userData?.user_name,               // required
        client_id: dbz_pg_details?.payoutClientId,  // required
        hash: "NA",                       // according to docs or your PG provider
        accountNumber: bank.ac_number,
        ifscCode: bank.ifsc_code,
        bankName: bank.bank_name,
        beneficiaryName: bank.ac_holder_name,
        mobileNumber: bank.mobile_number || userData?.mobile,
        remittanceAmount: String(amount),
        type: "IMPS",
        route: "IMPS"
    };
    console.log("🚀 ~ doPayout ~ payoutBody:", payoutBody)
    console.log("~~~~~~~~~~~test 11111~~~~~~~~~~~~~~~ ",)

    const res = await axios.post(
        `${DBZ_BASE}/api/user/combined-init-complete-payout`,
        payoutBody,
        {
            headers: {
                "Content-Type": "application/json",
                "api-Authorization": `Bearer ${auth.api_token}`,   // FIXED !!!
                "Authorization": `Bearer ${auth.id_token}`
            }
        }
    );



    console.log("~~~~~~~~~~~test 22222~~~~~~~~~~~~~~~ ",)
    console.log("🚀 ~~~~~~~~~~~~~~~~~~~~~~~~~~ doPayout ~ res:", res)

    const data = res.data;

    if (!data.success) {
        return {
            status: "FAILED",
            message: data.msg || "Payout failed"
        };
    }

    return {
        status: "SUCCESS",
        utr: data?.data?.bankRefId || "",
        tnxId: data?.data?.tnxId || "",
        message: data.msg || "Payout successful"
    };
}


//----------------------------------------
// 3. CHECK STATUS
//---------------------------------------
async function checkPayoutStatus(api_token, id_token, orderId) {
    const res = await axios.get(
        `${DBZ_BASE}/api/user/get-payment-details/${orderId}`,
        {
            headers: {
                apiauthorization: `Bearer ${api_token}`,
                Authorization: `Bearer ${id_token}`,
            }
        }
    );

    return res.data;
}





module.exports = {
    doPayout,
    getAuthTokens,
    checkPayoutStatus
};