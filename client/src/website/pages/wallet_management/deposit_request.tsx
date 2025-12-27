import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../components/pagination";
import ExportButton from "../../components/ExportButton";
import AxiosHandle from "../../utils/axiosHandle";

interface ManualDepositRequest {
  id: number;
  mobile: string;
  username: string;
  amount: number;
  depositMode: string;
  txnId: string;
  utr_no: string;
  img: string;
  note: string;
  status: "Pending" | "Approved" | "Rejected";
  date: string;
  backendId?: string;
}

const statusMap = {
  0: "Pending",
  1: "Approved",
  2: "Rejected",
};

interface errObj {
  state: boolean;
  msg: string;
}

const ManualDepositRequests: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandler = new AxiosHandle(navigate);

  // Approve popup
  const [showApprovePopup, setShowApprovePopup] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [approveRefNo, setApproveRefNo] = useState("");

  const today = new Date().toISOString().split("T")[0];
  // const firstDay = new Date();
  // const firstDayStr = firstDay.toISOString().split("T")[0];

  const [showEntries, setShowEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Approved" | "Pending" | "Rejected">("All");
  const [dateRange, setDateRange] = useState({ from: today, to: today });
  const [data, setData] = useState<ManualDepositRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);
  const [err, seterr] = useState<errObj>({ state: false, msg: "" });

  // Fetch MANUAL data from API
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
        "admin/manual-fund-request-list",
        requestBody,
        "ManualDepositRequests",
        "admin"
      );

      if (response && response.success) {
        const transformedData = response.data.map((item: any, index: number) => ({
          id: index + 1 + (currentPage - 1) * showEntries,
          mobile: item.mobile,
          username: item.user_name,
          amount: item.amount,
          depositMode: item.payment_method || "Manual",
          txnId: item.tx_request_number || "-",
          utr_no: item.txn_ref || "-",
          img: item.receipt_url || `https://placehold.co/40x40?text=${index + 1}`,
          note: item.reject_remark || "No note",
          status: statusMap[item.fund_status as keyof typeof statusMap] as "Pending" | "Approved" | "Rejected",
          date: item.insert_date,
          backendId: item._id,
        }));

        setData(transformedData);
        setTotalRecords(response.recordsFiltered);
      }
    } catch (error) {
      console.error("Error fetching manual deposit requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const showPopUp = (backendId: string) => {
    setShowApprovePopup(true);
    setSelectedId(backendId);
  };

  // Handle approve action for MANUAL requests
  const handleApprove = async (selectedId: string, approveRefNo: string) => {
    try {
      const response = await axiosHandler.post(
        "admin/accept-auto-fund-request",
        {
          depositDB_id: selectedId,
          approveRefNo,
          accessing: "7-4",
        },
        "ManualDepositRequests",
        "admin"
      );
      setApproveRefNo("");

      if (response && response.success) {
        seterr({ state: false, msg: "" });
        setShowApprovePopup(false);
        fetchData();
      }

      if (response && !response.success) {
        seterr({ state: true, msg: response.msg });
      }
    } catch (error: any) {
      console.error("Error approving request:", error);
      seterr({ state: true, msg: error.message });
    }
  };

  // Handle reject action for MANUAL requests
  const handleReject = async (backendId: string, rejectRemark: string) => {
    try {
      const response = await axiosHandler.post(
        "admin/reject-auto-fund-request",
        {
          depositDB_id: backendId,
          reject_remark: rejectRemark,
          accessing: "7-4",
        },
        "ManualDepositRequests",
        "admin"
      );
      
      if (response && !response.success) {
        seterr({ state: true, msg: response.msg });
      }

      if (response && response.success) {
        fetchData();
      }
    } catch (error) {
      console.log("error occurred in rejecting request");
    }
  };

  useEffect(() => {
    fetchData();
  }, [showEntries, currentPage, search, filterType, dateRange]);

  const paginatedData = data;

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      {/* Header with description */}
      <div className="bg-blue-50 border-b border-blue-200 p-4">
        <h1 className="text-lg font-semibold text-blue-800">Manual Deposit Requests</h1>
        <p className="text-sm text-blue-600 mt-1">
          These are manual QR code payment requests that require admin approval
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
            <option value="All">All</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="flex flex-col items-end gap-2">
          <ExportButton
            headers={[
              "ID", "Mobile Number", "User name", "Amount", "Deposit Mode",
              "Txn No.", "UTR No", "Note", "Status", "Date"
            ]}
            rows={data.map(t => [
              t.id, t.mobile, t.username, t.amount, t.depositMode,
              t.txnId, t.utr_no, t.note, t.status, t.date
            ])}
            fileName="Manual_Deposit_Requests_Report"
          />

          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm rounded"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, mobile, txn..."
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
                "ID", "Mobile Number", "User name", "Amount", "Deposit Mode",
                "Txn No", "UTR No", "Receipt", "Note", "Status", "Date", "Action"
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
                <td colSpan={12} className="text-center py-6">
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((t, i) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="border px-2.5 py-3">{i + 1}</td>
                  <td className="border px-2.5 py-3">{t.mobile}</td>
                  <td className="border px-2.5 py-3">{t.username}</td>
                  <td className="border px-2.5 py-3">₹{t.amount}</td>
                  <td className="border px-2.5 py-3">{t.depositMode}</td>
                  <td className="border px-2.5 py-3">{t.txnId}</td>
                  <td className="border px-2.5 py-3">{t.utr_no}</td>
                  <td className="border px-2.5 py-3">
                    {t.img && !t.img.includes('placehold.co') ? (
                      <img src={t.img} alt="receipt" className="w-8 h-8 rounded cursor-pointer" />
                    ) : (
                      <span className="text-gray-400 text-xs">No receipt</span>
                    )}
                  </td>
                  <td className="border px-2.5 py-3">{t.note}</td>
                  <td className={`border px-2.5 py-3 font-semibold ${
                    t.status === "Approved" ? "text-green-600" :
                    t.status === "Rejected" ? "text-red-600" : "text-yellow-600"
                  }`}>
                    {t.status}
                  </td>
                  <td className="border px-2.5 py-3">{t.date}</td>
                  <td className="border px-2.5 py-3">
                    {t.status === "Pending" && (
                      <>
                        <button
                          className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs mr-1 mb-1"
                          onClick={() => showPopUp(t.backendId!)}
                        >
                          Approve
                        </button>
                        <button
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
                          onClick={() => {
                            const remark = prompt("Enter rejection reason:");
                            if (remark) handleReject(t.backendId!, remark);
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {t.status !== "Pending" && (
                      <span className="text-gray-500 text-xs">Completed</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={12} className="text-center py-6">
                  No manual deposit requests found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Approve Popup */}
      {showApprovePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Approve Manual Request
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Please enter the reference number for this manual deposit
            </p>
            {err.state && (
              <p className="text-sm text-red-600 mb-4">{err.msg}</p>
            )}
            <input
              type="text"
              placeholder="Enter Reference Number"
              value={approveRefNo}
              onChange={(e) => setApproveRefNo(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                onClick={() => {
                  setShowApprovePopup(false);
                  seterr({ state: false, msg: "" });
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
                  if (approveRefNo !== "") {
                    handleApprove(selectedId, approveRefNo);
                  }
                }}
              >
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalRecords > showEntries && (
        <Pagination
          recordsFiltered={totalRecords}
          limit={showEntries}
          totalPages={Math.ceil(totalRecords / showEntries)}
          currentPage_state={currentPage}
          property_name="manualDeposit"
          setCurrentPage_state={(v: any) => setCurrentPage(v.manualDeposit)}
        />
      )}
    </div>
  );
};

export default ManualDepositRequests;















// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import Pagination from "../../components/pagination";
// // import CustomLoader from "../../components/CustomLoader";
// import ExportButton from "../../components/ExportButton";
// import AxiosHandle from "../../utils/axiosHandle";

// interface DepositRequest {
//   id: number;
//   mobile: string;
//   username: string;
//   amount: number;
//   depositMode: string;
//   txnId: string;
//   img: string;
//   utr_no: string;
//   note: string;
//   status: "Pending" | "Approved" | "Rejected";
//   date: string;
//   // Add backend ID for API operations
//   backendId?: string;
// }

// // Map backend status numbers to frontend status strings
// const statusMap = {
//   0: "Pending",
//   1: "Approved",
//   2: "Rejected",
// };


// interface errObj {
//   state: boolean;
//   msg: string;
// }

// const DepositRequests: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandler = new AxiosHandle(navigate);

//   // Approve popup
//   const [showApprovePopup, setShowApprovePopup] = useState(false);
//   const [selectedId, setSelectedId] = useState("");

//   const [approveRefNo, setApproveRefNo] = useState("");

//   //Image popup

//   // const [imgurl, setImageUrl] = useState("");
//   // const [showImagePopup, SetshowImagePopup] = useState(false);

//   const today = new Date().toISOString().split("T")[0];
//   const firstDay = new Date();
//   // firstDay.setDate(1);
//   const firstDayStr = firstDay.toISOString().split("T")[0];
//   console.log("🚀 ~ DepositRequests ~ firstDayStr:", firstDayStr)

//   const [showEntries, setShowEntries] = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [search, setSearch] = useState("");

//   const [filterType, setFilterType] = useState<
//     "All" | "Approved" | "Pending" | "Rejected"
//   >("All");
//   const [dateRange, setDateRange] = useState({ from: today, to: today });
//   const [data, setData] = useState<DepositRequest[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [totalRecords, setTotalRecords] = useState(0);

  
//   // Fetch data from API
//   // const fetchData = async () => {
//   //   try {
//   //     setLoading(true);

//   //     // Prepare request body according to backend API
//   //     const requestBody = {
//   //       from: dateRange.from,
//   //       to: dateRange.to,
//   //       length: showEntries,
//   //       start: (currentPage - 1) * showEntries, // Calculate offset for backend
//   //       searchValue: search,
//   //       // Map frontend filter to backend status numbers
//   //       ...(filterType !== "All" && {
//   //         fund_status:
//   //           filterType === "Pending" ? 0 : filterType === "Approved" ? 1 : 2,
//   //       }),
//   //       accessing: "7-4",
//   //     };

//   //     const response = await axiosHandler.post(
//   //       "admin/auto-fund-request-list-grid-data",
//   //       requestBody,
//   //       "DepositRequests",
//   //       "admin"
//   //     );

//   //     if (response && response.success) {
//   //       // Transform backend data to match frontend interface
//   //       const transformedData = response.data.map(
//   //         (item: any, index: number) => ({
//   //           id: index + 1 + (currentPage - 1) * showEntries,
//   //           mobile: item.mobile, // You might need to add this to your backend
//   //           username: item.user_name,
//   //           amount: item.amount,
//   //           depositMode: item.payment_method || "",
//   //           txnId: item.tx_request_number || "-",
//   //           utr_no: item.txn_ref || "-",
//   //           img:
//   //             `http://localhost:5763/uploads/fund-request-receipt/${item.receipt_url}` ||
//   //             `https://placehold.co/40x40?text=${index + 1}`,
//   //           note: item.reject_remark || "No note",
//   //           status: statusMap[item.fund_status as keyof typeof statusMap] as
//   //             | "Pending"
//   //             | "Approved"
//   //             | "Rejected",
//   //           date: item.insert_date,
//   //           // Store the backend ID for API operations
//   //           backendId: item._id || item.id,
//   //         })
//   //       );

//   //       setData(transformedData);
//   //       setTotalRecords(response.recordsFiltered);
//   //     }
//   //   } catch (error) {
//   //     console.error("Error fetching deposit requests:", error);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };
// // Fetch MANUAL data from API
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
//                 "admin/manual-fund-request-list", // NEW API ENDPOINT
//                 requestBody,
//                 "ManualDepositRequests", 
//                 "admin"
//             );

//             if (response && response.success) {
//                 const transformedData = response.data.map((item: any, index: number) => ({
//                     id: index + 1 + (currentPage - 1) * showEntries,
//                     mobile: item.mobile,
//                     username: item.user_name,
//                     amount: item.amount,
//                     depositMode: item.payment_method || "Manual",
//                     txnId: item.tx_request_number || "-",
//                     utr_no: item.txn_ref || "-",
//                     img: item.receipt_url || `https://placehold.co/40x40?text=${index + 1}`,
//                     note: item.reject_remark || "No note",
//                     status: statusMap[item.fund_status as keyof typeof statusMap],
//                     date: item.insert_date,
//                     backendId: item._id,
//                 }));

//                 setData(transformedData);
//                 setTotalRecords(response.recordsFiltered);
//             }
//         } catch (error) {
//             console.error("Error fetching manual deposit requests:", error);
//         } finally {
//             setLoading(false);
//         }
//     };
//   const showPopUp = (backendId: string) => {
//     setShowApprovePopup(true);
//     setSelectedId(backendId);
//   };

//   // const showReceipt = (url: string, ref: string) => {
//   //   setImageUrl(url), setApproveRefNo(ref), SetshowImagePopup(true);
//   // };

//   // error state
//   const [err, seterr] = useState<errObj>({
//     state: false,
//     msg: "",
//   });

//   // Handle approve action
//   const handleApprove = async (selectedId: string, approveRefNo: string) => {
//     try {
//       const response = await axiosHandler.post(
//         "admin/accept-auto-fund-request",
//         {
//           depositDB_id: selectedId,
//           approveRefNo,
//           accessing: "7-4",
//         },
//         "DepositRequests",
//         "admin"
//       );
//       setApproveRefNo("");

//       if (response && response.success) {
//         // Refresh the data
//         seterr((prev: any) => ({
//           ...prev,
//           state: false,
//           msg: "",
//         }));
//         setShowApprovePopup(false);
//         fetchData();
//       }

//       if (response && !response.success) {
//         seterr((prev: any) => ({
//           ...prev,
//           state: true,
//           msg: response.msg,
//         }));
//         // alert(response.msg);
//       }
//     } catch (error: any) {
//       console.error("Error approving request:", error);
//       seterr((prev: any) => ({
//         ...prev,
//         state: true,
//         msg: error.message,
//       }));
//     }
//   };

//   // Handle reject action
//   const handleReject = async (backendId: string, rejectRemark: string) => {
//     try {
//       const response = await axiosHandler.post(
//         "admin/reject-auto-fund-request",
//         {
//           depositDB_id: backendId,
//           reject_remark: rejectRemark,
//           accessing: "7-4",
//         },
//         "DepositRequests",
//         "admin"
//       );
//       if (response && !response.success) {
//         seterr((prev: any) => ({
//           ...prev,
//           state: true,
//           msg: response.msg,
//         }));
//         console.log(response.msg);
//         // alert(response.msg)
//       }

//       if (response && response.success) {
//         fetchData();
//       }
//     } catch (error) {
//       console.log("error occured in rejecting request");
//     }
//   };

//   // Fetch data on component mount and when filters change
//   useEffect(() => {
//     fetchData();
//   }, [showEntries, currentPage, search, filterType, dateRange]);

//   // Filter by date on the client side
//   // const filteredData = data.filter((d) => {
//   //   if (!dateRange.from && !dateRange.to) return true;

//   //   const depositDate = parseBackendDate(d.date);
//   //   const fromDate = dateRange.from ? new Date(dateRange.from) : null;
//   //   const toDate = dateRange.to ? new Date(dateRange.to) : null;

//   //   // Set time to end of day for toDate
//   //   if (toDate) toDate.setHours(23, 59, 59, 999);

//   //   if (fromDate && toDate) {
//   //     return depositDate >= fromDate && depositDate <= toDate;
//   //   } else if (fromDate) {
//   //     return depositDate >= fromDate;
//   //   } else if (toDate) {
//   //     return depositDate <= toDate;
//   //   }

//   //   return true;
//   // });

//   // Pagination
//   const paginatedData = data; // No need for client-side pagination since backend handles it
//   console.log("pagination data", paginatedData);

//   return (
//     <div className="bg-white rounded-xl shadow-sm mt-6">
//       {/* Filters */}
//       <div className="min-h-[50px] p-4 flex justify-between items-center gap-3">
//         <div className="flex gap-3 items-center">
//           {/* From Date */}
//           <input
//             type="date"
//             className="border border-gray-300 px-2 py-1 text-sm rounded"
//             value={dateRange.from}
//             onChange={(e) =>
//               setDateRange((prev) => ({ ...prev, from: e.target.value }))
//             }
//           />
//           <span className="text-sm text-gray-600">-</span>
//           {/* To Date */}
//           <input
//             type="date"
//             className="border border-gray-300 px-2 py-1 text-sm rounded"
//             value={dateRange.to}
//             onChange={(e) =>
//               setDateRange((prev) => ({ ...prev, to: e.target.value }))
//             }
//           />

//           {/* Status Filter */}
//           <select
//             className="border border-gray-300 px-2 py-1 text-sm rounded"
//             value={filterType}
//             onChange={(e) => setFilterType(e.target.value as any)}
//           >
//             <option value="All">All</option>
//             <option value="Approved">Approved</option>
//             <option value="Pending">Pending</option>
//             <option value="Rejected">Rejected</option>
//           </select>
//         </div>

//         {/* Export & Search */}
//         <div className="flex flex-col items-end gap-2">
//           <ExportButton
//             headers={[
//               "ID",
//               "Mobile Number",
//               "User name",
//               "Amount",
//               "Deposit Mode",
//               "Txn No.",
//               "Note",
//               "Status",
//               "Date",
//             ]}
//             rows={data.map((t) => [
//               t.id,
//               t.mobile,
//               t.username,
//               t.amount,
//               t.depositMode,
//               t.txnId,
//               t.note,
//               t.status,
//               t.date,
//             ])}
//             fileName="Deposit_Requests_Report"
//           />

//           <div className="flex items-center gap-2 mt-1">
//             <span className="text-sm text-gray-600">Search:</span>
//             <input
//               type="text"
//               className="border border-gray-300 px-3 py-1 text-sm rounded"
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search user, mobile, txn..."
//             />
//           </div>
//         </div>
//       </div>

//       {/* Show Entries */}
//       <div className="flex items-center gap-2 mb-3 px-4">
//         <span className="text-sm text-gray-600">Show</span>
//         <select
//           className="border border-gray-300 rounded px-2 py-1 text-sm"
//           value={showEntries}
//           onChange={(e) => setShowEntries(Number(e.target.value))}
//         >
//           {[5, 10, 20, 50].map((num) => (
//             <option key={num} value={num}>
//               {num}
//             </option>
//           ))}
//         </select>
//         <span className="text-sm text-gray-600">entries</span>
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse text-sm">
//           <thead>
//             <tr className="bg-gray-100">
//               {[
//                 "ID",
//                 "Mobile Number",
//                 "User name",
//                 "Amount",
//                 "Deposit Mode",
//                 "Txn No",
//                 "UTR No",
//                 "Note",
//                 "Status",
//                 "Date",
//                 "Action",
//               ].map((h) => (
//                 <th
//                   key={h}
//                   className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700"
//                 >
//                   {h}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr>
//                 <td colSpan={11} className="text-center py-6">
//                   {/* <CustomLoader height="200px" /> */}
//                   <div className="flex items-center justify-center h-64">
//                     <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                   </div>
//                 </td>
//               </tr>
//             ) : paginatedData.length > 0 ? (
//               paginatedData.map((t, i) => (
//                 <tr key={t.id} className="hover:bg-gray-50">
//                   <td className="border px-2.5 py-3">{i + 1}</td>
//                   <td className="border px-2.5 py-3">{t.mobile}</td>
//                   <td className="border px-2.5 py-3">{t.username}</td>
//                   <td className="border px-2.5 py-3">₹{t.amount}</td>
//                   <td className="border px-2.5 py-3">{t.depositMode}</td>
//                   <td className="border px-2.5 py-3">{t.txnId}</td>
//                   <td className="border px-2.5 py-3">{t.utr_no}</td>
//                   {/*<td className="border px-2.5 py-3">
//                     <img
//                       src={t.img}
//                       alt="txn"
//                       className="w-8 h-8 rounded"
//                       onClick={() => {
//                         showReceipt(t.img, t.txnId);
//                       }}
//                     />
//                   </td> */}
//                   <td className="border px-2.5 py-3">{t.note}</td>
//                   <td
//                     className={`border px-2.5 py-3 font-semibold ${t.status === "Approved"
//                       ? "text-green-600"
//                       : t.status === "Rejected"
//                         ? "text-red-600"
//                         : "text-yellow-600"
//                       }`}
//                   >
//                     {t.status}
//                   </td>
//                   <td className="border px-2.5 py-3">{t.date}</td>
//                   <td className="border px-2.5 py-3">
//                     <button
//                       className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs mr-1"
//                       onClick={() => {
//                         /* Implement view details */
//                       }}
//                     >
//                       View
//                     </button>
//                     {t.status === "Pending" && (
//                       <>
//                         <button
//                           className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs mr-1"
//                           onClick={() => showPopUp(t.backendId!)}
//                         >
//                           Approve
//                         </button>
//                         <button
//                           className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
//                           onClick={() => {
//                             const remark = prompt("Enter rejection reason:");
//                             if (remark) handleReject(t.backendId!, remark);
//                           }}
//                         >
//                           Reject
//                         </button>
//                       </>
//                     )}
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={11} className="text-center py-6">
//                   No data found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {showApprovePopup && (
//         <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
//           <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">
//               Approve Request
//             </h2>

//             <p className="text-gray-600 text-sm mb-4">
//               Please Enter the reference No
//             </p>
//             {err.state ? (
//               <p className="text-sm  text-red-600">{err.msg} try again!</p>
//             ) : (
//               <p></p>
//             )}
//             <input
//               type="text"
//               placeholder="Enter Reference"
//               value={approveRefNo}
//               onChange={(e) => setApproveRefNo(e.target.value)}
//               className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//             />

//             <div className="flex justify-end space-x-3">
//               <button
//                 className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
//                 onClick={() => {
//                   setShowApprovePopup(false);
//                   seterr((prev: any) => ({
//                     ...prev,
//                     state: false,
//                     msg: "",
//                   }));
//                 }}
//               >
//                 Cancel
//               </button>

//               <button
//                 className={`px-4 py-2 rounded-lg text-white transition 
//                   ${approveRefNo === ""
//                     ? "bg-green-300 cursor-not-allowed"
//                     : "bg-green-500 hover:bg-green-600"
//                   }`}
//                 disabled={approveRefNo === ""}
//                 onClick={() => {
//                   if (approveRefNo !== "") {
//                     handleApprove(selectedId, approveRefNo);
//                   }
//                 }}
//               >
//                 Confirm
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/*{showImagePopup && (
//         //image 
      
//         <div className="imagebox fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 flex flex-col">
//             <div className="flex justify-between items-center mb-4 pb-3 border-b">
//               <h2 className="text-xl font-semibold text-gray-800">
//                 Current Id - {approveRefNo}
//               </h2>
//               <button
//                 onClick={() => {
//                   SetshowImagePopup(false);
//                   setApproveRefNo("");
//                 }}
//                 className="text-gray-500 hover:text-gray-700 text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
//               >
//                 ×
//               </button>
//             </div>

//             <div className="flex-1 flex flex-col">
              
//               <div className="flex justify-center gap-3 mb-4">
//                 <button
//                   onClick={() => setZoom((prev) => Math.min(prev + 0.2, 3))}
//                   className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
//                 >
//                   Zoom In
//                 </button>
//                 <button
//                   onClick={() => setZoom((prev) => Math.max(prev - 0.2, 1))}
//                   className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:gray-600 transition-colors text-sm"
//                 >
//                   Zoom Out
//                 </button>
//                 <button
//                   onClick={() => {
//                     setZoom(1);
//                     setPosition({ x: 0, y: 0 });
//                   }}
//                   className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
//                 >
//                   Reset
//                 </button>
//               </div>

            
//               <div className="flex-1 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center cursor-move">
//                 <div
//                   className="w-full h-full flex items-center justify-center overflow-hidden"
//                   onMouseDown={handleMouseDown}
//                   onMouseMove={handleMouseMove}
//                   onMouseUp={handleMouseUp}
//                   onMouseLeave={handleMouseUp}
//                 >
//                   <img
//                     ref={imageRef}
//                     src={imgurl}
//                     alt="Transaction Receipt"
//                     className="max-w-full max-h-[500PX] transition-transform duration-200"
//                     style={{
//                       transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
//                       cursor: zoom > 1 ? "grab" : "default",
//                     }}
//                   />
//                 </div>
//               </div>

              
//               <div className="text-center mt-3 text-sm text-gray-600">
//                 Zoom: {Math.round(zoom * 100)}% {zoom > 1 && "• Drag to pan"}
//               </div>
//             </div> 
//           </div>
//         </div>
//       )}*/}

//       {/* Pagination */}
//       {totalRecords > showEntries && (
//         <Pagination
//           recordsFiltered={totalRecords}
//           limit={showEntries}
//           totalPages={Math.ceil(totalRecords / showEntries)}
//           currentPage_state={currentPage}
//           property_name="deposit"
//           setCurrentPage_state={(v: any) => setCurrentPage(v.deposit)}
//         />
//       )}
//     </div>
//   );
// };

// export default DepositRequests;
