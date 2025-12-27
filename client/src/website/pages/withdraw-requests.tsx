import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Pagination from "../components/pagination";
import AxiosHandle from "../utils/axiosHandle";
import Swal from "sweetalert2";
import Success_top_right_message from "../utils/success_top_right_message";
import { ChevronDown, ChevronUp } from "lucide-react";

interface TransactionSummary {
  totalDeposit: number;
  totalWithdrawal: number;
  netBalance: number;
}

interface WithdrawRequest {
  _id: string;
  amount: number;
  tx_request_number: string;
  ac_holder_name: string;
  ac_number: number;
  ifsc_code: number;
  fund_payment_receipt: string;
  fund_status: number;
  insert_date: string;
  isAction: number;
  mobile: string;
  payment_method: number;
  receipt_url: string;
  remark: string;
  transactionSummary: TransactionSummary;
  userDB_id: string;
  user_name: string;
  wallet_balance: number;
  withdraw_type: number;
}

type ApiListResponse = {
  success: boolean;
  data: WithdrawRequest[];
  recordsFiltered: number;
  limit: number;
  msg?: string;
  page_not_allowed_error_msg: string;
};

const WithdrawRequests: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [paymentModel, showPaymentModel] = useState<boolean>(false);
  const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({ withdraw: 1 });

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: -1,
    order: -1,
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    data: [],
    recordsFiltered: 0,
    limit: 10,
  });

  const [selectedStatus, setSelectedStatus] = useState<string>("Completed");

  const urlStatus = searchParams.get("status");
  if (urlStatus && urlStatus !== selectedStatus) {
    setSelectedStatus(urlStatus);
  }

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [singleApprove, setSignleApprove] = useState<string>("");
  const [selectedPaymentType, setSelectedPaymentType] = useState<number>(0); // Changed to number
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoadingIds, setActionLoadingIds] = useState<Set<string>>(new Set());

  const statusMap: Record<number, string> = {
    0: "Pending",
    1: "Completed",
    2: "Failed",
    3: "Processing",
  };

  const statusTextToNumber: Record<string, number> = {
    "Pending": 0,
    "Processing": 3,
    "Completed": 1,
    "Failed": 2,
  };

  useEffect(() => {
    if (urlStatus !== selectedStatus) {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set("status", selectedStatus);
      setSearchParams(newSearchParams);
    }
  }, [selectedStatus, searchParams, setSearchParams, urlStatus]);

  useEffect(() => {
    if (urlStatus && urlStatus !== selectedStatus) {
      setSelectedStatus(urlStatus);
      setCurrentPage_state({ withdraw: 1 });
    }
  }, [urlStatus, selectedStatus]);

  const addActionLoading = (id: string) =>
    setActionLoadingIds((prev) => new Set(Array.from(prev).concat(id)));
  const removeActionLoading = (id: string) =>
    setActionLoadingIds((prev) => {
      const s = new Set(prev);
      s.delete(id);
      return s;
    });

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const { length, fieldIndex, order, searchValue } = showEntries_state;
      const page = currentPage_state.withdraw || 1;

      const payload = {
        start: (page - 1) * length,
        length: length,
        searchValue: searchValue,
        fieldIndex: fieldIndex !== -1 ? fieldIndex : 0,
        order: order !== -1 ? order : -1,
        fund_status: selectedStatus ? statusTextToNumber[selectedStatus] : null,
        accessing: "12"
      };

      const res: ApiListResponse = await axiosHandle.post("admin/get-dashboard-withdraw-report-details", payload, "withdraw requests");
      console.log("🚀 ~ fetchList ~ res:", res)

      if (res && res?.success) {
        setCompleteData_state({
          data: Array.isArray(res.data) ? res.data : [],
          recordsFiltered: res.recordsFiltered || 0,
          limit: res.limit || length,
        });
        setSelectedIds([]);
      } else {
        Swal.fire("Failed", (res as any)?.msg || (res as any)?.page_not_allowed_error_msg || "Failed to fetch withdraw requests", "error");
      }


    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong while fetching", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleShowEntriesChange = (field: string, value: any) => {
    setShowEntries_state((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSearchChange = (value: string) => {
    setShowEntries_state((prev) => ({
      ...prev,
      searchValue: value,
    }));
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    setSelectedIds([]);
    setCurrentPage_state({ withdraw: 1 });

    const newSearchParams = new URLSearchParams();
    newSearchParams.set("status", status);
    setSearchParams(newSearchParams);
  };

  useEffect(() => {
    setCurrentPage_state((prev) => ({ ...prev, withdraw: 1 }));
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedStatus,
    showEntries_state.length,
    showEntries_state.fieldIndex,
    showEntries_state.order,
    showEntries_state.searchValue,
  ]);

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage_state.withdraw]);

  const paginatedData = completeData_state.data;
  const start = (currentPage_state.withdraw - 1) * (completeData_state.limit || showEntries_state.length);

  const isAllVisibleSelected = paginatedData.length > 0 && paginatedData.every((r: WithdrawRequest) => selectedIds.includes(r._id));

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = paginatedData.map((r: WithdrawRequest) => r._id);
    setSelectedIds((prev) => {
      if (isAllVisibleSelected) {
        return prev.filter((id) => !visibleIds.includes(id));
      } else {
        const set = new Set(prev);
        visibleIds.forEach((id: any) => set.add(id));
        return Array.from(set);
      }
    });
  };

  const hasInsufficientBalance = (request: WithdrawRequest) => {
    return request.wallet_balance <= 0 || request.wallet_balance < request.amount;
  };

  // Unified approval function for both single and bulk
  const performApproval = async (ids: string[], isBulk: boolean = false) => {
    if (ids.length === 0) {
      Swal.fire("No selection", "Please select at least one request.", "info");
      return;
    }

    // Validate payment method for Processing status
    if (selectedStatus === "Processing" && selectedPaymentType === 0) {
      Swal.fire("Warning", "Please select a payment gateway", "warning");
      return;
    }

    const confirm = await Swal.fire({
      title: `Approve ${isBulk ? `${ids.length} Requests` : 'Request'}?`,
      text: `This withdraw request${isBulk ? 's' : ''} will approve using the ${selectedPaymentType === 1 ? 'Manual Payment' : selectedPaymentType === 7 ? 'DollarBazar Payout' : 'Proton Pay'}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Approve",
    });

    if (!confirm.isConfirmed) return;

    try {
      ids.forEach((id) => addActionLoading(id));

      const payload = {
        isBulk: isBulk,
        ids: isBulk ? ids : [],
        withdraw_reqDB_id: !isBulk ? ids[0] : undefined,
        action: 1, // Approve
        remark: "Request approved",
        payment_method: selectedPaymentType,
        accessing: "12"
      };

      const res = await axiosHandle.post("admin/approve-withdraw-request", payload, `withdraw approve`);

      if (res && res.success) {
        Success_top_right_message(res.msg ?? `Request${isBulk ? 's' : ''} approved`);

        if (isBulk) {
          await fetchList(); // Refresh for bulk
          setSelectedIds([]);
        } else {
          // Update single item in state
          setCompleteData_state((prev: any) => ({
            ...prev,
            data: prev.data.map((d: WithdrawRequest) =>
              d._id === ids[0] ? { ...d, fund_status: 1, payment_method: selectedPaymentType } : d
            ),
          }));
        }

        showPaymentModel(false);
        setSelectedPaymentType(0);
      } else {
        Swal.fire("Failed", (res as any)?.msg || "Approval failed", "error");
      }
    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      setActionLoadingIds(new Set());
    }
  };

  // Unified rejection function for both single and bulk
  const performRejection = async (ids: string[], isBulk: boolean = false) => {
    if (ids.length === 0) {
      Swal.fire("No selection", "Please select at least one request.", "info");
      return;
    }

    const { value: remark } = await Swal.fire({
      title: `Reason for rejection`,
      input: 'text',
      inputLabel: `Please provide a reason for rejecting ${isBulk ? `${ids.length} request(s)` : 'this request'}`,
      inputPlaceholder: 'Enter reason...',
      showCancelButton: true,
      confirmButtonText: "Confirm Rejection",
      cancelButtonText: "Cancel",
      inputValidator: (value) => {
        if (!value) {
          return 'Please provide a reason for rejection';
        }
        return null;
      }
    });

    if (!remark) return;

    try {
      ids.forEach((id) => addActionLoading(id));

      const payload = {
        isBulk: isBulk,
        ids: isBulk ? ids : [],
        withdraw_reqDB_id: !isBulk ? ids[0] : undefined,
        action: 2, // Reject
        remark: remark,
        accessing: "12"
      };

      const res = await axiosHandle.post("admin/approve-withdraw-request", payload, `withdraw reject`);

      if (res && res.success) {
        Success_top_right_message(res.msg ?? `Request${isBulk ? 's' : ''} rejected`);

        if (isBulk) {
          await fetchList();
          setSelectedIds([]);
        } else {
          setCompleteData_state((prev: any) => ({
            ...prev,
            data: prev.data.map((d: WithdrawRequest) =>
              d._id === ids[0] ? { ...d, fund_status: 2 } : d
            ),
          }));
        }
      } else {
        Swal.fire("Failed", (res as any)?.msg || "Rejection failed", "error");
      }
    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      setActionLoadingIds(new Set());
    }
  };

  // Simplified action handlers
  const handleSingleApprove = (id: string) => {
    setSignleApprove(id);
    showPaymentModel(true);
  };

  const executeSingleApprove = () => {
    if (!singleApprove) return;
    performApproval([singleApprove], false);
  };

  const handleBulkApprove = () => {
    performApproval(selectedIds, true);
  };

  const handleSingleReject = (id: string) => {
    performRejection([id], false);
  };

  const handleBulkReject = () => {
    performRejection(selectedIds, true);
  };

  const reprocessRequest = async (id: string) => {
    const confirm = await Swal.fire({
      title: "Reprocess Request?",
      text: "This will move the failed request back to processing status.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, reprocess",
    });

    if (!confirm.isConfirmed) return;

    try {
      addActionLoading(id);

      const payload = {
        withdraw_reqDB_id: id,
        accessing: "12"
      };

      const res = await axiosHandle.post("admin/reprocess-withdraw-request", payload, "reprocess request");

      if (res && res.success) {
        Success_top_right_message(res.msg ?? "Request moved to processing");
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: prev.data.map((d: WithdrawRequest) =>
            d._id === id ? { ...d, fund_status: 3 } : d
          ),
        }));
      } else {
        Swal.fire("Failed", (res as any)?.msg || "Reprocess failed", "error");
      }
    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      removeActionLoading(id);
    }
  };

  const reprocessBulkRequests = async () => {
    if (selectedIds.length === 0) {
      return Swal.fire("No selection", "Please select at least one failed request to reprocess.", "info");
    }

    const confirm = await Swal.fire({
      title: "Reprocess Selected Requests?",
      text: `This will move ${selectedIds.length} failed requests back to processing status.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, reprocess all",
    });

    if (!confirm.isConfirmed) return;

    try {
      selectedIds.forEach((id) => addActionLoading(id));

      const payload = {
        ids: selectedIds,
        accessing: "12"
      };

      const res = await axiosHandle.post("admin/reprocess-withdraw-request", payload, "bulk reprocess");

      if (res && res.success) {
        Success_top_right_message(res.msg ?? `${selectedIds.length} requests moved to processing`);
        await fetchList();
        setSelectedIds([]);
      } else {
        Swal.fire("Failed", (res as any)?.msg || "Bulk reprocess failed", "error");
      }
    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      setActionLoadingIds(new Set());
    }
  };

  const moveToProcessing = async (withdraw_reqDB_id: string) => {
    const confirm = await Swal.fire({
      title: "Move to Processing?",
      text: "This will move the request from Pending to Processing.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, move",
    });
    if (!confirm.isConfirmed) return;

    try {
      addActionLoading(withdraw_reqDB_id);

      let payload: any = {
        ids: selectedIds,
        action: 3,
        accessing: "12",
      };

      if (selectedIds.length === 0) {
        payload.withdraw_reqDB_id = withdraw_reqDB_id;
      }

      const res = await axiosHandle.post("admin/move-withdraw-processing", payload, "move to processing");
      if (res && res.success) {
        Success_top_right_message(res.msg ?? "Moved to Processing");
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: prev.data.map((d: WithdrawRequest) =>
            d._id === withdraw_reqDB_id ? { ...d, fund_status: 3 } : d
          ),
        }));

        fetchList();

      } else {
        Swal.fire("Failed", (res as any)?.msg || "Action failed", "error");
      }
    } catch (err: any) {
      Swal.fire("Error", err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      removeActionLoading(withdraw_reqDB_id);
    }
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setSelectedPaymentType(0);
  };

  // const viewReceipt = (receiptUrl: string | null) => {
  //   if (!receiptUrl) {
  //     Swal.fire("Info", "No receipt available for this request.", "info");
  //     return;
  //   }
  //   window.open(receiptUrl, "_blank");
  // };

  const showDeleteAlert = () => {
    Swal.fire("Info", "Delete functionality is still under development.", "info");
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        {/* Status Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {["Pending", "Processing", "Completed", "Failed"].map((status) => (
            <button
              key={status}
              onClick={() => {
                handleStatusChange(status);
                setCurrentPage_state({ withdraw: 1 });
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors 
                ${selectedStatus === status ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Payment type selection for Processing status */}
        {selectedStatus === "Processing" && selectedIds.length > 0 && (
          <div className="bg-blue-50 p-3 rounded-md mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="text-sm text-blue-700 font-medium">
              {selectedIds.length} {selectedIds.length > 1 ? 'requests' : 'request'} selected
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedPaymentType}
                onChange={(e) => setSelectedPaymentType(Number(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={0}>Select Payment Gateway</option>
                <option value={1}>Manual Payment</option>
                <option value={7}>DollarBazar Payout</option>
                <option value={8}>Proton Payout</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleBulkApprove}
                disabled={selectedPaymentType === 0}
                className={`px-3 py-1 rounded text-sm text-white ${selectedPaymentType === 0 ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"}`}
              >
                Approve Selected
              </button>

              <button
                onClick={handleBulkReject}
                className="px-3 py-1 rounded text-sm text-white bg-red-500 hover:bg-red-600"
              >
                Reject Selected
              </button>

              <button
                onClick={clearSelection}
                className="px-3 py-1 rounded text-sm text-gray-700 bg-gray-200 hover:bg-gray-300"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-4 gap-4">
          <h2 className="text-lg font-semibold text-gray-800">Withdraw - {selectedStatus}</h2>

          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-600">
              {selectedIds.length > 0 ? `${selectedIds.length} selected` : "No selection"}
            </div>

            {selectedIds.length > 0 && (
              <>
                {selectedStatus === "Pending" && (
                  <button
                    onClick={() => moveToProcessing("")}
                    className="px-3 py-1 rounded text-sm text-white bg-green-500 hover:bg-green-600"
                  >
                    Accept
                  </button>
                )}

                {selectedStatus === "Processing" && (
                  <>
                    <button
                      onClick={handleBulkApprove}
                      disabled={selectedPaymentType === 0}
                      className={`px-3 py-1 rounded text-sm text-white ${selectedPaymentType === 0 ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"}`}
                    >
                      Approve
                    </button>

                    <button
                      onClick={handleBulkReject}
                      className="px-3 py-1 rounded text-sm text-white bg-red-500 hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span>Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 mx-2"
              value={showEntries_state.length}
              onChange={(e) => {
                handleShowEntriesChange("length", Number(e.target.value));
                setCurrentPage_state({ withdraw: 1 });
              }}
            >
              {[5, 10, 20, 50].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <span>entries</span>
          </div>

          <div className="flex items-center">
            <input
              type="text"
              placeholder="Search here..."
              className="border border-gray-300 rounded px-2 py-1 text-sm w-40 sm:w-52"
              value={showEntries_state.searchValue}
              onChange={(e) => {
                handleSearchChange(e.target.value);
                setCurrentPage_state({ withdraw: 1 });
              }}
            />
          </div>
          {selectedStatus === "Failed" && selectedIds.length > 0 && (
            <button
              onClick={reprocessBulkRequests}
              className="px-3 py-1 rounded text-sm text-white bg-blue-500 hover:bg-blue-600"
            >
              Reprocess Selected ({selectedIds.length})
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {(selectedStatus === "Pending" || selectedStatus === "Processing" || selectedStatus === "Failed") && (
                  <th className="border border-gray-300 px-2 py-3 text-left w-10">
                    {paginatedData.length > 0 && (
                      <input type="checkbox" checked={isAllVisibleSelected} onChange={toggleSelectAllVisible} />
                    )}
                  </th>
                )}

                {[
                  "S. No.",
                  "User Name",
                  "Mobile",
                  "Account No.",
                  "Ifsc code",
                  "Amount",
                  "Status",
                  "Tx Number",
                  "Date",
                  "Payment Method",
                  // "Receipt",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["Amount", "Date"].includes(label)
                      ? "cursor-pointer min-w-[120px]"
                      : ""
                      }`}
                    onClick={
                      ["Amount", "Date"].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Amount", "Date"].includes(label) &&
                        (showEntries_state.fieldIndex === i ? (
                          showEntries_state.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )
                        ) : (
                          <ChevronDown size={16} className="opacity-30" />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} className="text-center py-6">
                    <div className="flex items-center justify-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length > 0 ? (
                paginatedData.map((t: WithdrawRequest, idx: number) => {
                  const isRowLoading = actionLoadingIds.has(t._id);
                  const isPending = t.fund_status === 0;
                  const isProcessing = t.fund_status === 3;
                  const isFailed = t.fund_status === 2;
                  const hasLowBalance = hasInsufficientBalance(t);

                  const hasTransactionSummary = t.transactionSummary &&
                    typeof t.transactionSummary.totalDeposit !== 'undefined' &&
                    typeof t.transactionSummary.totalWithdrawal !== 'undefined';

                  let balanceColorClass = "";
                  if (hasTransactionSummary) {
                    if (t.transactionSummary.totalDeposit > t.transactionSummary.totalWithdrawal) {
                      balanceColorClass = "bg-green-100 hover:bg-green-100";
                    } else if (t.transactionSummary.totalDeposit < t.transactionSummary.totalWithdrawal) {
                      balanceColorClass = "bg-red-100 hover:bg-red-100";
                    } else {
                      balanceColorClass = "bg-gray-100 hover:bg-gray-100";
                    }
                  }

                  return (
                    <tr key={t._id} className={balanceColorClass}>
                      {(selectedStatus === "Pending" || selectedStatus === "Processing" || selectedStatus === "Failed") && (
                        <td className="border border-gray-300 px-2.5 py-3">
                          {(isPending || isProcessing || isFailed) && !hasLowBalance && (
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(t._id)}
                              onChange={() => toggleSelectOne(t._id)}
                            />
                          )}
                        </td>
                      )}

                      <td className="border border-gray-300 px-2.5 py-3 text-center">{start + idx + 1}</td>
                      <td className="border border-gray-300 px-2.5 py-3 truncate">{t.user_name}</td>
                      <td className="border border-gray-300 px-2.5 py-3">{t.mobile}</td>
                      <td className="border border-gray-300 px-2.5 py-3">{t.ac_number}</td>
                      <td className="border border-gray-300 px-2.5 py-3">{t.ifsc_code}</td>
                      <td className="border border-gray-300 px-2.5 py-3 font-medium">₹{t?.amount}</td>
                      <td
                        className={`border border-gray-300 px-2.5 py-3 font-semibold text-center ${t.fund_status === 1 ? "text-green-600" :
                          t.fund_status === 2 ? "text-red-600" : "text-yellow-600"
                          }`}
                      >
                        <span>{t.payment_method == 1 ? "Manual " : t.payment_method == 7 ? "DBZ " : t.payment_method == 0 ? '' : ''}</span>{statusMap[t.fund_status]}
                      </td>
                      {/* <td className="border border-gray-300 px-2.5 py-3 font-medium">₹{t?.wallet_balance}</td> */}
                      <td className="border border-gray-300 px-2.5 py-3 truncate">{t.tx_request_number}</td>

                      <td className="border border-gray-300 px-2.5 py-3">{t.insert_date}</td>
                      <td className="border border-gray-300 px-2.5 py-3 truncate">{t.payment_method}</td>

                      <td className="border border-gray-300 px-2.5 py-3">
                        <div className="flex flex-wrap gap-1 justify-center">
                          {isPending && selectedStatus === "Pending" && hasLowBalance ? (
                            <span className="px-2 py-1 rounded text-xs text-white bg-red-500 hover:bg-red-600 font-medium">
                              Low Balance
                            </span>
                          ) : isPending && selectedStatus === "Pending" ? (
                            <>
                              <button
                                disabled={actionLoadingIds.has(t._id)}
                                onClick={() => moveToProcessing(t._id)}
                                className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                              >
                                {actionLoadingIds.has(t._id) ? "..." : "Accept"}
                              </button>

                              <button
                                onClick={() => handleSingleReject(t._id)}
                                disabled={isRowLoading}
                                className={`px-2 py-1 rounded text-xs text-white ${isRowLoading ? "bg-gray-300" : "bg-red-500 hover:bg-red-600"}`}
                              >
                                {isRowLoading ? "..." : "✗ Failed"}
                              </button>
                            </>
                          ) : isProcessing && selectedStatus === "Processing" ? (
                            <>
                              <button
                                onClick={() => handleSingleApprove(t._id)}
                                disabled={isRowLoading}
                                className={`px-2 py-1 rounded text-xs text-white ${isRowLoading ? "bg-gray-300" : "bg-green-500 hover:bg-green-600"}`}
                              >
                                {isRowLoading ? "..." : "✓ Approve"}
                              </button>

                              <button
                                onClick={() => handleSingleReject(t._id)}
                                disabled={isRowLoading}
                                className={`px-2 py-1 rounded text-xs text-white ${isRowLoading ? "bg-gray-300" : "bg-red-500 hover:bg-red-600"}`}
                              >
                                {isRowLoading ? "..." : "✗ Failed"}
                              </button>
                            </>
                          ) :
                            null}
                          {selectedStatus === "Failed" && selectedIds.length == 0 && (
                            <button
                              onClick={() => reprocessRequest(t._id)}
                              disabled={isRowLoading}
                              className={`px-2 py-1 rounded text-xs text-white ${isRowLoading ? "bg-gray-300" : "bg-blue-500 hover:bg-blue-600"
                                }`}
                            >
                              {isRowLoading ? "..." : "Reprocess"}
                            </button>
                          )}

                          <button
                            onClick={showDeleteAlert}
                            className="px-2 py-1 rounded text-xs bg-red-500 text-white hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="text-center py-6">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Payment Modal */}
        {paymentModel && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-gray-200 rounded-2xl shadow-2xl w-full max-w-lg p-6">
              <div className="flex justify-between items-center border-b pb-3 mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Select Payment Gateway
                </h2>
                <button
                  onClick={() => {
                    showPaymentModel(false);
                    setSelectedPaymentType(0);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700">
                    Payment Gateway:
                  </label>
                  <select
                    value={selectedPaymentType}
                    onChange={(e) => setSelectedPaymentType(Number(e.target.value))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={0}>Select Payment Gateway</option>
                    <option value={1}>Manual Payment</option>
                    <option value={7}>DollarBazar Payout</option>
                    <option value={8}>Proton Payout</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => {
                    showPaymentModel(false);
                    setSelectedPaymentType(0);
                  }}
                  className="px-4 py-2 rounded-lg text-sm text-gray-700 bg-gray-200 hover:bg-gray-300"
                >
                  Cancel
                </button>

                <button
                  onClick={executeSingleApprove}
                  disabled={selectedPaymentType === 0}
                  className={`px-4 py-2 rounded-lg text-sm text-white ${selectedPaymentType === 0 ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"}`}
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pagination */}
        {completeData_state.recordsFiltered > completeData_state.limit && (
          <Pagination
            recordsFiltered={completeData_state.recordsFiltered}
            limit={completeData_state.limit}
            totalPages={Math.ceil(completeData_state.recordsFiltered / completeData_state.limit)}
            currentPage_state={currentPage_state.withdraw}
            property_name="withdraw"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </div>
    </div>
  );
};

export default WithdrawRequests;