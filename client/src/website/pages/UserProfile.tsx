import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AxiosHandle from "../utils/axiosHandle";
import { options } from "../utils/otherFix_values";
import { ChevronDown, ChevronUp, Eye } from "lucide-react";
import Pagination from "../components/pagination";
import Success_top_right_message from "../utils/success_top_right_message";
import Swal from "sweetalert2";
import CustomLoader from "../components/CustomLoader";
import Fail_top_right_message from "../utils/fail_top_right_message";
import { useGlobalContext } from "../context/globle_context";


// Add to your existing type definitions
type TransactionSummary = {
  totalDeposit: number;
  totalWithdrawal: number;
  netBalance: number;
};

type ShowEntries_state = {
  [key: string]: {
    start: number;
    length: number;
    searchValue: string;
    fieldIndex: number;
    order: number;
  };
};

type DataFrom_database_state = {
  userDetails: {
    profile: {
      [key: string]: string | number;
    };
    userAddress: {
      districtDB_id?: {
        district_name?: string;
        [key: string]: any;
      };
      [key: string]: any;
    };
    payment_information: {
      bank_name?: string;
      branch_address?: string;
      ifsc_code?: string;
      ac_holder_name?: string;
      ac_number?: string;
      phone_pay_number?: string;
      google_pay_number?: string;
      paytm_number?: string;
      [key: string]: any;
    };
  };
  referDetails: {
    data: any[];
    recordsFiltered: number;
    limit: number;
  };
  fund_request_auto_deposit_history: {
    data: any[];
    recordsFiltered: number;
    limit: number;
  };
  withdrawal_history: {
    data: any[];
    recordsFiltered: number;
    limit: number;
    userWallet_balance: number;
  };
  bidHistoryData: {
    data: any[];
    recordsFiltered: number;
    limit: number;
  };
  wallet_transaction_history: {
    data: any[];
    recordsFiltered: number;
    limit: number;
  };
  winning_history_report: {
    data: any[];
    recordsFiltered: number;
    limit: number;
  };
};

interface errObj {
  state: boolean;
  msg: string;
}

