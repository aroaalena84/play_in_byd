import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../components/pagination";
import ExportButton from "../../components/ExportButton";
import AxiosHandle from "../../utils/axiosHandle";

interface AutoDepositRequest {
  id: number;
  mobile: string;
  username: string;
  amount: number;
  gateway: string;
  txnId: string;
  utr_no: string;
  status: "Pending" | "Approved" | "Rejected";
  date: string;
  backendId?: string;
  gateway_response?: any;
}

const statusMap = {
  0: "Pending",
  1: "Approved",
  2: "Rejected",
};

const AutoDepositRequests: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandler = new AxiosHandle(navigate);

  const today = new Date().toISOString().split("T")[0];

  const [showEntries, setShowEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Approved" | "Pending" | "Rejected">("All");
  const [dateRange, setDateRange] = useState({ from: today, to: today });
  const [data, setData] = useState<AutoDepositRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);
  const [refreshLoading, setRefreshLoading] = useState<string | null>(null);

  // Fetch AUTO data from API
  const fetchData = async () => {
    try {
      setLoading(true);
      const requestBody = {
        from: dateRange.from,
        to: dateRange.to,
        length: showEntries,
        start: (currentPage - 1) * showEntries,
        searchValue: search,
        ...(filterType !== "All" && {
          fund_status: filterType === "Pending" ? 0 : filterType === "Approved" ? 1 : 2,
        }),
        accessing: "7-4",
      };

      const response = await axiosHandler.post(
        "admin/auto-fund-request-list",
        requestBody,
        "AutoDepositRequests",
        "admin"
      );

      if (response && response.success) {
        const transformedData = response.data.map((item: any, index: number) => ({
          id: index + 1 + (currentPage - 1) * showEntries,
          mobile: item.mobile,
          username: item.user_name,
          amount: item.amount,
          gateway: item.payment_method || "Payment Gateway",
          txnId: item.tx_request_number || "-",
          utr_no: item.txn_ref || "-",
          status: statusMap[item.fund_status as keyof typeof statusMap] as "Pending" | "Approved" | "Rejected",
          date: item.insert_date,
          backendId: item._id,
          gateway_response: item.gateway_response,
        }));

        setData(transformedData);
        setTotalRecords(response.recordsFiltered);
      }
    } catch (error) {
      console.error("Error fetching auto deposit requests:", error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh transaction status from payment gateway
  const refreshTransactionStatus = async (transactionId: string) => {
    try {
      setRefreshLoading(transactionId);
      const response = await axiosHandler.post(
        "pg/refresh-pg-transaction",
        {
          transactionId: transactionId,
          accessing: "7-4",
        },
        "AutoDepositRequests",
        "admin"
      );

      if (response && response.success) {
        // Refresh the data to show updated status
        fetchData();
      }
    } catch (error) {
      console.error("Error refreshing transaction:", error);
    } finally {
      setRefreshLoading(null);
    }
  };

  // View gateway response details
  const viewGatewayResponse = (responseData: any) => {
    const responseText = JSON.stringify(responseData, null, 2);
    alert(`Gateway Response:\n\n${responseText}`);
  };

  useEffect(() => {
    fetchData();
  }, [showEntries, currentPage, search, filterType, dateRange]);

  const getStatusBadge = (status: string) => {
    const styles = {
      Pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
      Approved: "bg-green-100 text-green-800 border border-green-200",
      Rejected: "bg-red-100 text-red-800 border border-red-200"
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status}
      </span>
    );
  };

  const getGatewayBadge = (gateway: string) => {
    return (
      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-medium">
        {gateway}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      {/* Header with description */}
      <div className="bg-green-50 border-b border-green-200 p-4">
        <h1 className="text-lg font-semibold text-green-800">Auto PG Deposit Requests</h1>
        <p className="text-sm text-green-600 mt-1">
          These are payment gateway transactions. Status updates automatically via webhook/cronjob
        </p>
      </div>

      {/* Filters */}
      <div className="min-h-[50px] p-4 flex justify-between items-center gap-3">
        <div className="flex gap-3 items-center">
          <input
            type="date"
            className="border border-gray-300 px-2 py-1 text-sm rounded"
            value={dateRange.from}
            onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
          />
          <span className="text-sm text-gray-600">-</span>
          <input
            type="date"
            className="border border-gray-300 px-2 py-1 text-sm rounded"
            value={dateRange.to}
            onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
          />

          <select
            className="border border-gray-300 px-2 py-1 text-sm rounded"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
          >
            <option value="All">All Status</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="flex flex-col items-end gap-2">
          <ExportButton
            headers={[
              "ID", "Mobile", "Username", "Amount", "Gateway", 
              "Txn No", "UTR No", "Status", "Date", "Gateway Response"
            ]}
            rows={data.map(t => [
              t.id, t.mobile, t.username, t.amount, t.gateway,
              t.txnId, t.utr_no, t.status, t.date,
              t.gateway_response ? JSON.stringify(t.gateway_response) : "N/A"
            ])}
            fileName="Auto_PG_Deposit_Requests_Report"
          />

          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm rounded"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, mobile, txn, gateway..."
            />
          </div>
        </div>
      </div>

      {/* Show Entries */}
      <div className="flex items-center gap-2 mb-3 px-4">
        <span className="text-sm text-gray-600">Show</span>
        <select
          className="border border-gray-300 rounded px-2 py-1 text-sm"
          value={showEntries}
          onChange={(e) => setShowEntries(Number(e.target.value))}
        >
          {[5, 10, 20, 50].map(num => (
            <option key={num} value={num}>{num}</option>
          ))}
        </select>
        <span className="text-sm text-gray-600">entries</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              {[
                "ID", "Mobile", "Username", "Amount", "Gateway", 
                "Txn No", "UTR No", "Status", "Date", "Actions"
              ].map(h => (
                <th key={h} className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-6">
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
                  </div>
                </td>
              </tr>
            ) : data.length > 0 ? (
              data.map((t, i) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="border px-2.5 py-3">{i + 1}</td>
                  <td className="border px-2.5 py-3">{t.mobile}</td>
                  <td className="border px-2.5 py-3">{t.username}</td>
                  <td className="border px-2.5 py-3 font-semibold">₹{t.amount}</td>
                  <td className="border px-2.5 py-3">{getGatewayBadge(t.gateway)}</td>
                  <td className="border px-2.5 py-3 font-mono text-xs">{t.txnId}</td>
                  <td className="border px-2.5 py-3 font-mono text-xs">{t.utr_no}</td>
                  <td className="border px-2.5 py-3">{getStatusBadge(t.status)}</td>
                  <td className="border px-2.5 py-3">{t.date}</td>
                  <td className="border px-2.5 py-3">
                    <div className="flex flex-col gap-1">
                      {/* Refresh button for pending transactions */}
                      {t.status === "Pending" && (
                        <button
                          onClick={() => refreshTransactionStatus(t.backendId!)}
                          disabled={refreshLoading === t.backendId}
                          className={`px-2 py-1 rounded text-xs ${
                            refreshLoading === t.backendId
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-blue-500 hover:bg-blue-600 text-white"
                          }`}
                        >
                          {refreshLoading === t.backendId ? "Refreshing..." : "Refresh Status"}
                        </button>
                      )}
                      
                      {/* View Gateway Response */}
                      {t.gateway_response && (
                        <button
                          onClick={() => viewGatewayResponse(t.gateway_response)}
                          className="bg-purple-500 hover:bg-purple-600 text-white px-2 py-1 rounded text-xs"
                        >
                          View Response
                        </button>
                      )}
                      
                      {/* Info for auto-updated status */}
                      {t.status !== "Pending" && (
                        <span className="text-gray-500 text-xs">Auto-updated via Webhook</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="text-center py-6 text-gray-500">
                  No auto PG deposit requests found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Information Box */}
      <div className="bg-yellow-50 border-t border-yellow-200 p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Auto Status Updates
            </h3>
            <div className="mt-1 text-sm text-yellow-700">
              <p>
                • PG transactions are automatically updated via webhook/cronjob<br/>
                • Use "Refresh Status" to manually check payment gateway for updates<br/>
                • Manual approval/rejection is not available for PG transactions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination */}
      {totalRecords > showEntries && (
        <Pagination
          recordsFiltered={totalRecords}
          limit={showEntries}
          totalPages={Math.ceil(totalRecords / showEntries)}
          currentPage_state={currentPage}
          property_name="autoDeposit"
          setCurrentPage_state={(v: any) => setCurrentPage(v.autoDeposit)}
        />
      )}
    </div>
  );
};

export default AutoDepositRequests;












// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import Pagination from "../../components/pagination";
// import ExportButton from "../../components/ExportButton";
// import AxiosHandle from "../../utils/axiosHandle";

// interface AutoDepositRequest {
//     id: number;
//     mobile: string;
//     username: string;
//     amount: number;
//     gateway: string;
//     txnId: string;
//     utr_no: string;
//     status: "Pending" | "Approved" | "Rejected";
//     date: string;
//     backendId?: string;
// }

// const statusMap = {
//     0: "Pending",
//     1: "Approved", 
//     2: "Rejected",
// };

// const AutoDepositRequests: React.FC = () => {
//     const navigate = useNavigate();
//     const axiosHandler = new AxiosHandle(navigate);

//     const [showEntries, setShowEntries] = useState(10);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [search, setSearch] = useState("");
//     const [filterType, setFilterType] = useState<"All" | "Approved" | "Pending" | "Rejected">("All");
//     const [dateRange, setDateRange] = useState({ from: "", to: "" });
//     const [data, setData] = useState<AutoDepositRequest[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [totalRecords, setTotalRecords] = useState(0);

//     // Fetch AUTO data from API
//     const fetchData = async () => {
//         try {
//             setLoading(true);
//             const requestBody = {
//                 from: dateRange.from,
//                 to: dateRange.to,
//                 length: showEntries,
//                 start: (currentPage - 1) * showEntries,
//                 searchValue: search,
//                 ...(filterType !== "All" && {
//                     fund_status: filterType === "Pending" ? 0 : filterType === "Approved" ? 1 : 2,
//                 }),
//                 accessing: "7-4",
//             };

//             const response = await axiosHandler.post(
//                 "admin/auto-fund-request-list", // NEW API ENDPOINT
//                 requestBody,
//                 "AutoDepositRequests",
//                 "admin"
//             );

//             if (response && response.success) {
//                 const transformedData = response.data.map((item: any, index: number) => ({
//                     id: index + 1 + (currentPage - 1) * showEntries,
//                     mobile: item.mobile,
//                     username: item.user_name,
//                     amount: item.amount,
//                     gateway: item.payment_method || "Payment Gateway",
//                     txnId: item.tx_request_number || "-",
//                     utr_no: item.txn_ref || "-",
//                     status: statusMap[item.fund_status as keyof typeof statusMap],
//                     date: item.insert_date,
//                     backendId: item._id,
//                 }));

//                 setData(transformedData);
//                 setTotalRecords(response.recordsFiltered);
//             }
//         } catch (error) {
//             console.error("Error fetching auto deposit requests:", error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchData();
//     }, [showEntries, currentPage, search, filterType, dateRange]);

//     return (
//         <div className="bg-white rounded-xl shadow-sm mt-6">
//             {/* Filters */}
//             <div className="min-h-[50px] p-4 flex justify-between items-center gap-3">
//                 <div className="flex gap-3 items-center">
//                     <input
//                         type="date"
//                         className="border border-gray-300 px-2 py-1 text-sm rounded"
//                         value={dateRange.from}
//                         onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
//                     />
//                     <span className="text-sm text-gray-600">-</span>
//                     <input
//                         type="date"
//                         className="border border-gray-300 px-2 py-1 text-sm rounded"
//                         value={dateRange.to}
//                         onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
//                     />

//                     <select
//                         className="border border-gray-300 px-2 py-1 text-sm rounded"
//                         value={filterType}
//                         onChange={(e) => setFilterType(e.target.value as any)}
//                     >
//                         <option value="All">All</option>
//                         <option value="Approved">Approved</option>
//                         <option value="Pending">Pending</option>
//                         <option value="Rejected">Rejected</option>
//                     </select>
//                 </div>

//                 <div className="flex flex-col items-end gap-2">
//                     <ExportButton
//                         headers={[
//                             "ID", "Mobile", "Username", "Amount", "Gateway", 
//                             "Txn No", "UTR No", "Status", "Date"
//                         ]}
//                         rows={data.map(t => [
//                             t.id, t.mobile, t.username, t.amount, t.gateway,
//                             t.txnId, t.utr_no, t.status, t.date
//                         ])}
//                         fileName="Auto_Deposit_Requests_Report"
//                     />

//                     <div className="flex items-center gap-2 mt-1">
//                         <span className="text-sm text-gray-600">Search:</span>
//                         <input
//                             type="text"
//                             className="border border-gray-300 px-3 py-1 text-sm rounded"
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                             placeholder="Search user, mobile, txn..."
//                         />
//                     </div>
//                 </div>
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//                 <table className="w-full border-collapse text-sm">
//                     <thead>
//                         <tr className="bg-gray-100">
//                             {["ID", "Mobile", "Username", "Amount", "Gateway", "Txn No", "UTR No", "Status", "Date", "Action"].map(h => (
//                                 <th key={h} className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700">
//                                     {h}
//                                 </th>
//                             ))}
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {loading ? (
//                             <tr>
//                                 <td colSpan={10} className="text-center py-6">
//                                     <div className="flex items-center justify-center h-64">
//                                         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                                     </div>
//                                 </td>
//                             </tr>
//                         ) : data.length > 0 ? (
//                             data.map((t, i) => (
//                                 <tr key={t.id} className="hover:bg-gray-50">
//                                     <td className="border px-2.5 py-3">{i + 1}</td>
//                                     <td className="border px-2.5 py-3">{t.mobile}</td>
//                                     <td className="border px-2.5 py-3">{t.username}</td>
//                                     <td className="border px-2.5 py-3">₹{t.amount}</td>
//                                     <td className="border px-2.5 py-3">{t.gateway}</td>
//                                     <td className="border px-2.5 py-3">{t.txnId}</td>
//                                     <td className="border px-2.5 py-3">{t.utr_no}</td>
//                                     <td className={`border px-2.5 py-3 font-semibold ${
//                                         t.status === "Approved" ? "text-green-600" :
//                                         t.status === "Rejected" ? "text-red-600" : "text-yellow-600"
//                                     }`}>
//                                         {t.status}
//                                     </td>
//                                     <td className="border px-2.5 py-3">{t.date}</td>
//                                     <td className="border px-2.5 py-3">
//                                         <button className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs mr-1">
//                                             View
//                                         </button>
//                                         {t.status === "Pending" && (
//                                             <>
//                                                 <button className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs mr-1">
//                                                     Approve
//                                                 </button>
//                                                 <button className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs">
//                                                     Reject
//                                                 </button>
//                                             </>
//                                         )}
//                                     </td>
//                                 </tr>
//                             ))
//                         ) : (
//                             <tr>
//                                 <td colSpan={10} className="text-center py-6">
//                                     No auto deposit requests found
//                                 </td>
//                             </tr>
//                         )}
//                     </tbody>
//                 </table>
//             </div>

//             {/* Pagination */}
//             {totalRecords > showEntries && (
//                 <Pagination
//                     recordsFiltered={totalRecords}
//                     limit={showEntries}
//                     totalPages={Math.ceil(totalRecords / showEntries)}
//                     currentPage_state={currentPage}
//                     property_name="autoDeposit"
//                     setCurrentPage_state={(v: any) => setCurrentPage(v.autoDeposit)}
//                 />
//             )}
//         </div>
//     );
// };

// export default AutoDepositRequests;













// import { useState, useEffect } from "react";
// import Pagination from "../../components/pagination";
// import ExportButton from "../../components/ExportButton";
// import AxiosHandle from '../../utils/axiosHandle';
// import { useNavigate } from "react-router-dom";
// import Swal from "sweetalert2";

// interface PGTransaction {
//   id: string;
//   userDB_id: string;
//   mobile: string;
//   username: string;
//   amount: number;
//   type: "Credit" | "Debit";
//   transaction_type: number; // 1 = deposit, 2 = withdraw
//   remark: string;
//   gateway: string;
//   status: "success" | "failed" | "pending";
//   beforeWallet: number;
//   afterWallet: number;
//   transactionId: string;
//   txn_ref: string;
//   payby: string;
//   insert_date: string;
//   fund_status?: number; // 0 = pending, 1 = approve, 2 = rejected
//   gateway_response?: any;
// }

// const PGTransactions: React.FC = () => {
//   const [showEntries, setShowEntries] = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [search, setSearch] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [transactions, setTransactions] = useState<PGTransaction[]>([]);
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   // Function to get date range (last 7 days by default)
//   const getDefaultDateRange = () => {
//     const today = new Date();
//     const lastWeek = new Date(today);
//     lastWeek.setDate(lastWeek.getDate() - 7);
    
//     const formatDate = (date: Date) => {
//       const year = date.getFullYear();
//       const month = String(date.getMonth() + 1).padStart(2, '0');
//       const day = String(date.getDate()).padStart(2, '0');
//       return `${year}-${month}-${day}`;
//     };
    
//     return {
//       from: formatDate(lastWeek),
//       to: formatDate(today)
//     };
//   };
  
//   const [dateRange, setDateRange] = useState(getDefaultDateRange());
//   const [statusFilter, setStatusFilter] = useState<string>("all");
//   const [gatewayFilter, setGatewayFilter] = useState<string>("all");

//   // Fetch PG transactions from API
//   const fetchPGTransactions = async () => {
//     try {
//       setLoading(true);
//       const resp = await axiosHandle.get(
//         'admin/get-pg-transactions', 
//         'get PG transactions', 
//         '8-6'
//       );
      
//       if (resp.success && resp.data) {
//         setTransactions(resp.data);
//       } else {
//         throw new Error(resp?.message || "Failed to load transactions");
//       }
//     } catch (err: any) {
//       console.log("Error in getting PG transactions", err);
//       Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: err?.message || "Failed to load PG transactions",
//       });
//       // Fallback to dummy data if API fails
//       setTransactions(generateDummyData());
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Generate dummy data for fallback/demo
//   const generateDummyData = (): PGTransaction[] => {
//     const gateways = ["Dollar Bazar", "PayU", "Razorpay", "Cashfree"];
//     const statuses: Array<"success" | "failed" | "pending"> = ["success", "failed", "pending"];
//     const remarks = [
//       "PG Deposit Success",
//       "PG Withdrawal Processed",
//       "Auto Deposit",
//       "Manual Verification Pending",
//       "Gateway Timeout",
//       "Insufficient Balance",
//       "Bank Declined"
//     ];

//     return Array.from({ length: 50 }, (_, i) => {
//       const now = new Date();
//       const transactionDate = new Date(now);
//       transactionDate.setDate(now.getDate() - Math.floor(Math.random() * 30));
//       transactionDate.setHours(Math.floor(Math.random() * 24));
//       transactionDate.setMinutes(Math.floor(Math.random() * 60));

//       const year = transactionDate.getFullYear();
//       const month = String(transactionDate.getMonth() + 1).padStart(2, '0');
//       const day = String(transactionDate.getDate()).padStart(2, '0');
//       const hours = String(transactionDate.getHours()).padStart(2, '0');
//       const minutes = String(transactionDate.getMinutes()).padStart(2, '0');
//       const seconds = String(transactionDate.getSeconds()).padStart(2, '0');

//       const isDeposit = Math.random() > 0.3;
//       const gateway = gateways[Math.floor(Math.random() * gateways.length)];
//       const status = statuses[Math.floor(Math.random() * statuses.length)];
//       const amount = Math.floor(Math.random() * 10000) + 100;
//       const beforeWallet = Math.floor(Math.random() * 50000) + 1000;
//       const afterWallet = isDeposit ? beforeWallet + amount : beforeWallet - amount;

//       return {
//         id: `PG${1000 + i}`,
//         userDB_id: `user${100 + i}`,
//         mobile: `98XXXX${1000 + i}`,
//         username: `User_${i + 1}`,
//         amount,
//         type: isDeposit ? "Credit" : "Debit",
//         transaction_type: isDeposit ? 1 : 2,
//         remark: remarks[Math.floor(Math.random() * remarks.length)],
//         gateway,
//         status,
//         beforeWallet,
//         afterWallet,
//         transactionId: `TXN${Date.now()}${i}`,
//         txn_ref: `REF${1000 + i}`,
//         payby: gateway,
//         insert_date: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
//         fund_status: status === "success" ? 1 : status === "failed" ? 2 : 0,
//         gateway_response: {
//           code: status === "success" ? "200" : "400",
//           message: status === "success" ? "Transaction completed" : "Transaction failed"
//         }
//       };
//     });
//   };

//   // Filters
//   let filteredData = transactions;
  
//   // Search filter
//   if (search.trim()) {
//     filteredData = filteredData.filter(
//       (d) =>
//         d.username.toLowerCase().includes(search.toLowerCase()) ||
//         d.mobile.includes(search) ||
//         d.transactionId.toLowerCase().includes(search.toLowerCase()) ||
//         d.gateway.toLowerCase().includes(search.toLowerCase())
//     );
//   }
  
//   // Date filter
//   if (dateRange.from && dateRange.to) {
//     filteredData = filteredData.filter(
//       (d) =>
//         new Date(d.insert_date.split(' ')[0]) >= new Date(dateRange.from) &&
//         new Date(d.insert_date.split(' ')[0]) <= new Date(dateRange.to)
//     );
//   }
  
//   // Status filter
//   if (statusFilter !== "all") {
//     filteredData = filteredData.filter(d => d.status === statusFilter);
//   }
  
//   // Gateway filter
//   if (gatewayFilter !== "all") {
//     filteredData = filteredData.filter(d => d.gateway === gatewayFilter);
//   }

//   // Sort by date (newest first)
//   filteredData = filteredData.sort((a, b) => 
//     new Date(b.insert_date).getTime() - new Date(a.insert_date).getTime()
//   );

//   // Pagination
//   const start = (currentPage - 1) * showEntries;
//   const end = start + showEntries;
//   const paginatedData = filteredData.slice(start, end);

//   // Get unique gateways for filter
//   const uniqueGateways = [...new Set(transactions.map(t => t.gateway))];

//   // Refresh transaction
//   const refreshTransaction = async (transactionId: string) => {
//     try {
//       const resp = await axiosHandle.post(
//         'admin/refresh-pg-transaction',
//         { transactionId },
//         'refresh PG transaction',
//         '8-6'
//       );
      
//       if (resp.success) {
//         Swal.fire({
//           toast: true,
//           position: "top-end",
//           icon: "success",
//           title: "Transaction status updated!",
//           showConfirmButton: false,
//           timer: 3000,
//         });
//         fetchPGTransactions();
//       }
//     } catch (error) {
//       console.error("Error refreshing transaction:", error);
//     }
//   };

//   useEffect(() => {
//     fetchPGTransactions();
//   }, []);

//   const getStatusBadge = (status: string) => {
//     const styles = {
//       success: "bg-green-100 text-green-800",
//       failed: "bg-red-100 text-red-800",
//       pending: "bg-yellow-100 text-yellow-800"
//     };
    
//     return (
//       <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
//         {status.charAt(0).toUpperCase() + status.slice(1)}
//       </span>
//     );
//   };

//   const getTypeBadge = (type: string) => {
//     return (
//       <span className={`font-semibold ${type === "Credit" ? "text-green-600" : "text-red-600"}`}>
//         {type}
//       </span>
//     );
//   };

//   return (
//     <div className="bg-white rounded-xl shadow-sm mt-6 p-4 sm:p-6">
//       <h2 className="text-lg font-semibold text-gray-800 mb-4">PG Transactions</h2>

//       {/* Top Filters & Export */}
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start mb-4 gap-4">
//         <div className="flex flex-col sm:flex-row gap-4">
//           {/* From & To Dates */}
//           <div className="flex gap-2 items-center">
//             <input
//               type="date"
//               className="border border-gray-300 px-2 py-1 text-sm rounded"
//               value={dateRange.from}
//               onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
//             />
//             <span className="text-sm text-gray-600">-</span>
//             <input
//               type="date"
//               className="border border-gray-300 px-2 py-1 text-sm rounded"
//               value={dateRange.to}
//               onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
//             />
//           </div>

//           {/* Status Filter */}
//           <select
//             className="border border-gray-300 px-2 py-1 text-sm rounded"
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value)}
//           >
//             <option value="all">All Status</option>
//             <option value="success">Success</option>
//             <option value="failed">Failed</option>
//             <option value="pending">Pending</option>
//           </select>

//           {/* Gateway Filter */}
//           <select
//             className="border border-gray-300 px-2 py-1 text-sm rounded"
//             value={gatewayFilter}
//             onChange={(e) => setGatewayFilter(e.target.value)}
//           >
//             <option value="all">All Gateways</option>
//             {uniqueGateways.map(gateway => (
//               <option key={gateway} value={gateway}>{gateway}</option>
//             ))}
//           </select>
//         </div>

//         {/* Export Button */}
//         <ExportButton
//           headers={[
//             "ID",
//             "Mobile Number",
//             "User name",
//             "Amount",
//             "Type",
//             "Gateway",
//             "Status",
//             "Remark",
//             "Transaction ID",
//             "Before Wallet",
//             "After Wallet",
//             "Date",
//           ]}
//           rows={filteredData.map((t) => [
//             t.id,
//             t.mobile,
//             t.username,
//             t.amount,
//             t.type,
//             t.gateway,
//             t.status,
//             t.remark,
//             t.transactionId,
//             t.beforeWallet,
//             t.afterWallet,
//             t.insert_date,
//           ])}
//           fileName="PG_Transactions_Report"
//         />
//       </div>

//       {/* Show Entries and Search */}
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-3">
//         <div className="flex items-center gap-2">
//           <span className="text-sm text-gray-600">Show</span>
//           <select
//             className="border border-gray-300 rounded px-2 py-1 text-sm"
//             value={showEntries}
//             onChange={(e) => setShowEntries(Number(e.target.value))}
//           >
//             {[5, 10, 20, 50, 100].map(num => (
//               <option key={num} value={num}>{num}</option>
//             ))}
//           </select>
//           <span className="text-sm text-gray-600">entries</span>
//         </div>

//         <div className="flex items-center gap-2">
//           <span className="text-sm text-gray-600">Search:</span>
//           <input
//             type="text"
//             className="border border-gray-300 px-3 py-1 text-sm rounded"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search user, mobile, transaction ID..."
//           />
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse text-sm">
//           <thead>
//             <tr className="bg-gray-100">
//               {[
//                 "ID", 
//                 "Mobile", 
//                 "Username", 
//                 "Amount", 
//                 "Type", 
//                 "Gateway", 
//                 "Status", 
//                 "Remark", 
//                 "Transaction ID",
//                 "Before Wallet", 
//                 "After Wallet", 
//                 "Date",
//                 "Action"
//               ].map(h => (
//                 <th key={h} className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700">
//                   {h}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr>
//                 <td colSpan={13} className="text-center py-6">
//                   <div className="flex items-center justify-center h-64">
//                     <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                   </div>
//                 </td>
//               </tr>
//             ) : paginatedData.length > 0 ? (
//               paginatedData.map((t) => (
//                 <tr key={t.id} className="hover:bg-gray-50">
//                   <td className="border px-2.5 py-3">{t.id}</td>
//                   <td className="border px-2.5 py-3">{t.mobile}</td>
//                   <td className="border px-2.5 py-3">{t.username}</td>
//                   <td className="border px-2.5 py-3">₹{t.amount}</td>
//                   <td className="border px-2.5 py-3">{getTypeBadge(t.type)}</td>
//                   <td className="border px-2.5 py-3">{t.gateway}</td>
//                   <td className="border px-2.5 py-3">{getStatusBadge(t.status)}</td>
//                   <td className="border px-2.5 py-3">{t.remark}</td>
//                   <td className="border px-2.5 py-3 text-xs font-mono">
//                     {t.transactionId}
//                   </td>
//                   <td className="border px-2.5 py-3">₹{t.beforeWallet}</td>
//                   <td className="border px-2.5 py-3">₹{t.afterWallet}</td>
//                   <td className="border px-2.5 py-3">{t.insert_date}</td>
//                   <td className="border px-2.5 py-3">
//                     {t.status === "pending" && (
//                       <button
//                         onClick={() => refreshTransaction(t.id)}
//                         className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs"
//                       >
//                         Refresh
//                       </button>
//                     )}
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={13} className="text-center py-6 text-gray-500">
//                   No transactions found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       {filteredData.length > showEntries && ( 
//         <Pagination
//           recordsFiltered={filteredData.length}
//           limit={showEntries}
//           totalPages={Math.ceil(filteredData.length / showEntries)}
//           currentPage_state={currentPage}
//           property_name="pg"
//           setCurrentPage_state={(v: any) => setCurrentPage(v.pg)}
//         />
//       )}
//     </div>
//   );
// };

// export default PGTransactions;









// // import { useState} from "react";
// // import Pagination from "../../components/pagination";
// // // import CustomLoader from "../../components/CustomLoader";
// // import ExportButton from "../../components/ExportButton";

// // interface AutoPoint {
// //   id: number;
// //   mobile: string;
// //   username: string;
// //   amount: number;
// //   type: "Credit" | "Debit";
// //   remark: string;
// //   beforeWallet: number;
// //   afterWallet: number;
// //   date: string;
// // }

// // const AutoAddedPoints: React.FC = () => {
// //   const [showEntries, setShowEntries] = useState(10);
// //   const [currentPage, setCurrentPage] = useState(1);
// //   const [search, setSearch] = useState("");
  
// //   // Function to get yesterday's date and today's date in YYYY-MM-DD format
// //   const getLast24HoursDateRange = () => {
// //     const today = new Date();
// //     const yesterday = new Date(today);
// //     yesterday.setDate(yesterday.getDate() - 1);
    
// //     const formatDate = (date: Date) => {
// //       const year = date.getFullYear();
// //       const month = String(date.getMonth() + 1).padStart(2, '0');
// //       const day = String(date.getDate()).padStart(2, '0');
// //       return `${year}-${month}-${day}`;
// //     };
    
// //     return {
// //       from: formatDate(yesterday),
// //       to: formatDate(today)
// //     };
// //   };
  
// //   const [dateRange, setDateRange] = useState(getLast24HoursDateRange());

// //   // Dummy Data - make sure some data falls within the last 24 hours
// //   const dummyData: AutoPoint[] = Array.from({ length: 20 }, (_, i) => {
// //     const now = new Date();
// //     const transactionDate = new Date(now);
// //     transactionDate.setHours(now.getHours() - Math.floor(Math.random() * 48)); // Random time in last 48 hours
    
// //     const year = transactionDate.getFullYear();
// //     const month = String(transactionDate.getMonth() + 1).padStart(2, '0');
// //     const day = String(transactionDate.getDate()).padStart(2, '0');
// //     const hours = String(transactionDate.getHours()).padStart(2, '0');
// //     const minutes = String(transactionDate.getMinutes()).padStart(2, '0');
    
// //     return {
// //       id: i + 1,
// //       mobile: `98XXXX${100 + i}`,
// //       username: `User_${i + 1}`,
// //       amount: Math.floor(Math.random() * 2000) + 100,
// //       type: i % 2 === 0 ? "Credit" : "Debit",
// //       remark: i % 2 === 0 ? "Bonus Added" : "Auto Deduction",
// //       beforeWallet: 1000 + i * 50,
// //       afterWallet: 1000 + i * 50 + (i % 2 === 0 ? 100 : -50),
// //       date: `${year}-${month}-${day} ${hours}:${minutes}:00`,
// //     };
// //   });

// //   // Filters
// //   let filteredData = dummyData;
// //   if (search.trim()) {
// //     filteredData = filteredData.filter(
// //       (d) =>
// //         d.username.toLowerCase().includes(search.toLowerCase()) ||
// //         d.mobile.includes(search)
// //     );
// //   }
// //   if (dateRange.from && dateRange.to) {
// //     filteredData = filteredData.filter(
// //       (d) =>
// //         new Date(d.date.split(' ')[0]) >= new Date(dateRange.from) &&
// //         new Date(d.date.split(' ')[0]) <= new Date(dateRange.to)
// //     );
// //   }

// //   // Pagination
// //   const start = (currentPage - 1) * showEntries;
// //   const end = start + showEntries;
// //   const paginatedData = filteredData.slice(start, end);

// //   return (
// //     <div className="bg-white rounded-xl shadow-sm mt-6 p-4 sm:p-6">
// //       <h2 className="text-lg font-semibold text-gray-800 mb-4">Auto Added Points</h2>

// //       {/* Top Filters & Export */}
// //       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start mb-4 gap-4">
// //         <div className="flex gap-2 items-center">
// //           {/* From & To Dates */}
// //           <input
// //             type="date"
// //             className="border border-gray-300 px-2 py-1 text-sm rounded"
// //             value={dateRange.from}
// //             onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
// //           />
// //           <span className="text-sm text-gray-600">-</span>
// //           <input
// //             type="date"
// //             className="border border-gray-300 px-2 py-1 text-sm rounded"
// //             value={dateRange.to}
// //             onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
// //           />
// //         </div>

// //         {/* Export Button */}
// //           <ExportButton
// //             headers={[
// //               "ID",
// //               "Mobile Number",
// //               "User name",
// //               "Amount",
// //               "Type",
// //               "Remark",
// //               "Before Wallet",
// //               "After Wallet",
// //               "Date",
// //             ]}
// //             rows={filteredData.map((t) => [
// //               t.id,
// //               t.mobile,
// //               t.username,
// //               t.amount,
// //               t.type,
// //               t.remark,
// //               t.beforeWallet,
// //               t.afterWallet,
// //               t.date,
// //             ])}
// //             fileName="Auto_Added_Points_Report"
// //           />

        
// //       </div>

// //       {/* Show Entries */}

// //       <div className="flex items-center gap-2 mb-3">
// //         <div className="w-[100%]">
// //           <span className="text-sm text-gray-600">Show</span>
// //           <select
// //             className="border border-gray-300 rounded px-2 py-1 text-sm"
// //             value={showEntries}
// //             onChange={(e) => setShowEntries(Number(e.target.value))}
// //           >
// //           {[5, 10, 20, 50].map(num => (
// //             <option key={num} value={num}>{num}</option>
// //           ))}
// //         </select>
// //         <span className="text-sm text-gray-600">entries</span>
// //         </div>


// //         <div className="flex flex-col items-end gap-2">
          

// //           {/* Search */}
// //           <div className="flex items-center gap-2 mt-1">
// //             <span className="text-sm text-gray-600">Search:</span>
// //             <input
// //               type="text"
// //               className="border border-gray-300 px-3 py-1 text-sm rounded"
// //               value={search}
// //               onChange={(e) => setSearch(e.target.value)}
// //               placeholder="Search user, mobile..."
// //             />
// //           </div>
// //         </div>
// //       </div>

// //       {/* Table */}
// //       <div className="overflow-x-auto">
// //         <table className="w-full border-collapse text-sm">
// //           <thead>
// //             <tr className="bg-gray-100">
// //               {["ID","Mobile Number","User name","Amount","Type","Remark","Before Wallet","After Wallet","Date"].map(h => (
// //                 <th key={h} className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700">{h}</th>
// //               ))}
// //             </tr>
// //           </thead>
// //           <tbody>
// //             {paginatedData.length > 0 ? (
// //               paginatedData.map((t) => (
// //                 <tr key={t.id} className="hover:bg-gray-50">
// //                   <td className="border px-2.5 py-3">{t.id}</td>
// //                   <td className="border px-2.5 py-3">{t.mobile}</td>
// //                   <td className="border px-2.5 py-3">{t.username}</td>
// //                   <td className="border px-2.5 py-3">₹{t.amount}</td>
// //                   <td className={`border px-2.5 py-3 font-semibold ${t.type==="Credit"?"text-green-600":"text-red-600"}`}>{t.type}</td>
// //                   <td className="border px-2.5 py-3">{t.remark}</td>
// //                   <td className="border px-2.5 py-3">{t.beforeWallet}</td>
// //                   <td className="border px-2.5 py-3">{t.afterWallet}</td>
// //                   <td className="border px-2.5 py-3">{t.date}</td>
// //                 </tr>
// //               ))
// //             ) : (
// //               <tr>
// //                 <td colSpan={9} className="text-center py-6">
// //                   {/* <CustomLoader height="200px"/> */}
// //                   <div className="flex items-center justify-center h-64">
// //                             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
// //                         </div>
// //                   </td>
// //               </tr>
// //             )}
// //           </tbody>
// //         </table>
// //       </div>

// //       {/* Pagination */}
// //       {filteredData.length > showEntries && ( 
// //         <Pagination
// //           recordsFiltered={filteredData.length}
// //           limit={showEntries}
// //           totalPages={Math.ceil(filteredData.length / showEntries)}
// //           currentPage_state={currentPage}
// //           property_name="auto"
// //           setCurrentPage_state={(v: any) => setCurrentPage(v.auto)}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // export default AutoAddedPoints;