const UserProfile: React.FC = () => {
  const parms = useParams();
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const { userAccess_array_state_context } = useGlobalContext();
  console.log("|||||||| userAccess_array_state_context:", userAccess_array_state_context)

  const [showBlockedRemarkPopUp, setShowBlockedRemarkPopUp] = useState(false);
  const [blockRemark, setBlockRemark] = useState('');

  // Add to your state
  const [transactionSummary, setTransactionSummary] =
    useState<TransactionSummary>({
      totalDeposit: 0,
      totalWithdrawal: 0,
      netBalance: 0,
    });

  const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>(
    {
      referDetails: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
      fund_request_auto_deposit_history: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
      withdrawal_history: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
      bidHistoryData: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
      wallet_transaction_history: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
      winning_history_report: {
        start: 0,
        length: 10,
        searchValue: "",
        fieldIndex: 0,
        order: -1,
      },
    }
  );

  const [dataFrom_database_state, setDataFrom_database_state] =
    useState<DataFrom_database_state>({
      userDetails: {
        profile: {},
        userAddress: {},
        payment_information: {},
      },
      referDetails: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
      },
      fund_request_auto_deposit_history: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
      },
      withdrawal_history: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
        userWallet_balance: 0,
      },
      bidHistoryData: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
      },
      wallet_transaction_history: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
      },
      winning_history_report: {
        data: [],
        recordsFiltered: 0,
        limit: 0,
      },
    });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    referDetails: 1,
    fund_request_auto_deposit_history: 1,
    withdrawal_history: 1,
    bidHistoryData: 1,
    wallet_transaction_history: 1,
    winning_history_report: 1,
  });

  const [lastUpdatedSection_state, setLastUpdatedSection_state] = useState<
    string | null
  >(null);

  const [customLoader_state, setCustomLoader_state] = useState({
    referDetails: true,
    fund_request_auto_deposit_history: true,
    withdrawal_history: true,
    bidHistoryData: true,
    wallet_transaction_history: true,
    winning_history_report: true,
  });
  const [showApprovePopup, setShowApprovePopup] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [approveRefNo, setApproveRefNo] = useState("");

  // error state
  const [err, seterr] = useState<errObj>({
    state: false,
    msg: "",
  });

  // Handle approve action
  const handleApprove = async (userId: any, approveRefNo: string) => {
    try {
      const response = await axiosHandle.post(
        "admin/accept-auto-fund-request",
        {
          depositDB_id: selectedId,
          approveRefNo,
          accessing: "7-4"
        },
        "DepositRequests",
        "admin"
      );
      console.log("approve resp", response);

      setApproveRefNo("");
      if (response && response.success) {
        seterr((prev: any) => ({
          ...prev,
          state: false,
          msg: "",
        }));
        setShowApprovePopup(false);
        // Refresh the data
        // fetchData();
        fetchData_obj.firstTime_fund_request_auto_deposit_history_data(
          userId,
          currentPage_state.fund_request_auto_deposit_history
        );
        // fetchData_obj.firstTime_user_data(userId)
        fetchData_obj.fetchTransactionSummary(userId);
      }

      if (response && !response.success) {
        seterr((prev: any) => ({
          ...prev,
          state: true,
          msg: response.msg,
        }));
        console.log(response.msg);
        // alert(response.msg)
      }
    } catch (error: any) {
      console.error("Error approving request:", error);
      seterr((prev: any) => ({
        ...prev,
        state: true,
        msg: error.message,
      }));
    }
  };

  let fetchData_obj = {
    // Add to your fetchData_obj
    fetchTransactionSummary: async (userDB_id: string) => {
      try {

        if (userAccess_array_state_context.indexOf("7-1") !== -1) {

          const response = await axiosHandle.post(
            `admin/user-total-transaction-summary`,
            { userDB_id, accessing: "7-1" },
            "view user management"
          );

          if (response?.success) {
            console.log("response", response);
            setTransactionSummary({
              totalDeposit: response?.totalDeposit,
              totalWithdrawal: response?.totalWithdrawal,
              netBalance: response?.netBalance,
            });
          } else {
            Fail_top_right_message(
              response?.msg || "Failed to fetch transaction summary"
            );
          }
        }
      } catch (error) {
        console.error("Error fetching transaction summary:", error);
        Fail_top_right_message("Error fetching transaction summary");
      }
    },

    firstTime_user_data: async (userDB_id: string) => {
      let response = await axiosHandle.get(
        `admin/get-user-profile/${userDB_id}`,
        "view user management",
        "2"
      );
      setDataFrom_database_state((prev) => ({
        ...prev,
        userDetails: {
          ...prev.userDetails,
          profile: response?.userData,
          userAddress: response?.userData?.userAddress?.[0],
          payment_information: response?.userData?.userBankDetails?.[0],
        },
      }));
    },

    firstTime_user_reffral_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        referDetails: false,
      }));
      const response = await axiosHandle.post(
        `admin/user-referral-table-grid-data/${userDB_id}`,
        {
          ...showEntries_state.referDetails,
          start: currentPage_state,
          accessing: "2",
        },
        "view user management"
      );
      setDataFrom_database_state((prev) => ({
        ...prev,
        referDetails: {
          ...prev.referDetails,
          data: response?.data,
          recordsFiltered: response?.recordsFiltered,
          limit: response?.limit,
        },
      }));
      setCustomLoader_state((prev) => ({
        ...prev,
        referDetails: true,
      }));
    },

    firstTime_fund_request_auto_deposit_history_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        fund_request_auto_deposit_history: false,
      }));
      console.log(`🚀 ~ UserProfile ~ userAccess_array_state_context.indexOf("7-4"):`, userAccess_array_state_context.indexOf("7-4"))

      if (userAccess_array_state_context.indexOf("7-4") !== -1) {
        console.log("still trying to access")
        const response = await axiosHandle.post(
          `admin/user-add-fund-req-table-grid-data/${userDB_id}`,
          {
            ...showEntries_state.fund_request_auto_deposit_history,
            start: currentPage_state,
            accessing: "7-4",
          },
          "view user management"
        );

        setDataFrom_database_state((prev) => ({
          ...prev,
          fund_request_auto_deposit_history: {
            ...prev.fund_request_auto_deposit_history,
            data: response?.data,
            recordsFiltered: response?.recordsFiltered,
            limit: response?.limit,
          },
        }));
      }
      setCustomLoader_state((prev) => ({
        ...prev,
        fund_request_auto_deposit_history: true,
      }));
    },

    firstTime_withdrawal_history_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        withdrawal_history: false,
      }));

      if (userAccess_array_state_context.indexOf("12") !== -1) {

        const response = await axiosHandle.post(
          `admin/user-withdraw-fund-req-table-grid-data/${userDB_id}`,
          {
            ...showEntries_state.withdrawal_history,
            start: currentPage_state,
            accessing: "12",
          },
          "view user management"
        );

        setDataFrom_database_state((prev) => ({
          ...prev,
          withdrawal_history: {
            ...prev.withdrawal_history,
            data: response?.data,
            recordsFiltered: response?.recordsFiltered,
            limit: response?.limit,
            userWallet_balance: response.userWallet_balance,
          },
        }));

      }
      setCustomLoader_state((prev) => ({
        ...prev,
        withdrawal_history: true,
      }));
    },

    firstTime_bidHistoryData_history_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        bidHistoryData: false,
      }));

      if (userAccess_array_state_context.indexOf("6-2") !== -1) {

        const response = await axiosHandle.post(
          `admin/user-bid-history-data-table-grid-data/${userDB_id}`,
          {
            ...showEntries_state.bidHistoryData,
            start: currentPage_state,
            accessing: "6-2",
          },
          "view user management"
        );
        setDataFrom_database_state((prev) => ({
          ...prev,
          bidHistoryData: {
            ...prev.bidHistoryData,
            data: response?.data,
            recordsFiltered: response?.recordsFiltered,
            limit: response?.limit,
          },
        }));
      }
      setCustomLoader_state((prev) => ({
        ...prev,
        bidHistoryData: true,
      }));
    },

    firstTime_wallet_transaction_history_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        wallet_transaction_history: false,
      }));

      if (userAccess_array_state_context.indexOf("7-1") !== -1) {

        const response = await axiosHandle.post(
          `admin/user-wallet-transaction-history-data-table-grid-data/${userDB_id}`,
          {
            ...showEntries_state.wallet_transaction_history,
            start: currentPage_state,
            accessing: "7-1",
          },
          "view user management"
        );
        setDataFrom_database_state((prev) => ({
          ...prev,
          wallet_transaction_history: {
            ...prev.wallet_transaction_history,
            data: response?.data,
            recordsFiltered: response?.recordsFiltered,
            limit: response?.limit,
          },
        }));
      }
      setCustomLoader_state((prev) => ({
        ...prev,
        wallet_transaction_history: true,
      }));
    },

    firstTime_winning_history_report_data: async (
      userDB_id: string,
      currentPage_state: number
    ) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        winning_history_report: false,
      }));
      if (userAccess_array_state_context.indexOf("6-4") !== -1) {

        const response = await axiosHandle.post(
          `admin/user-winning-history-report-table-grid-data/${userDB_id}`,
          {
            ...showEntries_state.winning_history_report,
            start: currentPage_state,
            accessing: "6-4",
          },
          "view user management"
        );
        setDataFrom_database_state((prev) => ({
          ...prev,
          winning_history_report: {
            ...prev.winning_history_report,
            data: response?.data,
            recordsFiltered: response?.recordsFiltered,
            limit: response?.limit,
          },
        }));
      }
      setCustomLoader_state((prev) => ({
        ...prev,
        winning_history_report: true,
      }));
    },

    async update_user_profile_status(
      userId: string,
      type: string,
      remark?: string
    ) {
      // alert(JSON.stringify(dataFrom_database_state?.userDetails));

      // console.log("-------------", dataFrom_database_state?.userDetails?.profile?.status)

      let response = await axiosHandle.post(
        "admin/block-data-function",
        {
          userDB_id: userId,
          collectionName: "user",
          document_fieldName: type,
          accessing: "2",
          remark, // 👈 send remark properly
        },
        "view user management"
      );

      if (response?.success) {
        setDataFrom_database_state((prev) => {
          if (!prev?.userDetails?.profile) return prev;

          const isSameUser = prev.userDetails.profile._id === userId;

          fetchData_obj?.firstTime_user_data(userId);
          return {
            ...prev,
            userDetails: {
              ...prev.userDetails,
              profile: isSameUser
                ? {
                  ...prev.userDetails.profile,
                  [type]:
                    prev.userDetails.profile[type] === 1 ? 0 : 1,
                }
                : prev.userDetails.profile,
            },

          };

        });
      }
    },

    change_user_security_pin: async (userDB_id: string) => {
      const { value: pin } = await Swal.fire({
        title: "Enter New Security PIN",
        input: "password",
        inputLabel: "Security PIN",
        inputPlaceholder: "Enter new PIN",
        inputAttributes: {
          maxlength: "6",
          autocapitalize: "off",
          autocorrect: "off",
        },
        showCancelButton: true,
        confirmButtonText: "Update",
        cancelButtonText: "Cancel",
        inputValidator: (value) => {
          if (!value) return "PIN is required";
          if (value.length < 4) return "PIN must be at least 4 digits";
          if (!/^\d+$/.test(value)) return "PIN must be numeric";
          return null;
        },
      });

      if (!pin) return;

      let response = await axiosHandle.post(
        "admin/change-user-security-pin",
        {
          userDB_id,
          security_pin: pin,
          accessing: "7.1",
        },
        "view user management"
      );

      if (response.success) {
        setDataFrom_database_state((prev) => {
          const shouldUpdate = prev?.userDetails?.profile?._id === userDB_id;

          return {
            ...prev,
            userDetails: {
              ...prev.userDetails,
              profile: shouldUpdate
                ? {
                  ...prev.userDetails.profile,
                  security_pin: pin,
                }
                : prev.userDetails.profile,
            },
          };
        });

        Success_top_right_message("Security PIN updated successfully.");
      } else {
        Fail_top_right_message(response?.msg || "Something went wrong.");
      }
    },

    userWithdraw_fund: async (userDB_id: string) => {
      const { value: formValues } = await Swal.fire({
        title: "Withdraw Funds",
        html: `
            <div style="text-align:left;">
                <label for="swal-amount" style="display:block;font-weight:600;margin-bottom:4px;">Amount (₹)</label>
                <input id="swal-amount" type="number" min="1" step="0.01" 
                       style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;margin-bottom:12px;"
                       placeholder="Enter withdraw amount">
                
                <label for="swal-note" style="display:block;font-weight:600;margin-bottom:4px;">Note</label>
                <textarea id="swal-note" rows="3"
                          style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;resize:none;"
                          placeholder="Enter note (required)"></textarea>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Withdraw",
        cancelButtonText: "Cancel",
        preConfirm: () => {
          const amount = (
            document.getElementById("swal-amount") as HTMLInputElement
          )?.value;
          const note = (
            document.getElementById("swal-note") as HTMLTextAreaElement
          )?.value;

          if (!amount || parseFloat(amount) <= 0) {
            Swal.showValidationMessage(
              "Please enter a valid amount greater than 0"
            );
            return null;
          }
          if (!note || note.trim().length === 0) {
            Swal.showValidationMessage("Note is required");
            return null;
          }
          return { amount: parseFloat(amount), note: note.trim() };
        },
      });

      if (!formValues) return;

      const response = await axiosHandle.post(
        "admin/withdraw-balance-user-wallet",
        {
          userDB_id,
          amount: formValues.amount,
          note: formValues.note,
          accessing: "2",
        },
        "Withdraw Fund Request"
      );

      if (response.success) {
        Success_top_right_message("Withdrawal request submitted successfully.");
        setDataFrom_database_state((prev) => ({
          ...prev,
          userDetails: {
            ...prev.userDetails,
            profile: {
              ...prev.userDetails.profile,
              wallet_balance:
                (typeof prev.userDetails.profile.wallet_balance === "number"
                  ? prev.userDetails.profile.wallet_balance
                  : Number(prev.userDetails.profile.wallet_balance || 0)) -
                formValues.amount,
            },
          },
        }));
        fetchData_obj.firstTime_wallet_transaction_history_data(
          userDB_id,
          currentPage_state.wallet_transaction_history
        );

        // Fetch updated transaction summary
        fetchData_obj.fetchTransactionSummary(userDB_id);
      } else {
        Fail_top_right_message(response?.msg || "Something went wrong.");
      }
    },

    userAddDeposit_fund: async (userDB_id: string) => {
      const { value: formValues } = await Swal.fire({
        title: "Deposit Funds",
        html: `
            <div style="text-align:left;">
                <label for="swal-amount" style="display:block;font-weight:600;margin-bottom:4px;">Amount (₹)</label>
                <input id="swal-amount" type="number" min="1" step="0.01" 
                       style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;margin-bottom:12px;"
                       placeholder="Enter deposit amount">
                
                <label for="swal-note" style="display:block;font-weight:600;margin-bottom:4px;">Note</label>
                <textarea id="swal-note" rows="3"
                          style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;resize:none;"
                          placeholder="Enter note (required)"></textarea>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Deposit",
        cancelButtonText: "Cancel",
        preConfirm: () => {
          const amount = (
            document.getElementById("swal-amount") as HTMLInputElement
          )?.value;
          const note = (
            document.getElementById("swal-note") as HTMLTextAreaElement
          )?.value;

          if (!amount || parseFloat(amount) <= 0) {
            Swal.showValidationMessage(
              "Please enter a valid amount greater than 0"
            );
            return null;
          }
          if (!note || note.trim().length === 0) {
            Swal.showValidationMessage("Note is required");
            return null;
          }
          return { amount: parseFloat(amount), note: note.trim() };
        },
      });

      if (!formValues) return;

      const response = await axiosHandle.post(
        "admin/add-balance-user-wallet",
        {
          userDB_id,
          amount: formValues.amount,
          note: formValues.note,
          accessing: "sub_admin",
        },
        "Deposit Fund Request"
      );

      if (response.success) {
        Success_top_right_message("Amount deposited successfully.");
        setDataFrom_database_state((prev) => ({
          ...prev,
          userDetails: {
            ...prev.userDetails,
            profile: {
              ...prev.userDetails.profile,
              wallet_balance:
                (typeof prev.userDetails.profile.wallet_balance === "number"
                  ? prev.userDetails.profile.wallet_balance
                  : Number(prev.userDetails.profile.wallet_balance || 0)) +
                formValues.amount,
            },
          },
        }));
        fetchData_obj.firstTime_wallet_transaction_history_data(
          userDB_id,
          currentPage_state.wallet_transaction_history
        );

        // Fetch updated transaction summary
        fetchData_obj.fetchTransactionSummary(userDB_id);
      } else {
        Fail_top_right_message(response?.msg || "Something went wrong.");
      }
    },

    userAddDeposit_req_fund: async (transactionDB_id: string, type: number) => {
      if (!transactionDB_id) return;

      // Accept Request (Only Confirmation)
      if (type === 0) {
        // const result = await Swal.fire({
        //     title: 'Are you sure?',
        //     text: 'Do you want to accept this deposit request?',
        //     icon: 'warning',
        //     showCancelButton: true,
        //     confirmButtonText: 'Yes, Accept',
        //     cancelButtonText: 'Cancel',
        //     confirmButtonColor: '#3085d6',
        //     cancelButtonColor: '#d33'
        // });

        // if (!result.isConfirmed) return;

        // const response = await axiosHandle.post("admin/accept-auto-fund-request", { depositDB_id: transactionDB_id, accessing: '7.1' }, 'view user management');

        // if (response.success) {
        //     Success_top_right_message('Deposit request accepted.');
        //     if (parms.id) {
        //         fetchData_obj?.firstTime_fund_request_auto_deposit_history_data(parms.id, currentPage_state.fund_request_auto_deposit_history);
        //         fetchData_obj?.firstTime_user_data(parms.id)
        //         // Fetch updated transaction summary
        //         fetchData_obj.fetchTransactionSummary(parms.id);

        //     }
        // } else {
        //     Fail_top_right_message(response?.msg || 'Something went wrong.');
        // }
        setShowApprovePopup(true);
        setSelectedId(transactionDB_id);
      }

      // Reject Request (Remark Required)
      else if (type === 1) {
        const { value: remark } = await Swal.fire({
          title: "Reject Deposit Request",
          input: "textarea",
          inputLabel: "Enter rejection remark",
          inputPlaceholder: "Write your reason here...",
          inputAttributes: {
            rows: "4",
          },
          showCancelButton: true,
          confirmButtonText: "Reject",
          cancelButtonText: "Cancel",
          inputValidator: (value) => {
            if (!value) return "Remark is required for rejection";
            return null;
          },
        });

        if (!remark) return;

        const response = await axiosHandle.post(
          "admin/reject-fund-request",
          {
            transactionDB_id,
            remark,
            accessing: "7.1",
          },
          "Reject Deposit Request"
        );

        if (response.success) {
          Success_top_right_message("Deposit request rejected.");
          if (parms.id) {
            fetchData_obj?.firstTime_fund_request_auto_deposit_history_data(
              parms.id,
              currentPage_state.fund_request_auto_deposit_history
            );
            fetchData_obj?.firstTime_user_data(parms.id);
          }
        } else {
          Fail_top_right_message(response?.msg || "Something went wrong.");
        }
      }

      // Delete Request
      else if (type === 2) {
        Swal.fire({
          title: "Delete Request?",
          text: "This action cannot be undone. Do you want to proceed?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#d33",
          cancelButtonColor: "#aaa",
          confirmButtonText: "Yes, Delete it!",
          cancelButtonText: "Cancel",
        }).then(async (result) => {
          if (result.isConfirmed) {
            const response = await axiosHandle.post(
              "admin/delete-auto-fund-request",
              { depositDB_id: transactionDB_id, accessing: "7-4" },
              "view user management"
            );
            if (parms.id) {
              fetchData_obj?.firstTime_fund_request_auto_deposit_history_data(
                parms.id,
                currentPage_state.fund_request_auto_deposit_history
              );
              fetchData_obj?.firstTime_user_data(parms.id);
            }
            Success_top_right_message(response.msg);
          }
        });
      }
    },

    userWithdraw_req_fund: async (transactionDB_id: string, type: number) => {
      if (!transactionDB_id) return;

      // ✅ Accept Request (Only Confirmation)
      if (type === 0) {
        Swal.fire({
          title: "Approve Withdraw Request",
          html: `
                                <div class="text-sm text-left space-y-4">
                                    <table class="w-full border-separate border-spacing-y-1">
                                        <tbody>
                                            <tr>
                                                <td class="py-1 font-semibold">User Name</td>
                                                <td class="py-1">Princеs</td>
                                                <td class="py-1 font-semibold">Mobile</td>
                                                <td class="py-1">1234567892</td>
                                            </tr>
                                            <tr>
                                                <td class="py-1 font-semibold">Request Number</td>
                                                <td class="py-1">4824260</td>
                                                <td class="py-1 font-semibold">Request Amount</td>
                                                <td class="py-1">1000</td>
                                            </tr>
                                        </tbody>
                                    </table>
                
                                    <div>
                                        <label class="font-semibold text-gray-700">
                                            Payment Receipt Image 
                                            <span class="text-red-600 text-xs">(Allow Only .jpeg, .jpg, .png)</span>
                                        </label>
                                        <input type="file" id="receiptImage" accept=".jpeg,.jpg,.png" class="w-full mt-1 p-1 border rounded text-sm" />
                                    </div>
                
                                    <div>
                                        <label class="font-semibold text-gray-700">Remark</label>
                                        <input type="text" id="remark" placeholder="Enter Remark" class="w-full mt-1 p-2 border rounded text-sm" />
                                    </div>
                                </div>
                            `,
          showCancelButton: true,
          confirmButtonText: "Submit",
          cancelButtonText: "Cancel",
          focusConfirm: false,
          preConfirm: () => {
            const fileInput = document.getElementById(
              "receiptImage"
            ) as HTMLInputElement;
            const remarkInput =
              (document.getElementById("remark") as HTMLInputElement)?.value ||
              "";

            const file = fileInput?.files?.[0];
            if (!file) {
              Swal.showValidationMessage(
                "Please select a payment receipt image."
              );
              return false;
            }

            const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
            if (!allowedTypes.includes(file.type)) {
              Swal.showValidationMessage(
                "Only .jpeg, .jpg, .png files are allowed."
              );
              return false;
            }

            return {
              file,
              remark: remarkInput.trim(),
            };
          },
          customClass: {
            popup: "rounded-lg",
          },
          width: "600px",
        }).then(async (result) => {
          if (result.isConfirmed) {
            const { file, remark } = result.value || {};

            // Basic validation
            if (!file || !remark?.trim()) {
              return Swal.fire(
                "Error",
                "Both remark and a valid image file are required.",
                "error"
              );
            }

            const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
            if (!allowedTypes.includes(file.type)) {
              return Swal.fire(
                "Invalid File",
                "Only .jpeg, .jpg, .png files are allowed.",
                "warning"
              );
            }

            try {
              const formData = new FormData();
              formData.append("file", file);
              formData.append("remark", remark);
              formData.append("withdraw_reqDB_id", transactionDB_id);

              // Optional: Show loading
              Swal.fire({
                title: "Processing...",
                text: "Please wait while we approve the request.",
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
              });

              const response = await axiosHandle.post(
                // "admin/approve-withdraw-request",
                `admin/approve-withdraw-request?accessing=${"2"}`,
                formData,
                "dashboard"
              );

              if (response.success) {
                Swal.fire(
                  "Approved ✅",
                  "The withdrawal request has been approved successfully.",
                  "success"
                );
                if (parms.id) {
                  fetchData_obj.firstTime_withdrawal_history_data(
                    parms.id,
                    currentPage_state.withdrawal_history
                  );
                  fetchData_obj.fetchTransactionSummary(parms.id);
                }

                // Fetch updated transaction summary
              } else {
                Swal.fire(
                  "Failed",
                  response.msg || "Approval failed.",
                  "error"
                );
              }
            } catch (error) {
              console.error("Approval Error:", error);
              Swal.fire(
                "Error",
                "Something went wrong while approving the request.",
                "error"
              );
            }
          }
        });
      }

      // ❌ Reject Request (Remark Required)
      else if (type === 1) {
        const { value: remark } = await Swal.fire({
          title: "Reject Withdraw Request",
          input: "textarea",
          inputLabel: "Enter rejection remark",
          inputPlaceholder: "Write your reason here...",
          inputAttributes: {
            rows: "4",
          },
          showCancelButton: true,
          confirmButtonText: "Reject",
          cancelButtonText: "Cancel",
          inputValidator: (value) => {
            if (!value) return "Remark is required for rejection";
            return null;
          },
        });

        if (!remark) return;

        const response = await axiosHandle.post(
          "admin/reject-withdraw-request",
          {
            withdraw_reqDB_id: transactionDB_id,
            remark,
            accessing: "7.1",
          },
          "Reject Withdraw Request"
        );

        if (response.success) {
          Success_top_right_message("Withdraw request rejected.");
          setDataFrom_database_state((prev) => ({
            ...prev,
            withdrawal_history: {
              ...prev.withdrawal_history,
              data: prev.withdrawal_history.data.map((item) =>
                item._id === transactionDB_id
                  ? { ...item, request_status: 2 }
                  : item
              ),
            },
          }));
        } else {
          Fail_top_right_message(response?.msg || "Something went wrong.");
        }
      }
    },
  };

  //Image popup

  // const [imgurl, setImageUrl] = useState("");
  // const [showImagePopup, SetshowImagePopup] = useState(false);

  // const showReceipt = (url: string, ref: string) => {
  // setImageUrl(url), setApproveRefNo(ref), SetshowImagePopup(true);
  // };

  // const [zoom, setZoom] = useState(1);

  // const [position, setPosition] = useState({ x: 0, y: 0 });
  // const [isDragging, setIsDragging] = useState(false);
  // const imageRef = useRef(null);

  // const handleMouseDown = () => {
  //   if (zoom > 1) {
  //     setIsDragging(true);
  //   }
  // };

  // const handleMouseMove = (e: any) => {
  //   if (isDragging && zoom > 1) {
  //     setPosition((prev) => ({
  //       x: prev.x + e.movementX,
  //       y: prev.y + e.movementY,
  //     }));
  //   }
  // };

  // const handleMouseUp = () => {
  //   setIsDragging(false);
  // };

  const options_select_handler = (e: any, section_name: string) => {
    setShowEntries_state((prev) => ({
      ...prev,
      [section_name]: {
        ...prev[section_name],
        length: Number(e.target.value),
      },
    }));
    setLastUpdatedSection_state(section_name);
  };

  const searchValue_handler = (e: any, section_name: string) => {
    setShowEntries_state((prev) => ({
      ...prev,
      [section_name]: {
        ...prev[section_name],
        searchValue: e.target.value,
      },
    }));
    setLastUpdatedSection_state(section_name);
  };

  const orderDir_handler = (index: number, section_name: string) => {
    setShowEntries_state((prev) => ({
      ...prev,
      [section_name]: {
        ...prev[section_name],
        order: prev[section_name].order === 1 ? -1 : 1,
        fieldIndex: index - 1,
      },
    }));
    setLastUpdatedSection_state(section_name);
  };

  const withdrawal_history_eye_view_handler = async (depositDB_id: string) => {
    try {
      const response = await axiosHandle.get(
        "admin/view-withdraw-request/" + depositDB_id,
        "dashboard",
        "0"
      );

      if (!response.success || !response.withdrawRequestData.length) {
        return Swal.fire(
          "No Data Found",
          "Withdraw request not available",
          "error"
        );
      }

      const data = response.withdrawRequestData[0];

      const requestDate = data.insert_date
        ? new Date(data.insert_date).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
        : "N/A";

      const acceptDate = data.accepte_date
        ? new Date(data.accepte_date).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
        : "N/A";

      // Determine payment method
      let paymentMethodLabel = "Unknown";
      let extraDetails = "";

      if (data.payment_method === 1) {
        paymentMethodLabel = "A/c Transfer";
        extraDetails = `
                    <tr><td class="py-2 font-semibold">Bank Name</td><td class="py-2">${data.bank_name || "N/A"
          }</td></tr>
                    <tr><td class="py-2 font-semibold">A/C Holder Name</td><td class="py-2">${data.ac_holder_name || "N/A"
          }</td></tr>
                    <tr><td class="py-2 font-semibold">IFSC Code</td><td class="py-2">${data.ifsc_code || "N/A"
          }</td></tr>
                    <tr><td class="py-2 font-semibold">Branch Address</td><td class="py-2">${data.branch_address || "N/A"
          }</td></tr>
                    <tr><td class="py-2 font-semibold">Account Number</td><td class="py-2">${data.ac_number || "N/A"
          }</td></tr>
                `;
      } else if (data.payment_method === 2) {
        paymentMethodLabel = "Paytm";
        extraDetails = `
                    <tr><td class="py-2 font-semibold">Paytm Number</td><td class="py-2">${data.paytm_number || "N/A"
          }</td></tr>
                `;
      } else {
        paymentMethodLabel = "Google Pay";
        extraDetails = `
                    <tr><td class="py-2 font-semibold">Google Pay Number</td><td class="py-2">${data.paytm_number || "N/A"
          }</td></tr>
                `;
      }

      Swal.fire({
        title: "Withdraw Request Detail",
        html: `
                    <div class="text-left text-sm w-full">
                        <table class="w-full border-separate border-spacing-y-1">
                            <tbody>
                                <tr class="border-t">
                                    <td class="py-2 font-semibold w-1/4">User Name</td>
                                    <td class="py-2 px-1 w-1/4">${data.user_name || "N/A"
          }</td>
                                    <td class="py-2 font-semibold w-1/4">Request Amount</td>
                                    <td class="py-2 px-1 w-1/4">₹${data.amount || "N/A"
          }</td>
                                </tr>
                                <tr class="border-t">
                                    <td class="py-2 font-semibold">Request Number</td>
                                    <td class="py-2 px-1">${data.tx_request_number || "N/A"
          }</td>
                                    <td class="py-2 font-semibold">Payment Method</td>
                                    <td class="py-2 px-1">
                                        <span class="bg-blue-100 text-blue-600 text-xs font-semibold px-3 py-1 rounded-md">
                                            ${paymentMethodLabel}
                                        </span>
                                    </td>
                                </tr>
                                ${extraDetails}
                                <tr class="border-t">
                                    <td class="py-2 font-semibold">Request Date</td>
                                    <td class="py-2 px-1">${requestDate}</td>
                                    <td class="py-2 font-semibold">Request Accept Date</td>
                                    <td class="py-2 px-1">${acceptDate}</td>
                                </tr>
                                <tr class="border-t">
                                    <td class="py-2 font-semibold">Payment Receipt</td>
                                    <td class="py-2 px-1">
                                    ${data.receipt_url
            ? `<a href=${data.receipt_url} target="_blank" rel="noopener noreferrer">
                                        <img src=${data.receipt_url} alt="receipt" className="h-12 rounded border" />
                                    </a>`
            : "N/A"
          }
                                    </td>
                                    <td class="py-2 font-semibold">Remark</td>
                                    <td class="py-2 px-1">${data.reject_remark || "N/A"
          }</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                `,
        showCloseButton: true,
        showConfirmButton: false,
        width: "900px",
        customClass: {
          popup: "rounded-lg",
        },
      });
    } catch (error) {
      console.error(error);
      Swal.fire(
        "Error",
        "Something went wrong while fetching request details",
        "error"
      );
    }
  };

  useEffect(() => {
    if (
      lastUpdatedSection_state === "referDetails" &&
      showEntries_state?.referDetails?.length !== undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_user_reffral_data(
        parms.id,
        currentPage_state.referDetails
      );
    }
    if (
      lastUpdatedSection_state === "fund_request_auto_deposit_history" &&
      showEntries_state?.fund_request_auto_deposit_history?.length !==
      undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_fund_request_auto_deposit_history_data(
        parms.id,
        currentPage_state.fund_request_auto_deposit_history
      );
    }
    if (
      lastUpdatedSection_state === "withdrawal_history" &&
      showEntries_state?.withdrawal_history?.length !== undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_withdrawal_history_data(
        parms.id,
        currentPage_state.fund_request_auto_deposit_history
      );
    }
    if (
      lastUpdatedSection_state === "bidHistoryData" &&
      showEntries_state?.bidHistoryData?.length !== undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_bidHistoryData_history_data(
        parms.id,
        currentPage_state.bidHistoryData
      );
    }
    if (
      lastUpdatedSection_state === "wallet_transaction_history" &&
      showEntries_state?.wallet_transaction_history?.length !== undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_wallet_transaction_history_data(
        parms.id,
        currentPage_state.wallet_transaction_history
      );
    }
    if (
      lastUpdatedSection_state === "winning_history_report" &&
      showEntries_state?.winning_history_report?.length !== undefined &&
      parms.id
    ) {
      fetchData_obj?.firstTime_winning_history_report_data(
        parms.id,
        currentPage_state.winning_history_report
      );
    }
  }, [showEntries_state, lastUpdatedSection_state]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_user_data(parms.id);
    }
  }, []);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_user_data(parms.id);
    }
  }, [dataFrom_database_state.fund_request_auto_deposit_history.data]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_user_reffral_data(
        parms.id,
        currentPage_state.referDetails
      );
    }
  }, [currentPage_state.referDetails]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_fund_request_auto_deposit_history_data(
        parms.id,
        currentPage_state.fund_request_auto_deposit_history
      );
    }
  }, [currentPage_state.fund_request_auto_deposit_history]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_withdrawal_history_data(
        parms.id,
        currentPage_state.withdrawal_history
      );
    }
  }, [currentPage_state.withdrawal_history]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_bidHistoryData_history_data(
        parms.id,
        currentPage_state.bidHistoryData
      );
    }
  }, [currentPage_state.bidHistoryData]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_wallet_transaction_history_data(
        parms.id,
        currentPage_state.wallet_transaction_history
      );
    }
  }, [currentPage_state.wallet_transaction_history]);

  useEffect(() => {
    if (parms.id) {
      fetchData_obj?.firstTime_winning_history_report_data(
        parms.id,
        currentPage_state.winning_history_report
      );
    }
  }, [currentPage_state.winning_history_report]);

  // Call this function when the component mounts
  useEffect(() => {
    if (parms.id) {
      fetchData_obj.fetchTransactionSummary(parms.id);
    }
  }, [parms.id]);

  // Also call it when wallet transactions are updated
  useEffect(() => {
    if (parms.id && lastUpdatedSection_state === "wallet_transaction_history") {
      fetchData_obj.fetchTransactionSummary(parms.id);
    }
  }, [
    dataFrom_database_state.wallet_transaction_history.data,
    dataFrom_database_state.fund_request_auto_deposit_history,
  ]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-lg font-bold">USER DETAILS</div>

      {/* Profile Info */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Left */}
        <div className="w-full mx-auto rounded-xl shadow-lg overflow-hidden bg-white">
          {/* Header */}
          <div className="bg-blue-100 px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div>
              <h2 className="text-lg md:text-xl font-semibold text-blue-700">
                {dataFrom_database_state?.userDetails?.profile?.user_name}
              </h2>
              <div className="text-sm text-blue-600 flex flex-wrap items-center gap-2 mt-1">
                <a
                  href={`tel:${dataFrom_database_state?.userDetails?.profile?.mobile}`}
                  className="underline"
                >
                  {dataFrom_database_state?.userDetails?.profile?.mobile}
                </a>
                <span>📱</span>
                <span>💬</span>
              </div>
            </div>
            <div className="text-sm text-gray-700 space-y-1 min-w-[150px]">
              {/* Active */}
              <div className="flex justify-between">
                <span className="font-medium">Active:</span>

                <span
                  onClick={() => {
                    if (dataFrom_database_state?.userDetails?.profile?.status === 1) {
                      // User is active → ask reason before blocking
                      setShowBlockedRemarkPopUp(true);
                    } else {
                      // User already blocked → unblock directly
                      fetchData_obj.update_user_profile_status(
                        String(dataFrom_database_state?.userDetails?.profile?._id),
                        "status"
                      );
                    }
                  }}
                  className={`ml-2 cursor-pointer px-2 py-0.5 rounded-full text-white text-xs ${dataFrom_database_state?.userDetails?.profile?.status === 1
                      ? "bg-green-500"
                      : "bg-red-500"
                    }`}
                >
                  {dataFrom_database_state?.userDetails?.profile?.status === 1 ? "Yes" : "No"}
                </span>
              </div>

              {/* Betting */}
              <div className="flex justify-between">
                <span className="font-medium">Betting:</span>
                <span
                  onClick={() =>
                    fetchData_obj.update_user_profile_status(
                      String(
                        dataFrom_database_state?.userDetails?.profile?._id
                      ),
                      "betting_status"
                    )
                  }
                  className={`ml-2 cursor-pointer px-2 py-0.5 rounded-full text-white text-xs ${dataFrom_database_state?.userDetails?.profile
                    ?.betting_status === 1
                    ? "bg-green-500"
                    : "bg-red-500"
                    }`}
                >
                  {dataFrom_database_state?.userDetails?.profile
                    ?.betting_status === 1
                    ? "Yes"
                    : "No"}
                </span>
              </div>

              {/* Logout Status */}
              <div className="flex justify-between">
                <span className="font-medium">is Logout:</span>
                <span
                  onClick={() =>
                    fetchData_obj.update_user_profile_status(
                      String(
                        dataFrom_database_state?.userDetails?.profile?._id
                      ),
                      "logout_status"
                    )
                  }
                  className={`ml-2 cursor-pointer px-2 py-0.5 rounded-full text-white text-xs ${dataFrom_database_state?.userDetails?.profile
                    ?.logout_status === 1
                    ? "bg-green-600"
                    : "bg-red-500"
                    }`}
                >
                  {dataFrom_database_state?.userDetails?.profile
                    ?.logout_status === 1
                    ? "Yes"
                    : "No"}
                </span>
              </div>
              {/* Blocked remark */}
              {dataFrom_database_state?.userDetails?.profile?.status === 0 && (
                <div className="mt-2 p-3 rounded-lg bg-red-50 border border-red-200">
                  <div className="flex items-start gap-2">
                    <span className="text-red-600 text-sm font-semibold whitespace-nowrap">
                      🚫 Blocked Reason:
                    </span>

                    <p className="text-sm text-gray-700 break-words">
                      {dataFrom_database_state?.userDetails?.profile?.block_remark || "No reason provided"}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Profile Image & Pin */}
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 md:px-6 py-4 border-b gap-4">
            <div className="flex items-center gap-4">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                alt="Profile"
                className="w-16 h-16 rounded-full border"
              />
              <div className="text-center sm:text-left">
                <p className="text-sm text-gray-600">Security Pin</p>
                <p className="font-bold text-lg">
                  {dataFrom_database_state?.userDetails?.profile?.security_pin}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                fetchData_obj.change_user_security_pin(
                  String(dataFrom_database_state?.userDetails?.profile?._id)
                )
              }
              className="bg-blue-500 cursor-pointer hover:bg-blue-600 text-white px-4 py-2 rounded w-full sm:w-auto"
            >
              Change
            </button>
          </div>

          {/* Balance & Actions */}
          <div className="px-4 md:px-6 py-4">
            <p className="text-gray-600 text-sm mb-1">Available Balance</p>
            <p className="text-2xl font-semibold mb-4">
              ₹
              {Math.round(
                Number(
                  dataFrom_database_state?.userDetails?.profile?.wallet_balance
                )
              )}
              {/* ₹{dataFrom_database_state?.userDetails?.profile?.wallet_balance} */}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() =>
                  fetchData_obj.userAddDeposit_fund(
                    String(dataFrom_database_state?.userDetails?.profile?._id)
                  )
                }
                className="flex-1 cursor-pointer bg-green-500 hover:bg-green-600 text-white py-2 rounded"
              >
                Add Fund
              </button>
              <button
                onClick={() =>
                  fetchData_obj.userWithdraw_fund(
                    String(dataFrom_database_state?.userDetails?.profile?._id)
                  )
                }
                className="flex-1 cursor-pointer bg-pink-500 hover:bg-pink-600 text-white py-2 rounded"
              >
                Withdraw Fund
              </button>
            </div>
          </div>
        </div>

        {showBlockedRemarkPopUp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-sm p-5">

              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Block User
              </h3>

              <p className="text-sm text-gray-600 mb-3">
                Please provide a reason for blocking this user.
              </p>

              <textarea
                value={blockRemark}
                onChange={(e) => setBlockRemark(e.target.value)}
                placeholder="Enter blocking reason..."
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                rows={3}
              />

              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => {
                    setShowBlockedRemarkPopUp(false);
                    setBlockRemark('');
                  }}
                  className="px-4 py-1.5 text-sm rounded bg-gray-200 hover:bg-gray-300"
                >
                  Cancel
                </button>

                {/* <button
                  disabled={!blockRemark.trim()}
                  onClick={() => {
                    fetchData_obj.update_user_profile_status(
                      String(dataFrom_database_state?.userDetails?.profile?._id),
                      "status",
                      blockRemark
                    );

                    setShowBlockedRemarkPopUp(false);
                    setBlockRemark('');
                  }}
                  className={`px-4 py-1.5 text-sm rounded text-white ${
                    blockRemark.trim()
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-red-300 cursor-not-allowed"
                  }`}
                >
                  Block User
                </button> */}
                <button
                  disabled={!blockRemark.trim()}
                  onClick={() => {
                    fetchData_obj.update_user_profile_status(
                      String(dataFrom_database_state?.userDetails?.profile?._id),
                      "status",
                      blockRemark
                    );

                    setShowBlockedRemarkPopUp(false);
                    setBlockRemark('');
                  }}
                  className={`px-4 py-1.5 text-sm rounded text-white ${blockRemark.trim()
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-red-300 cursor-not-allowed"
                    }`}
                >
                  Block User
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right Info */}
        <div className="lg:col-span-2 w-full bg-white p-4 md:p-6 rounded-lg shadow">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Full Name:</strong>{" "}
              {dataFrom_database_state?.userDetails?.profile?.user_name}
            </div>
            <div>
              <strong>Mobile:</strong>{" "}
              {dataFrom_database_state?.userDetails?.profile?.mobile}
            </div>
            <div>
              <strong>Refer Code:</strong>{" "}
              {dataFrom_database_state?.userDetails?.profile?.my_code || "N/A"}
            </div>
            <div>
              <strong>Creation Date:</strong>{" "}
              {dataFrom_database_state?.userDetails?.profile?.insert_date ||
                "N/A"}
            </div>
            <div>
              <strong>Last Seen:</strong>{" "}
              {dataFrom_database_state?.userDetails?.profile?.last_update ||
                "N/A"}
            </div>
          </div>

          {/* Deposit & Withdraw */}
          <div className="mt-6">
            <h3 className="text-md font-semibold mb-3 text-gray-700">
              Transactions
            </h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-600">Total Deposit</p>
                <p className="text-xl font-bold text-green-600">
                  {/* ₹{dataFrom_database_state?.userDetails?.profile?.total_deposit ?? 0} */}
                  ₹{transactionSummary?.totalDeposit}
                </p>
              </div>
              <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-600">Total Withdraw</p>
                <p className="text-xl font-bold text-red-600">
                  {/* ₹{dataFrom_database_state?.userDetails?.profile?.total_withdraw ?? 0} */}
                  ₹{transactionSummary?.totalWithdrawal}
                </p>
              </div>
            </div>

            {/* Difference */}
            {(() => {
              const deposit = Number(transactionSummary?.totalDeposit ?? 0);
              const withdraw = Number(transactionSummary?.totalWithdrawal ?? 0);
              const diff = deposit - withdraw;
              const isNegative = diff < 0;
              return (
                <div className="mt-4 p-4 border border-gray-300 rounded-lg bg-gray-50 text-center">
                  <p className="text-sm text-gray-600">Difference</p>
                  <p
                    className={`text-xl font-bold ${isNegative ? "text-red-600" : "text-green-600"
                      }`}
                  >
                    ₹{diff}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <strong>Bank Name:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.bank_name || "N/A"}
          </div>
          <div>
            <strong>Branch Address:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.branch_address || "N/A"}
          </div>
          <div>
            <strong>IFSC Code:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.ifsc_code || "N/A"}
          </div>
          <div>
            <strong>A/C Holder Name:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.ac_holder_name || "N/A"}
          </div>
          <div>
            <strong>A/C Number:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.ac_number || "N/A"}
          </div>
          <div>
            <strong>Phone No.:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.phone_pay_number || "N/A"}
          </div>
          <div>
            <strong>Google Pay No.:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.google_pay_number || "N/A"}
          </div>
          <div>
            <strong>Paytm No.:</strong>{" "}
            {dataFrom_database_state?.userDetails?.payment_information
              ?.paytm_number || "N/A"}
          </div>
        </div>
      </div>

      {/* Refer History */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">Refer History List</div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.referDetails.length}
              onChange={(e) => options_select_handler(e, "referDetails")}
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.referDetails.searchValue}
              onChange={(e) => searchValue_handler(e, "referDetails")}
              placeholder="Search user..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {["S.No", "Refer To", "Bonus", "Register At"].map(
                  (label, i) => (
                    <th
                      key={i}
                      className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "S.No"
                        ? "cursor-pointer hover:bg-gray-50"
                        : ""
                        }`}
                      onClick={
                        label !== "S.No"
                          ? () => orderDir_handler(i, "referDetails")
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {label !== "S.No" &&
                          (showEntries_state?.referDetails.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          ))}
                      </div>
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {customLoader_state?.referDetails ? (
                dataFrom_database_state?.referDetails?.data?.length > 0 ? (
                  dataFrom_database_state.referDetails.data.map(
                    (v: any, i: number) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 border-t border-gray-200"
                      >
                        <td className="px-2 py-2 border border-gray-300">
                          {i + 1}
                        </td>
                        <td className="px-2 py-2 border border-gray-300">
                          {v.refer_to || "-"}
                        </td>
                        <td className="px-2 py-2 border border-gray-300">
                          ₹{v.bonus?.toFixed(2) || "0.00"}
                        </td>
                        <td className="px-2 py-2 border border-gray-300">
                          {v.insert_date ? v.insert_date : "-"}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center border border-gray-300 py-4 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {dataFrom_database_state?.referDetails?.recordsFiltered >
          dataFrom_database_state?.referDetails?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.referDetails?.recordsFiltered
              }
              limit={dataFrom_database_state?.referDetails?.limit}
              totalPages={(function () {
                let length = dataFrom_database_state?.referDetails?.limit;
                let totalRecords =
                  dataFrom_database_state?.referDetails?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state.referDetails}
              property_name="referDetails"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>

      {/* Add Fund */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">Add Fund Request List</div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.fund_request_auto_deposit_history.length}
              onChange={(e) =>
                options_select_handler(e, "fund_request_auto_deposit_history")
              }
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={
                showEntries_state.fund_request_auto_deposit_history.searchValue
              }
              onChange={(e) =>
                searchValue_handler(e, "fund_request_auto_deposit_history")
              }
              placeholder="Search user..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Amount",
                  "Request No.",
                  "payment_method",
                  "UTR No.",
                  "Reject Remark",
                  // "Payment Receipt",
                  "Deposit Type",
                  "Date",
                  "Status",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${label === "S.No" || label === "Action"
                      ? ""
                      : "cursor-pointer min-w-[120px]"
                      }`}
                    onClick={
                      label !== "S.No" && label !== "Action"
                        ? () =>
                          orderDir_handler(
                            i,
                            "fund_request_auto_deposit_history"
                          )
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}{" "}
                      {label !== "S.No" &&
                        label !== "Action" &&
                        (showEntries_state?.fund_request_auto_deposit_history
                          .order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state.fund_request_auto_deposit_history ? (
                dataFrom_database_state?.fund_request_auto_deposit_history?.data
                  ?.length > 0 ? (
                  dataFrom_database_state.fund_request_auto_deposit_history.data.map(
                    (user, index) => (
                      <tr key={user._id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-2.5 py-3">
                          {index + 1}
                        </td>
                        <td className="select-text border border-gray-200 px-2.5 py-3">
                          {user.amount}
                        </td>
                        <td className="select-text border min-w-32 border-gray-200 px-2.5 py-3">
                          {user.tx_request_number}
                        </td>
                        <td className="select-text border min-w-32 border-gray-200 px-2.5 py-3">
                          {user.payment_method}
                        </td>
                        <td className="select-text border border-gray-200 px-2.5 py-3">
                          {user.txn_ref}
                        </td>
                        <td className="select-text border border-gray-200 px-2.5 py-3">
                          {user.reject_remark || "-"}
                        </td>
                        {/* <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3">
                          {user.receipt_url ? (
                            <img
                              src={`http://localhost:5763/uploads/fund-request-receipt/${user.receipt_url}`}
                              alt="txn"
                              className="w-8 h-8 rounded"
                              onClick={() => {
                                showReceipt(
                                  `http://localhost:5763/uploads/fund-request-receipt/${user.receipt_url}`,
                                  user.txnId
                                );
                              }}
                            />
                          ) : (
                            "-"
                          )}
                        </td> */}
                        <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3">
                          {user.deposit_type === 0 ? "Manual" : "Auto"}
                        </td>
                        <td className="select-text border min-w-44 border-gray-200 px-2.5 py-3">
                          {user.insert_date}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {user.fund_status === 0 && (
                            <span className="text-indigo-600 font-bold px-2 py-1 rounded text-xs">
                              Pending
                            </span>
                          )}
                          {user.fund_status === 1 && (
                            <span className="text-green-600 font-bold px-2 py-1 rounded text-xs">
                              Accepted
                            </span>
                          )}
                          {user.fund_status === 2 && (
                            <span className="text-red-600 font-bold px-2 py-1 rounded text-xs">
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          <div className="flex space-x-2">
                            <button
                              disabled={user.fund_status !== 0}
                              onClick={() =>
                                fetchData_obj.userAddDeposit_req_fund(
                                  user._id,
                                  0
                                )
                              }
                              className={`border px-2 py-1 rounded text-xs ${user.fund_status !== 0
                                ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "border-green-500 text-green-500 hover:bg-green-100 cursor-pointer"
                                }`}
                            >
                              Accept
                            </button>

                            <button
                              disabled={
                                user.fund_status !== 0 || user.fund_status !== 2
                              }
                              onClick={() =>
                                fetchData_obj.userAddDeposit_req_fund(
                                  user._id,
                                  1
                                )
                              }
                              className={`border px-2 py-1 rounded text-xs ${user.fund_status !== 0 || user.fund_status == 2
                                ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "border-yellow-500 text-yellow-500 hover:bg-yellow-100 cursor-pointer"
                                }`}
                            >
                              Reject
                            </button>

                            <button
                              disabled={user.isAction !== 1}
                              onClick={() =>
                                fetchData_obj.userAddDeposit_req_fund(
                                  user._id,
                                  2
                                )
                              }
                              className={`border px-2 py-1 rounded text-xs ${user.fund_status == 1
                                ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "border-red-500 text-red-500 hover:bg-red-100 cursor-pointer"
                                }`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={11}
                      className="text-center border border-gray-300 py-4 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={11} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {dataFrom_database_state?.fund_request_auto_deposit_history
          ?.recordsFiltered >
          dataFrom_database_state?.fund_request_auto_deposit_history?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.fund_request_auto_deposit_history
                  ?.recordsFiltered
              }
              limit={
                dataFrom_database_state?.fund_request_auto_deposit_history?.limit
              }
              totalPages={(function () {
                let length =
                  dataFrom_database_state?.fund_request_auto_deposit_history
                    ?.limit;
                let totalRecords =
                  dataFrom_database_state?.fund_request_auto_deposit_history
                    ?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={
                currentPage_state.fund_request_auto_deposit_history
              }
              property_name="fund_request_auto_deposit_history"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>

      {/* Withdraw Fund */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">
          Withdraw Fund Request List
        </div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.withdrawal_history.length}
              onChange={(e) => options_select_handler(e, "withdrawal_history")}
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.withdrawal_history.searchValue}
              onChange={(e) => searchValue_handler(e, "withdrawal_history")}
              placeholder="Search user..."
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Amount",
                  "Request No.",
                  "payment_method",
                  "Remark",
                  "Payment Receipt",
                  "Withdraw Type",
                  "Date",
                  "Status",
                  "View",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "S.No" ? "cursor-pointer hover:bg-gray-50" : ""
                      }`}
                    onClick={
                      label !== "S.No" && label !== "Action"
                        ? () => orderDir_handler(i, "withdrawal_history")
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {label !== "S.No" &&
                        label !== "Action" &&
                        (showEntries_state?.withdrawal_history.order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state?.withdrawal_history ? (
                dataFrom_database_state?.withdrawal_history?.data?.length >
                  0 ? (
                  dataFrom_database_state?.withdrawal_history?.data?.map(
                    (user: any, i: number) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 border-t border-gray-200"
                      >
                        <td className="border border-gray-200 px-2.5 py-3">
                          {i + 1}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {user.request_status === 0 &&
                            Number(user.amount || 0) >
                            Number(user.wallet_balance || 0) && (
                              <p className="text-red-600 bg-red-50 border border-red-300 rounded-md px-2 text-[9px] mb-1 font-semibold w-fit">
                                - ₹
                                {(
                                  Number(user.amount) -
                                  Number(user.wallet_balance)
                                ).toFixed(2)}
                              </p>
                            )}
                          <p>₹{Number(user.amount || 0).toFixed(2)}</p>
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {user.tx_request_number}
                        </td>
                        <td className="border min-w-44 border-gray-200 px-2.5 py-3">
                          {user.payment_method}
                        </td>
                        <td className="border min-w-44 border-gray-200 px-2.5 py-3">
                          {user?.remark ? user?.remark : "-"}
                        </td>
                        <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3">
                          {user.receipt_url ? (
                            <a
                              href={user.receipt_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={user.receipt_url}
                                alt="receipt"
                                className="h-12 rounded border"
                              />
                            </a>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3">
                          {user.withdraw_type === 0 ? "Manual" : "Auto"}
                        </td>
                        <td className="border min-w-44 border-gray-200 px-2.5 py-3">
                          {user.insert_date}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {user.fund_status === 0 && (
                            <span className="text-indigo-600 font-bold px-2 py-1 rounded text-xs">
                              Pending
                            </span>
                          )}
                          {user.fund_status === 1 && (
                            <span className="text-green-600 font-bold px-2 py-1 rounded text-xs">
                              Accepted
                            </span>
                          )}
                          {user.fund_status === 2 && (
                            <span className="text-red-600 font-bold px-2 py-1 rounded text-xs">
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          <button
                            onClick={() =>
                              withdrawal_history_eye_view_handler(user._id)
                            }
                            className="text-blue-500 cursor-pointer hover:text-blue-700"
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          <div className="flex space-x-2">
                            <button
                              disabled={
                                user.isAction === 0 ||
                                user.withdraw_type === 1 ||
                                Number(user.request_amount || 0) >
                                Number(user.wallet_balance || 0)
                              }
                              onClick={() =>
                                fetchData_obj.userWithdraw_req_fund(user._id, 0)
                              }
                              className={`border px-2 py-1 rounded text-xs ${user.isAction === 0 ||
                                user.withdraw_type === 1 ||
                                Number(user.request_amount || 0) >
                                Number(user.wallet_balance || 0)
                                ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "border-green-500 text-green-500 hover:bg-green-100 cursor-pointer"
                                }`}
                            >
                              Accept
                            </button>
                            <button
                              disabled={
                                user.isAction === 0 || user.withdraw_type === 1
                              }
                              onClick={() =>
                                fetchData_obj.userWithdraw_req_fund(user._id, 1)
                              }
                              className={`border px-2 py-1 rounded text-xs ${user.isAction === 0 || user.withdraw_type === 1
                                ? "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                                : "border-yellow-500 text-yellow-500 hover:bg-yellow-100 cursor-pointer"
                                }`}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={11}
                      className="text-center border border-gray-300 py-4 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={11} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {dataFrom_database_state?.withdrawal_history?.recordsFiltered >
          dataFrom_database_state?.withdrawal_history?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.withdrawal_history?.recordsFiltered
              }
              limit={dataFrom_database_state?.withdrawal_history?.limit}
              totalPages={(function () {
                let length = dataFrom_database_state?.withdrawal_history?.limit;
                let totalRecords =
                  dataFrom_database_state?.withdrawal_history?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state.withdrawal_history}
              property_name="withdrawal_history"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>

      {/* Bid History */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">Bid History</div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.bidHistoryData.length}
              onChange={(e) => options_select_handler(e, "bidHistoryData")}
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.bidHistoryData.searchValue}
              onChange={(e) => searchValue_handler(e, "bidHistoryData")}
              placeholder="Search user..."
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Game Name",
                  "Game Type",
                  "Session",
                  "Digits",
                  "Close Digits",
                  "Points",
                  "Date",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "S.No" ? "cursor-pointer hover:bg-gray-50" : ""
                      }`}
                    onClick={
                      label !== "S.No" && label !== "Action"
                        ? () => orderDir_handler(i, "bidHistoryData")
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {label !== "S.No" &&
                        label !== "Action" &&
                        (showEntries_state?.bidHistoryData.order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state?.bidHistoryData ? (
                dataFrom_database_state?.bidHistoryData?.data?.length > 0 ? (
                  dataFrom_database_state?.bidHistoryData?.data?.map(
                    (v: any, i: number) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 border-t border-gray-200"
                      >
                        <td className="px-2 py-2 border border-gray-300">
                          {i + 1}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.game_name || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.pana || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.session || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.digits || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.closedigits || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          ₹{v?.points || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.insert_date || "-"}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="text-center border border-gray-300 py-6 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {dataFrom_database_state?.bidHistoryData?.recordsFiltered >
          dataFrom_database_state?.bidHistoryData?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.bidHistoryData?.recordsFiltered
              }
              limit={dataFrom_database_state?.bidHistoryData?.limit}
              totalPages={(function () {
                let length = dataFrom_database_state?.bidHistoryData?.limit;
                let totalRecords =
                  dataFrom_database_state?.bidHistoryData?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state.bidHistoryData}
              property_name="bidHistoryData"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>

      {/* Wallet Transactions */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">
          Wallet Transaction History
        </div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.wallet_transaction_history.length}
              onChange={(e) =>
                options_select_handler(e, "wallet_transaction_history")
              }
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.wallet_transaction_history.searchValue}
              onChange={(e) =>
                searchValue_handler(e, "wallet_transaction_history")
              }
              placeholder="Search user..."
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Before Wallet",
                  "Amount",
                  "After Wallet",
                  "Transaction Note",
                  "Remark",
                  "Date",
                  "Tx Req. No.",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "S.No" ? "cursor-pointer hover:bg-gray-50" : ""
                      }`}
                    onClick={
                      label !== "S.No"
                        ? () =>
                          orderDir_handler(i, "wallet_transaction_history")
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {label !== "S.No" &&
                        (showEntries_state?.wallet_transaction_history.order ===
                          1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state?.wallet_transaction_history ? (
                dataFrom_database_state?.wallet_transaction_history?.data
                  ?.length > 0 ? (
                  dataFrom_database_state?.wallet_transaction_history?.data?.map(
                    (v: any, i: number) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 border-t border-gray-200"
                      >
                        <td className="px-2 py-2 border border-gray-300">
                          {i + 1}
                        </td>
                        <td className="px-2 py-2 border border-gray-300">
                          ₹{v?.before_wallet || 0}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          ₹{v?.amount || "-"}
                        </td>
                        <td className="px-2 py-2 border border-gray-300">
                          ₹{v?.transaction_type == 1 ? v?.before_wallet + v?.amount : v?.before_wallet - v?.amount}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          {v?.transaction_note || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          {v?.transfer_note || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.insert_date || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.tx_request_number || "-"}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center border border-gray-300 py-6 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {dataFrom_database_state?.wallet_transaction_history?.recordsFiltered >
          dataFrom_database_state?.wallet_transaction_history?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.wallet_transaction_history
                  ?.recordsFiltered
              }
              limit={dataFrom_database_state?.wallet_transaction_history?.limit}
              totalPages={(function () {
                let length =
                  dataFrom_database_state?.wallet_transaction_history?.limit;
                let totalRecords =
                  dataFrom_database_state?.wallet_transaction_history
                    ?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state.wallet_transaction_history}
              property_name="wallet_transaction_history"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>

      {/* Winning History */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="text-sm font-semibold mb-2">Winning History Report</div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.winning_history_report.length}
              onChange={(e) =>
                options_select_handler(e, "winning_history_report")
              }
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={showEntries_state.winning_history_report.searchValue}
              onChange={(e) => searchValue_handler(e, "winning_history_report")}
              placeholder="Search user..."
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Amount",
                  "Game Name",
                  "Game type",
                  "Session",
                  "Tx Id",
                  "Tx Date",
                ].map((label, i) => {
                  // True only if NOT "S.No" AND NOT "Game type"
                  const isSortable =
                    label !== "S.No" &&
                    label !== "Game type" &&
                    label !== "Session";

                  return (
                    <th
                      key={i}
                      className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${isSortable ? "cursor-pointer hover:bg-gray-50" : ""
                        }`}
                      onClick={
                        isSortable
                          ? () => orderDir_handler(i, "winning_history_report")
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {isSortable &&
                          (showEntries_state?.winning_history_report.order ===
                            1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          ))}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {customLoader_state?.winning_history_report ? (
                dataFrom_database_state?.winning_history_report?.data?.length >
                  0 ? (
                  dataFrom_database_state?.winning_history_report?.data?.map(
                    (v: any, i: number) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 border-t border-gray-200"
                      >
                        <td className="px-2 py-2 border border-gray-300">
                          {i + 1}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          ₹{v?.points || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          {v?.game_name || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          {v?.pana || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300">
                          {v?.session || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.bid_tx_id || "-"}
                        </td>

                        <td className="px-2 py-2 border border-gray-300 min-w-36">
                          {v?.insert_date || "-"}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center border border-gray-300 py-6 text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    <CustomLoader height="500px" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Popup for approval */}
        {showApprovePopup && (
          <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
            <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Approve Request
              </h2>

              <p className="text-gray-600 text-sm mb-4">
                Please Enter the reference No
              </p>
              {err.state ? (
                <p className="text-sm  text-red-600">{err.msg}, try again!</p>
              ) : (
                <p></p>
              )}
              <input
                type="text"
                placeholder="Enter Reference"
                value={approveRefNo}
                onChange={(e) => setApproveRefNo(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />

              <div className="flex justify-end space-x-3">
                <button
                  className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                  onClick={() => {
                    setShowApprovePopup(false);
                    seterr((prev: any) => ({
                      ...prev,
                      state: false,
                      msg: "",
                    }));
                  }}
                >
                  Cancel
                </button>

                <button
                  className={`px-4 py-2 rounded-lg text-white transition 
                  ${approveRefNo === ""
                      ? "bg-green-300 cursor-not-allowed"
                      : "bg-green-500 hover:bg-green-600"
                    }`}
                  disabled={approveRefNo === ""}
                  onClick={() => {
                    // alert(parms.id)
                    if (approveRefNo !== "") {
                      handleApprove(parms.id, approveRefNo);
                    }
                  }}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* {showImagePopup && (
          //image drag to pan

          <div className="imagebox fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 flex flex-col">
              <div className="flex justify-between items-center mb-4 pb-3 border-b">
                <h2 className="text-xl font-semibold text-gray-800">
                  Current Id - {approveRefNo}
                </h2>
                <button
                  onClick={() => {
                    SetshowImagePopup(false);
                    setApproveRefNo("");
                  }}
                  className="text-gray-500 hover:text-gray-700 text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  ×
                </button>
              </div>

              <div className="flex-1 flex flex-col">
                <div className="flex justify-center gap-3 mb-4">
                  <button
                    onClick={() => setZoom((prev) => Math.min(prev + 0.2, 3))}
                    className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    Zoom In
                  </button>
                  <button
                    onClick={() => setZoom((prev) => Math.max(prev - 0.2, 1))}
                    className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:gray-600 transition-colors text-sm"
                  >
                    Zoom Out
                  </button>
                  <button
                    onClick={() => {
                      setZoom(1);
                      setPosition({ x: 0, y: 0 });
                    }}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                  >
                    Reset
                  </button>
                </div>

                <div className="flex-1 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center cursor-move">
                  <div
                    className="w-full h-full flex items-center justify-center overflow-hidden"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    <img
                      ref={imageRef}
                      src={imgurl}
                      alt="Transaction Receipt"
                      className="max-w-full max-h-[500PX] transition-transform duration-200"
                      style={{
                        transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
                        cursor: zoom > 1 ? "grab" : "default",
                      }}
                    />
                  </div>
                </div>

                <div className="text-center mt-3 text-sm text-gray-600">
                  Zoom: {Math.round(zoom * 100)}% {zoom > 1 && "• Drag to pan"}
                </div>
              </div>
            </div>
          </div>
        )} */}

        {/* Pagination */}
        {dataFrom_database_state?.winning_history_report?.recordsFiltered >
          dataFrom_database_state?.winning_history_report?.limit && (
            <Pagination
              recordsFiltered={
                dataFrom_database_state?.winning_history_report?.recordsFiltered
              }
              limit={dataFrom_database_state?.winning_history_report?.limit}
              totalPages={(function () {
                let length =
                  dataFrom_database_state?.winning_history_report?.limit;
                let totalRecords =
                  dataFrom_database_state?.winning_history_report
                    ?.recordsFiltered;
                let totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state.winning_history_report}
              property_name="winning_history_report"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
      </div>
    </div>
  );
};

export default UserProfile;
