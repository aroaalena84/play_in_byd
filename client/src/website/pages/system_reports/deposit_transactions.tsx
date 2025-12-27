// import { useEffect, useRef, useState } from "react";
// import Pagination from "../../components/pagination";
// import { options } from "../../utils/otherFix_values";
// import { exportDataUtil } from "../../utils/exportButton";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
// import Modal from "../../components/Modal";
// import { X, ChevronDown, ChevronUp } from "lucide-react";

// type DepositRow = {
//   _id: string;
//   mobile: string;
//   user_name: string;
//   before_wallet: number;
//   amount: number;
//   deposit_type: string;
//   insert_date: string; // YYYY-MM-DD
// };

// interface Depositobj {
//   user: Array<Object>;
//   admin: Array<Object>;
//   pg: Array<Object>;
// }

// /** helper: today / yesterday default */
// const getTodayStr = (day?: 1) => {
//   const date = new Date();
//   if (day === 1) date.setDate(date.getDate() - 1);
//   return date.toISOString().split("T")[0];
// };

// const DepositTransactions: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [customLoader_state, setCustomLoader_state] = useState({
//     submit: false,
//     table: false,
//   });

//   const [currentPage_state, setCurrentPage_state] = useState<{
//     [key: string]: number;
//   }>({
//     deposit_history: 1,
//   });

//   // UI state for showing rows (search, sort, pagination operate on filteredFullData)
//   const [showEntries_state, setShowEntries_state] = useState({
//     start: currentPage_state.user_bid_history,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [completeData_state, setCompleteData_state] = useState<any>({
//     start_date: getTodayStr(),
//     end_date: getTodayStr(),
//     // dateFilteredData = result of Submit (date-only filter)
//     dateFilteredData: [] as DepositRow[],
//     total_deposits: 0,
//     total_transactions: 0,
//     // data_report_full = dateFilteredData filtered by search (updated immediately)
//     data_report_full: [] as DepositRow[],
//     // data_report = paginated slice of data_report_full
//     data_report: [] as DepositRow[],
//     recordsFiltered: 0,
//     limit: 10,
//   });

//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
//   const [searchValue, setSearchValue] = useState<string>("");

//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   // parse YYYY-MM-DD to Date at midnight
//   //   const parseISODate = (s?: string) => {
//   //     if (!s) return null;
//   //     if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
//   //       return new Date(s + "T00:00:00");
//   //     }
//   //     const d = new Date(s);
//   //     return isNaN(d.getTime()) ? null : d;
//   //   };
//   //   const startOfDay = (d: Date) => {
//   //     const nd = new Date(d);
//   //     nd.setHours(0, 0, 0, 0);
//   //     return nd;
//   //   };
//   //   const endOfDay = (d: Date) => {
//   //     const nd = new Date(d);
//   //     nd.setHours(23, 59, 59, 999);
//   //     return nd;
//   //   };

//   //   // 1) filter only by date (used by Submit) -> returns dateFilteredData
//   //   const filterByDateOnly = (
//   //     allData: DepositRow[],
//   //     startDateStr?: string,
//   //     endDateStr?: string
//   //   ) => {
//   //     const start = parseISODate(startDateStr);
//   //     const end = parseISODate(endDateStr);
//   //     if (!start || !end) return [];
//   //     const s = startOfDay(start).getTime();
//   //     const e = endOfDay(end).getTime();
//   //     return allData.filter((r) => {
//   //       const rd = parseISODate(r.date);
//   //       if (!rd) return false;
//   //       const t = rd.getTime();
//   //       return t >= s && t <= e;
//   //     });
//   //   };

//   // 2) apply search over dateFilteredData and return filteredBySearch
//   const applySearchOnDateFiltered = (
//     dateFiltered: DepositRow[],
//     search: string
//   ) => {
//     const sv = (search || "").trim().toLowerCase();
//     if (!sv) return [...dateFiltered];
//     return dateFiltered.filter(
//       (r) =>
//         (r._id || "").toString().toLowerCase().includes(sv) ||
//         (r.mobile || "").toString().toLowerCase().includes(sv) ||
//         (r.user_name || "").toString().toLowerCase().includes(sv) ||
//         (r.deposit_type || "").toString().toLowerCase().includes(sv) ||
//         (r.amount || "").toString().toLowerCase().includes(sv)
//     );
//   };

//   // paginate and set table states (from any fullFiltered array)
//   const paginateAndSet = (
//     fullFiltered: DepositRow[],
//     page: number,
//     limit: number
//   ) => {
//     const total = fullFiltered.length;
//     const currentPage = Math.max(1, page || 1);
//     const startIndex = (currentPage - 1) * limit;
//     const slice = fullFiltered.slice(startIndex, startIndex + limit);

//     setCompleteData_state((prev: any) => ({
//       ...prev,
//       data_report_full: fullFiltered,
//       data_report: slice,
//       recordsFiltered: total,
//       limit,
//     }));
//   };

//   //deposit type history -

//   // const [dpstData, setData] = useState<any[]>([]);
//   const [modalStates, setModalStates] = useState({
//     user: false,
//     admin: false,
//     pg: false,
//   });
//   const [UdpstAmt, setUdpstAmt] = useState<Number>(0);
//   const [AdpstAmt, setAdpstAmt] = useState<Number>(0);

//   const [depositData, setdepositData] = useState<Depositobj>({
//     user: [],
//     admin: [],
//     pg: [],
//   });

//   const getHistoryData = async (id: Number) => {
//     // console.log(
//     //   "fieldIndex-",
//     //   showEntries_state.fieldIndex,
//     //   " order - ",
//     //   showEntries_state.order
//     // );
//     console.log("id-", id)
//     const { start_date, end_date } = completeData_state;

//     try {
//       // if (modalType === "manual") {
//       const resp = await axiosHandle.post(
//         `admin/get-auto-deposite-history`,
//         {
//           length: 10,
//           start: 0,
//           fieldIndex: 0,
//           order: -1,
//           searchValue,
//           start_deposit_date: start_date,
//           end_deposit_date: end_date,
//           type: id,
//         },
//         "get manual deposit request history"
//       );
//       if (resp) {
//         console.log("getHistoryData response", resp);
//         if (id == 19) {
//           setdepositData((prev: any) => ({
//             ...prev,
//             user: resp.data,
//           }));
//         } else if (id == 1) {
//           setdepositData((prev: any) => ({
//             ...prev,
//             admin: resp.data,
//           }));
//         } else {
//           setdepositData((prev: any) => ({
//             ...prev,
//             pg: resp.data,
//           }));
//         }
//       }

//       //  else if (modalType === "automatic") {
//       //   const resp = await axiosHandle.post(
//       //     `admin/get-auto-deposite-history`,
//       //     {
//       //        ...showEntries_state, type: 5
//       //        },
//       //     "get deposit request history "
//       //   );
//       //   if (resp) {
//       //     console.log("automatic deposit request history Data ", resp);
//       //     setpgHistoryData(resp.data);
//       //   }
//       // }
//       // else if (modalType === "history") {
//       //   const resp = await axiosHandle.post(
//       //     `admin/user-wallet-transaction-history-data-table-grid-data/${ID}`,
//       //     { ...showEntries_state, type: 0 },
//       //     "get History"
//       //   );
//       //   if (resp) {
//       //     console.log("History Data ", resp);
//       //     setHistoryData(resp.data);
//       //   }
//       // }
//     } catch (error) {
//       console.log("Error in fetching deposit request type data ", error);
//     }
//   };

//   const openModal = (modalType: string, id: Number) => {
//     getHistoryData(id);
//     setModalStates((prev) => ({ ...prev, [modalType]: true }));
//   };
//   const closeModal = (modalType: string) => {
//     setModalStates((prev) => ({ ...prev, [modalType]: false }));
//   };

//   // Submit = filter by date only, compute totals (date scope), then apply current search & paginate
//   const get_report_data = async () => {
//     const { start_date, end_date, limit } = completeData_state;
//     const errors: { [k: string]: string } = {};
//     if (!start_date) errors.start_date = "Start Date is required";
//     if (!end_date) errors.end_date = "End Date is required";
//     setFormErrors(errors);
//     if (Object.keys(errors).length > 0) return;

//     try {
//       setCustomLoader_state((prev) => ({ ...prev, submit: true }));

//       // date-only filter
//       // const dateFiltered = filterByDateOnly(ALL_DEPOSIT_DATA, start_date, end_date);

//       // // totals computed from date filtered dataset (as requested)
//       // const total_deposits = dateFiltered.reduce((s, r) => s + Number(r.amount || 0), 0);
//       // const total_transactions = dateFiltered.length;

//       // // set dateFilteredData in state
//       // setCompleteData_state((prev: any) => ({
//       //     ...prev,
//       //     dateFilteredData: dateFiltered,
//       //     total_deposits,
//       //     total_transactions,
//       // }));

//       // // reset to first page
//       // setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));

//       // // apply current search immediately on the newly date-filtered data and paginate
//       // const filteredBySearch = applySearchOnDateFiltered(dateFiltered, searchValue);
//       // const limit = completeData_state.limit || 10;
//       // paginateAndSet(filteredBySearch, 1, limit);
//       const page = currentPage_state.withdraw_history || 1;

//       const response = await axiosHandle.post(
//         "admin/get-auto-deposite-history",
//         {
//           length: limit,
//           start: page,
//           fieldIndex: 0,
//           order: -1,
//           searchValue,
//           start_deposit_date: start_date,
//           end_deposit_date: end_date,
//           type: 0,
//         },
//         "Deposit Transactions"
//       );

//       if (response?.success) {
//         console.log("Deposit Transactions", response);
//         const { data, recordsFiltered, deposit_amt, limit } = response;

//         setCompleteData_state((prev: any) => ({
//           ...prev,
//           data_report: data || [],
//           data_report_full: data || [],
//           recordsFiltered: recordsFiltered || 0,
//           limit: limit || 10,
//           total_deposits: deposit_amt || 0,
//           total_transactions: data?.length,
//         }));
//         setAdpstAmt(response.total_admin_deposit)
//         setUdpstAmt(response.total_user_deposit)
//       }
//       setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));
//     } catch (err) {
//       console.error("Error filtering data (client-side):", err);
//     } finally {
//       setCustomLoader_state((prev) => ({ ...prev, submit: false }));
//     }
//   };

//   // Whenever searchValue changes -> apply search over current dateFilteredData and go to first page (immediate)
//   useEffect(() => {
//     const dateFiltered: DepositRow[] =
//       completeData_state.dateFilteredData || [];
//     const filteredBySearch = applySearchOnDateFiltered(
//       dateFiltered,
//       searchValue
//     );
//     // reset to page 1 on new search
//     setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));
//     paginateAndSet(filteredBySearch, 1, completeData_state.limit || 10);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [searchValue]);

//   // Whenever limit changes (Show entries), apply pagination on current filtered-by-search data instantly
//   useEffect(() => {
//     const full = completeData_state.data_report_full || [];
//     // reset to page 1 on limit change
//     setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));
//     paginateAndSet(full, 1, completeData_state.limit || 10);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [completeData_state.limit]);

//   // When page changes, slice appropriate page from current data_report_full
//   useEffect(() => {
//     const full = completeData_state.data_report_full || [];
//     const page = currentPage_state.deposit_history || 1;
//     const limit = completeData_state.limit || 10;
//     paginateAndSet(full, page, limit);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage_state.deposit_history]);

//   // export full filtered results (not only current page)
//   const exportData = (type: string) => {
//     const full = completeData_state.data_report_full || [];
//     const headers = [
//       "ID",
//       "Mobile",
//       "Username",
//       "Before Wallet",
//       "Amount",
//       "Deposit Type",
//       "Date",
//     ];
//     const rows = full.map((r: DepositRow, i: number) => [
//       i + 1,
//       r.mobile,
//       r.user_name,
//       r.before_wallet,
//       r.amount,
//       r.insert_date,
//     ]);
//     exportDataUtil(type as any, headers, rows, "deposit_report");
//     setExportDropdownOpen(false);
//   };

//   // dropdown outside click
//   useEffect(() => {
//     function handleClickOutside(event: any) {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setExportDropdownOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // initial first-time populate: run get_report_data on mount (so default date range is applied)
//   useEffect(() => {
//     get_report_data();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   return (
//     <main className="mx-auto space-y-6">
//       <h2 className="text-lg font-bold text-gray-800">DEPOSIT TRANSACTIONS</h2>
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-6 relative">
//         <div className="flex flex-wrap gap-4 items-end mb-2">
//           {/* Start Date */}
//           <div className="flex flex-col w-full sm:w-52 relative">
//             <label className="text-sm font-medium text-gray-700 mb-1">
//               Start Date
//             </label>
//             <input
//               type="date"
//               value={completeData_state.start_date}
//               className="border rounded px-3 py-2 text-sm"
//               onChange={(e) =>
//                 setCompleteData_state((prev: any) => ({
//                   ...prev,
//                   start_date: e.target.value,
//                 }))
//               }
//             />
//             {formErrors.start_date && (
//               <span className="text-red-500 text-xs mt-1 absolute bottom-[-18px]">
//                 {formErrors.start_date}
//               </span>
//             )}
//           </div>

//           {/* End Date */}
//           <div className="flex flex-col w-full sm:w-52 relative">
//             <label className="text-sm font-medium text-gray-700 mb-1">
//               End Date
//             </label>
//             <input
//               type="date"
//               value={completeData_state.end_date}
//               className="border rounded px-3 py-2 text-sm"
//               onChange={(e) =>
//                 setCompleteData_state((prev: any) => ({
//                   ...prev,
//                   end_date: e.target.value,
//                 }))
//               }
//             />
//             {formErrors.end_date && (
//               <span className="text-red-500 text-xs mt-1 absolute bottom-[-18px]">
//                 {formErrors.end_date}
//               </span>
//             )}
//           </div>

//           {/* Submit Button */}
//           <div className="flex flex-col w-full sm:w-auto mt-4">
//             <button
//               onClick={get_report_data}
//               disabled={customLoader_state.submit}
//               className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
//                         ${
//                           customLoader_state.submit
//                             ? "bg-blue-400 cursor-not-allowed text-white"
//                             : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//                         }`}
//             >
//               {customLoader_state.submit ? "Submitting..." : "Submit"}
//             </button>
//           </div>
//         </div>
//       </section>

//       {/* Summary Section */}
//       <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
//         <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
//           {/* Total Deposits */}
//           <div className="text-center sm:text-left">
//             <h3 className="text-lg font-semibold text-gray-600 mb-2">
//               Total Deposits
//             </h3>
//             <p className="text-3xl font-bold text-blue-600">
//               ₹{Number(completeData_state.total_deposits || 0).toFixed(2)}
//             </p>
//           </div>

//           {/* Admin Deposit Buttons */}
//           <div className="flex gap-3 border-gray-400">
//             <button
//               className="px-4 py-2 cursor-pointer text-white rounded-lg font-medium  bg-gray-100 hover:bg-gray-200 transition-colors duration-200 shadow-sm"
//               onClick={() => {
//                 // alert("history of deposit by admin will display here")
//                 openModal("user", 19);
//               }}
//             >
//               <h3 className="text-lg font-semibold text-gray-600 mb-2">
//                 User Deposit
//               </h3>
//               <p className="text-xl font-bold text-blue-600">
//                 ₹{Number(UdpstAmt || 0).toFixed(2)}
//               </p>
//             </button>
//             {/* User Manual Button */}
//             <button
//               className="px-4 py-2 cursor-pointer text-white rounded-lg font-medium border-gray-400 bg-gray-100 hover:bg-gray-200 transition-colors duration-200 shadow-sm"
//               onClick={() => {
//                 // alert("history of deposit by user will display here")
//                 openModal("admin", 1);
//               }}
//               >
//               <h3 className="text-lg font-semibold text-gray-600 mb-2">
//                 Admin Deposit
//               </h3>
//               <p className="text-xl font-bold text-blue-600">
//                 ₹{Number(AdpstAmt || 0).toFixed(2)}
//               </p>
//               {/* Payment Gateway Button */}
//             </button>
//             <button
//               className="px-4 py-2 cursor-pointer text-white border-gray-600 bg-gray-100 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 shadow-sm"
//               onClick={() => {
//                 openModal("pg", 13);
//               }}
//             >
//               <h3 className="text-lg font-semibold text-gray-600 mb-2">
//                 Payment Gateway
//               </h3>
//               <p className="text-xl font-bold text-blue-600">
//                 ₹{Number(0).toFixed(2)}
//               </p>
//             </button>
//           </div>

//           {/* Total Transactions */}
//           <div className="text-center sm:text-left">
//             <h3 className="text-lg font-semibold text-gray-600 mb-2">
//               Total Transactions
//             </h3>
//             <p className="text-2xl font-bold text-gray-800">
//               {completeData_state.total_transactions || 0}
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* Table Section */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <div className="flex justify-between">
//           <h2 className="font-semibold text-gray-800 text-lg">
//             Deposit History
//           </h2>
//           {/* Export Dropdown */}
//           <div className="relative" ref={dropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>
//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Controls */}
//         <div className="flex justify-between items-center flex-wrap">
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">
//               Show
//             </label>
//             <select
//               id="entries"
//               className="border border-gray-300 rounded px-2 py-1"
//               value={completeData_state.limit}
//               onChange={(e) =>
//                 setCompleteData_state((prev: any) => ({
//                   ...prev,
//                   limit: Number(e.target.value),
//                 }))
//               }
//             >
//               {options.map((value, index) => (
//                 <option key={index} value={value.option}>
//                   {value.option}
//                 </option>
//               ))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           {/* Search + Export */}
//           <div className="flex items-center gap-4">
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="text-sm mr-2 text-gray-600">
//                 Search:
//               </label>
//               <input
//                 id="search"
//                 type="text"
//                 placeholder="Search here..."
//                 value={searchValue}
//                 className="border border-gray-300 rounded px-2 py-1"
//                 onChange={(e) => setSearchValue(e.target.value)}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full table-auto border-collapse text-sm">
//             <thead>
//               <tr className="bg-gray-100">
//                 {[
//                   "ID",
//                   "Mobile",
//                   "Username",
//                   "Before Wallet",
//                   "Amount",
//                   "Date",
//                 ].map((label, i) => (
//                   <th
//                     key={i}
//                     className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700"
//                   >
//                     {label}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {customLoader_state.table ? (
//                 <tr>
//                   <td colSpan={6} className="py-6 text-center">
//                     {/* <CustomLoader height="300px" /> */}
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
//                   </td>
//                 </tr>
//               ) : (completeData_state.data_report || []).length > 0 ? (
//                 (completeData_state.data_report || []).map(
//                   (row: DepositRow, index: number) => (
//                     <tr key={row._id || index + 1} className="hover:bg-gray-50">
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                         {index + 1}
//                       </td>
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                         {row.mobile}
//                       </td>
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                         {row.user_name}
//                       </td>
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                        ₹{Number(row.before_wallet).toFixed(2)}
//                       </td>
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                         ₹{Number(row.amount).toFixed(2)}
//                       </td>
//                       <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                         {row.insert_date}
//                       </td>
//                     </tr>
//                   )
//                 )
//               ) : (
//                 <tr>
//                   <td
//                     colSpan={6}
//                     className="py-6 text-center text-gray-500 text-sm"
//                   >
//                     No records found
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Admin Deposit Popup */}

//         <Modal
//           isOpen={modalStates.admin}
//           onClose={() => closeModal("admin")}
//           size="6xl"
//           labelledById="historyTitle"
//         >
//           <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-max max-w-[90vw]">
//             <div className="flex justify-between items-center p-4 border-b">
//               <h3 id="historyTitle" className="text-xl font-semibold">
//                 Admin Deposit
//               </h3>
//               <button
//                 onClick={() => closeModal("admin")}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="p-4">
//               {/* Controls */}
//               {/*<div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
//                     placeholder="2025-07-24 - 2025-08-2"
//                     readOnly
//                   />
//                   <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
//                     <option>All</option>
//                   </select>
//                 </div>

//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm text-gray-600">Show</span>
//                     <select
//                       className="border border-gray-300 rounded px-2 py-2 text-sm"
//                       value={modalEntries.history}
//                       onChange={(e) =>
//                         setModalEntries((prev) => ({
//                           ...prev,
//                           history: Number(e.target.value),
//                         }))
//                       }
//                     >
//                       {options.map((v, i) => (
//                         <option key={i} value={v.option}>
//                           {v.option}
//                         </option>
//                       ))}
//                     </select>
//                     <span className="text-sm text-gray-600">entries</span>
//                   </div>

//                    <div className="flex gap-2">
//                     <ExportButton
//                       headers={[
//                         "ID",
//                         "Before Wallet",
//                         "Amount",
//                         "After Wallet",
//                         "Remark",
//                         "Date",
//                         "Admin Name",
//                         "Role",
//                       ]}
//                       rows={dpstData.map((item, index) => [
//                         index + 1,
//                         item.before_wallet,
//                         item.amount,
//                         [2, 3, 5].includes(item.amount_status)
//                           ? item.before_wallet - item.amount
//                           : item.before_wallet + item.amount,
//                         item.transaction_note,
//                         item.insert_date,
//                         item.admin_name,
//                         item.admin_type,
//                       ])}
//                       fileName="history"
//                     />
//                     <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
//                       Columns
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
//                     value={modalSearch.pgHistory}
//                     onChange={(e) =>
//                       setModalSearch((prev) => ({
//                         ...prev,
//                         pgHistory: e.target.value,
//                       }))
//                     }
//                     placeholder="Search..."
//                   />
//                 </div> */}
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="border-collapse text-sm w-full">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {[
//                       "ID",
//                       "Before Wallet",
//                       "Amount",
//                       "After Wallet",
//                       "Remark",
//                       "Date",
//                       "Admin Name",
//                       "Role",
//                     ].map((label, i) => (
//                       <th
//                         key={i}
//                         className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50"
//                         // className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50
//                         //    ${ !["Amount", "Date"].includes(label)
//                         //     ? ""
//                         //     : "cursor-pointer min-w-[120px]"}
//                         //     `}
//                         // onClick={
//                         //   ["Amount", "Date"].includes(label)
//                         //     ? () => orderDir_handler("history", i)
//                         //     : undefined
//                         // }
//                       >
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {/* {["Amount", "Date"].includes(label) &&
//                               (showEntries_state.fieldIndex === i ? (
//                                 showEntries_state.order === 1 ? (
//                                   <ChevronUp size={16} />
//                                 ) : (
//                                   <ChevronDown size={16} />
//                                 )
//                               ) : (
//                                 <ChevronDown size={16} className="opacity-30" />
//                               ))} */}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {depositData.admin.length > 0 ? (
//                     depositData.admin.map((item: any, idx: number) => (
//                       <tr key={item.id} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {idx + 1}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.before_wallet}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {[2, 3, 5].includes(item.amount_status)
//                             ? item.before_wallet - item.amount
//                             : item.before_wallet + item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.transaction_note}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
//                           {item.insert_date}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_name}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_type}
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td
//                         colSpan={7}
//                         className="text-center py-6 text-gray-500"
//                       >
//                         No data available in table
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//           {/* </div> */}
//         </Modal>

//         {/* User Deposit Popup */}
//         <Modal
//           isOpen={modalStates.user}
//           onClose={() => closeModal("user")}
//           size="6xl"
//           labelledById="historyTitle"
//         >
//           <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-max max-w-[90vw]">
//             <div className="flex justify-between items-center p-4 border-b">
//               <h3 id="historyTitle" className="text-xl font-semibold">
//                 User Deposit
//               </h3>
//               <button
//                 onClick={() => closeModal("user")}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="p-4">
//               {/* Controls */}
//               {/*<div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
//                     placeholder="2025-07-24 - 2025-08-2"
//                     readOnly
//                   />
//                   <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
//                     <option>All</option>
//                   </select>
//                 </div>

//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm text-gray-600">Show</span>
//                     <select
//                       className="border border-gray-300 rounded px-2 py-2 text-sm"
//                       value={modalEntries.history}
//                       onChange={(e) =>
//                         setModalEntries((prev) => ({
//                           ...prev,
//                           history: Number(e.target.value),
//                         }))
//                       }
//                     >
//                       {options.map((v, i) => (
//                         <option key={i} value={v.option}>
//                           {v.option}
//                         </option>
//                       ))}
//                     </select>
//                     <span className="text-sm text-gray-600">entries</span>
//                   </div>

//                    <div className="flex gap-2">
//                     <ExportButton
//                       headers={[
//                         "ID",
//                         "Before Wallet",
//                         "Amount",
//                         "After Wallet",
//                         "Remark",
//                         "Date",
//                         "Admin Name",
//                         "Role",
//                       ]}
//                       rows={dpstData.map((item, index) => [
//                         index + 1,
//                         item.before_wallet,
//                         item.amount,
//                         [2, 3, 5].includes(item.amount_status)
//                           ? item.before_wallet - item.amount
//                           : item.before_wallet + item.amount,
//                         item.transaction_note,
//                         item.insert_date,
//                         item.admin_name,
//                         item.admin_type,
//                       ])}
//                       fileName="history"
//                     />
//                     <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
//                       Columns
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
//                     value={modalSearch.pgHistory}
//                     onChange={(e) =>
//                       setModalSearch((prev) => ({
//                         ...prev,
//                         pgHistory: e.target.value,
//                       }))
//                     }
//                     placeholder="Search..."
//                   />
//                 </div> */}
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="border-collapse text-sm w-full">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {[
//                       "ID",
//                       "Before Wallet",
//                       "Amount",
//                       "After Wallet",
//                       "Remark",
//                       "Date",
//                       "Admin Name",
//                       "Role",
//                     ].map((label, i) => (
//                       <th
//                         key={i}
//                         className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50"
//                         // className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50
//                         //    ${ !["Amount", "Date"].includes(label)
//                         //     ? ""
//                         //     : "cursor-pointer min-w-[120px]"}
//                         //     `}
//                         // onClick={
//                         //   ["Amount", "Date"].includes(label)
//                         //     ? () => orderDir_handler("history", i)
//                         //     : undefined
//                         // }
//                       >
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {/* {["Amount", "Date"].includes(label) &&
//                               (showEntries_state.fieldIndex === i ? (
//                                 showEntries_state.order === 1 ? (
//                                   <ChevronUp size={16} />
//                                 ) : (
//                                   <ChevronDown size={16} />
//                                 )
//                               ) : (
//                                 <ChevronDown size={16} className="opacity-30" />
//                               ))} */}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {depositData.user.length > 0 ? (
//                     depositData.user.map((item: any, idx: number) => (
//                       <tr key={item.id} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {idx + 1}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.before_wallet}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {[2, 3, 5].includes(item.amount_status)
//                             ? item.before_wallet - item.amount
//                             : item.before_wallet + item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.transaction_note}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
//                           {item.insert_date}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_name}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_type}
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td
//                         colSpan={7}
//                         className="text-center py-6 text-gray-500"
//                       >
//                         No data available in table
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//           {/* </div> */}
//         </Modal>

//         {/* PG Deposit Popup */}
//         <Modal
//           isOpen={modalStates.pg}
//           onClose={() => closeModal("user")}
//           size="6xl"
//           labelledById="historyTitle"
//         >
//           <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-max max-w-[90vw]">
//             <div className="flex justify-between items-center p-4 border-b">
//               <h3 id="historyTitle" className="text-xl font-semibold">
//                 Payment Gateway
//               </h3>
//               <button
//                 onClick={() => closeModal("pg")}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="p-4">
//               {/* Controls */}
//               {/*<div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
//                     placeholder="2025-07-24 - 2025-08-2"
//                     readOnly
//                   />
//                   <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
//                     <option>All</option>
//                   </select>
//                 </div>

//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm text-gray-600">Show</span>
//                     <select
//                       className="border border-gray-300 rounded px-2 py-2 text-sm"
//                       value={modalEntries.history}
//                       onChange={(e) =>
//                         setModalEntries((prev) => ({
//                           ...prev,
//                           history: Number(e.target.value),
//                         }))
//                       }
//                     >
//                       {options.map((v, i) => (
//                         <option key={i} value={v.option}>
//                           {v.option}
//                         </option>
//                       ))}
//                     </select>
//                     <span className="text-sm text-gray-600">entries</span>
//                   </div>

//                    <div className="flex gap-2">
//                     <ExportButton
//                       headers={[
//                         "ID",
//                         "Before Wallet",
//                         "Amount",
//                         "After Wallet",
//                         "Remark",
//                         "Date",
//                         "Admin Name",
//                         "Role",
//                       ]}
//                       rows={dpstData.map((item, index) => [
//                         index + 1,
//                         item.before_wallet,
//                         item.amount,
//                         [2, 3, 5].includes(item.amount_status)
//                           ? item.before_wallet - item.amount
//                           : item.before_wallet + item.amount,
//                         item.transaction_note,
//                         item.insert_date,
//                         item.admin_name,
//                         item.admin_type,
//                       ])}
//                       fileName="history"
//                     />
//                     <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
//                       Columns
//                     </button>
//                   </div>
//                 </div>

//                 <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
//                   <input
//                     type="text"
//                     className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
//                     value={modalSearch.pgHistory}
//                     onChange={(e) =>
//                       setModalSearch((prev) => ({
//                         ...prev,
//                         pgHistory: e.target.value,
//                       }))
//                     }
//                     placeholder="Search..."
//                   />
//                 </div> */}
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="border-collapse text-sm w-full">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {[
//                       "ID",
//                       "Before Wallet",
//                       "Amount",
//                       "After Wallet",
//                       "Remark",
//                       "Date",
//                       "Admin Name",
//                       "Role",
//                     ].map((label, i) => (
//                       <th
//                         key={i}
//                         className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50"
//                         // className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50
//                         //    ${ !["Amount", "Date"].includes(label)
//                         //     ? ""
//                         //     : "cursor-pointer min-w-[120px]"}
//                         //     `}
//                         // onClick={
//                         //   ["Amount", "Date"].includes(label)
//                         //     ? () => orderDir_handler("history", i)
//                         //     : undefined
//                         // }
//                       >
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {/* {["Amount", "Date"].includes(label) &&
//                               (showEntries_state.fieldIndex === i ? (
//                                 showEntries_state.order === 1 ? (
//                                   <ChevronUp size={16} />
//                                 ) : (
//                                   <ChevronDown size={16} />
//                                 )
//                               ) : (
//                                 <ChevronDown size={16} className="opacity-30" />
//                               ))} */}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {depositData.pg.length > 0 ? (
//                     depositData.pg.map((item: any, idx: number) => (
//                       <tr key={item.id} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {idx + 1}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.before_wallet}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {[2, 3, 5].includes(item.amount_status)
//                             ? item.before_wallet - item.amount
//                             : item.before_wallet + item.amount}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.transaction_note}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
//                           {item.insert_date}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_name}
//                         </td>
//                         <td className="border border-gray-200 px-3 py-2.5 text-center">
//                           {item.admin_type}
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td
//                         colSpan={7}
//                         className="text-center py-6 text-gray-500"
//                       >
//                         No data available in table
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//           {/* </div> */}
//         </Modal>

//         {/* Pagination */}
//         {completeData_state?.recordsFiltered > completeData_state?.limit && (
//           <Pagination
//             recordsFiltered={completeData_state?.recordsFiltered}
//             limit={completeData_state?.limit}
//             totalPages={Math.ceil(
//               completeData_state?.recordsFiltered / completeData_state?.limit
//             )}
//             currentPage_state={currentPage_state.deposit_history}
//             property_name="deposit_history"
//             setCurrentPage_state={setCurrentPage_state}
//           />
//         )}
//       </section>
//     </main>
//   );
// };

// export default DepositTransactions;

import { useEffect, useRef, useState } from "react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";

type DepositRow = {
  _id: string;
  mobile: string;
  user_name: string;
  before_wallet: number;
  amount: number;
  deposit_type: string;
  insert_date: string;
  amount_status: number;
  transaction_note: string;
};

const remarkObject: { [key: number]: string } = {
  1: "Admin Deposit",
  19: "User Deposit", 
  8 : "Winning Amount"
};
/** helper: today / yesterday default */
const getTodayStr = (day?: 1) => {
  const date = new Date();
  if (day === 1) date.setDate(date.getDate() - 1);
  return date.toISOString().split("T")[0];
};

const DepositTransactions: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    submit: false,
    table: false,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    deposit_history: 1,
  });

  // UI state for showing rows (search, sort, pagination operate on filteredFullData)
  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: -1,
    order: -1,
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    start_date: getTodayStr(),
    end_date: getTodayStr(),
    dateFilteredData: [] as DepositRow[],
    total_deposits: 0,
    user_deposits: 0,
    admin_deposits: 0,
    pg_deposits: 0,
    total_transactions: 0,
    data_report_full: [] as DepositRow[],
    data_report: [] as DepositRow[],
    recordsFiltered: 0,
    limit: 10,
    // Add deposit type filter
    deposit_type: 0, // 0 = All, 19 = User, 1 = Admin, 13 = PG
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  // const [searchValue, setSearchValue] = useState<string>("");

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Header mapping for sorting
  // const headerFieldsMap: Record<number, string | null> = {
  //   0: null, // "ID"
  //   1: "mobile",
  //   2: "user_name",
  //   3: "before_wallet",
  //   4: "amount",
  //   5: "insert_date",
  // };

  // Sorting handler
  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  // Apply search filter
  // const applySearchOnDateFiltered = (
  //   dateFiltered: DepositRow[],
  //   search: string
  // ) => {
  //   const sv = (search || "").trim().toLowerCase();
  //   if (!sv) return [...dateFiltered];
  //   return dateFiltered.filter(
  //     (r) =>
  //       (r._id || "").toString().toLowerCase().includes(sv) ||
  //       (r.mobile || "").toString().toLowerCase().includes(sv) ||
  //       (r.user_name || "").toString().toLowerCase().includes(sv) ||
  //       (r.deposit_type || "").toString().toLowerCase().includes(sv) ||
  //       (r.amount || "").toString().toLowerCase().includes(sv)
  //   );
  // };

  // Main function to fetch data with all filters
  const get_report_data = async () => {
    const { start_date, end_date, deposit_type } = completeData_state;
    const { length, fieldIndex, order, searchValue } = showEntries_state;
    const page = currentPage_state.deposit_history || 1;

    const errors: { [k: string]: string } = {};
    if (!start_date) errors.start_date = "Start Date is required";
    if (!end_date) errors.end_date = "End Date is required";
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      setCustomLoader_state((prev) => ({ ...prev, submit: true, table: true }));

      const response = await axiosHandle.post(
        "admin/get-auto-deposite-history",
        {
          length,
          start: (page - 1) * length,
          fieldIndex: fieldIndex !== -1 ? fieldIndex : 0,
          order: order !== -1 ? order : -1,
          searchValue: searchValue || "",
          start_deposit_date: start_date,
          end_deposit_date: end_date,
          type: deposit_type,
          accessing : "3-2"
        },
        "Deposit Transactions"
      );

      if (response?.success) {
        console.log("Deposit Transactions", response);
        const {
          data,
          recordsFiltered,
          deposit_amt,
          total_user_deposit,
          total_admin_deposit,
          total_pg_deposit,
        } = response;

        setCompleteData_state((prev: any) => ({
          ...prev,
          data_report: data || [],
          data_report_full: data || [],
          recordsFiltered: recordsFiltered || 0,
          total_deposits: deposit_amt || 0,
          user_deposits: total_user_deposit || 0,
          admin_deposits: total_admin_deposit || 0,
          pg_deposits: total_pg_deposit || 0,
          total_transactions: data?.length || 0,
        }));
      }
    } catch (err) {
      console.error("Error fetching deposit data:", err);
      setCompleteData_state((prev: any) => ({
        ...prev,
        data_report: [],
        data_report_full: [],
        recordsFiltered: 0,
        total_deposits: 0,
        total_transactions: 0,
      }));
    } finally {
      setCustomLoader_state((prev) => ({
        ...prev,
        submit: false,
        table: false,
      }));
    }
  };

  // Handle deposit type filter change
  const handleDepositTypeChange = (type: number) => {
    setCompleteData_state((prev: any) => ({
      ...prev,
      deposit_type: type,
    }));
    setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));
  };

  // Handle form input changes
  const handleInputChange = (field: string, value: any) => {
    setCompleteData_state((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle show entries state changes
  const handleShowEntriesChange = (field: string, value: any) => {
    setShowEntries_state((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Fetch data when filters change
  useEffect(() => {
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    completeData_state.deposit_type,
    showEntries_state.length,
    showEntries_state.fieldIndex,
    showEntries_state.order,
    showEntries_state.searchValue,
    currentPage_state.deposit_history,
  ]);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage_state((prev) => ({ ...prev, deposit_history: 1 }));
  }, [showEntries_state.searchValue]);

  // export full filtered results
  const exportData = (type: string) => {
    const full = completeData_state.data_report_full || [];
    const headers = [
      "ID",
      "Mobile",
      "Username",
      "Before Wallet",
      "Amount",
      "Date",
    ];
    const rows = full.map((r: DepositRow, i: number) => [
      i + 1,
      r.mobile,
      r.user_name,
      r.before_wallet,
      r.amount,
      r.insert_date,
    ]);
    exportDataUtil(type as any, headers, rows, "deposit_report");
    setExportDropdownOpen(false);
  };

  // dropdown outside click
  useEffect(() => {
    function handleClickOutside(event: any) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setExportDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // initial first-time populate
  useEffect(() => {
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
// let key
  return (
    <main className="mx-auto space-y-6">
      <h2 className="text-lg font-bold text-gray-800">DEPOSIT TRANSACTIONS</h2>

      {/* Filters */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-6 relative">
        <div className="flex flex-wrap gap-4 items-end mb-2">
          {/* Start Date */}
          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={completeData_state.start_date}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) => handleInputChange("start_date", e.target.value)}
            />
            {formErrors.start_date && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-18px]">
                {formErrors.start_date}
              </span>
            )}
          </div>

          {/* End Date */}
          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={completeData_state.end_date}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) => handleInputChange("end_date", e.target.value)}
            />
            {formErrors.end_date && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-18px]">
                {formErrors.end_date}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex flex-col w-full sm:w-auto mt-4">
            <button
              onClick={get_report_data}
              disabled={customLoader_state.submit}
              className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                        ${
                          customLoader_state.submit
                            ? "bg-blue-400 cursor-not-allowed text-white"
                            : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                        }`}
            >
              {customLoader_state.submit ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </section>

      {/* Summary Section with Deposit Type Filters */}
      <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Total Deposits */}
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Total Deposits
            </h3>
            <p className="text-3xl font-bold text-blue-600">
              ₹{Number(completeData_state.total_deposits || 0).toFixed(2)}
            </p>
          </div>

          {/* Deposit Type Filters */}
          <div className="flex gap-3">
            <button
              className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors duration-200 shadow-sm ${
                completeData_state.deposit_type === 0
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => handleDepositTypeChange(0)}
            >
              All Deposits
            </button>
            <button
              className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors duration-200 shadow-sm ${
                completeData_state.deposit_type === 19
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => handleDepositTypeChange(19)}
            >
              User Deposit
              <p className="text-xl font-bold ">
                ₹{Number(completeData_state.user_deposits || 0).toFixed(2)}
              </p>
            </button>
            <button
              className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors duration-200 shadow-sm ${
                completeData_state.deposit_type === 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => handleDepositTypeChange(1)}
            >
              Admin Deposit
              <p className="text-xl font-bold ">
                ₹{Number(completeData_state.admin_deposits || 0).toFixed(2)}
              </p>
            </button>
            <button
              className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors duration-200 shadow-sm ${
                completeData_state.deposit_type === 13
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => handleDepositTypeChange(13)}
            >
              Payment Gateway
              <p className="text-xl font-bold ">
                ₹{Number(completeData_state.pg_deposits || 0).toFixed(2)}
              </p>
            </button>
          </div>

          {/* Total Transactions */}
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Total Transactions
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {completeData_state.total_transactions || 0}
            </p>
          </div>
        </div>
      </section>

      {/* Table Section */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <div className="flex justify-between">
          <h2 className="font-semibold text-gray-800 text-lg">
            Deposit History
          </h2>
          {/* Export Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
            >
              Export
            </button>
            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
                {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => exportData(opt.toLowerCase())}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center flex-wrap">
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">
              Show
            </label>
            <select
              id="entries"
              className="border border-gray-300 rounded px-2 py-1"
              value={showEntries_state.length}
              onChange={(e) =>
                handleShowEntriesChange("length", Number(e.target.value))
              }
            >
              {options.map((value, index) => (
                <option key={index} value={value.option}>
                  {value.option}
                </option>
              ))}
            </select>
            <span className="ml-2">entries</span>
          </div>

          {/* Search */}
          <div className="flex items-center text-sm">
            <label htmlFor="search" className="text-sm mr-2 text-gray-600">
              Search:
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search here..."
              value={showEntries_state.searchValue}
              className="border border-gray-300 rounded px-2 py-1"
              onChange={(e) =>
                handleShowEntriesChange("searchValue", e.target.value)
              }
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "ID",
                  "Mobile",
                  "Username",
                  "Before Wallet",
                  "Amount",
                  "After Wallet",
                  "Remark",
                  "Date",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${
                      ["Amount", "Before Wallet", "Date"].includes(label)
                        ? "cursor-pointer min-w-[120px]"
                        : ""
                    }`}
                    onClick={
                      ["Amount", "Before Wallet", "Date"].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Amount", "Before Wallet", "Date"].includes(label) &&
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
              {customLoader_state.table ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center">
                    <div className="flex items-center justify-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : (completeData_state.data_report || []).length > 0 ? (
                (completeData_state.data_report || []).map(
                  (row: DepositRow, index: number) => (
                    <tr key={row._id || index + 1} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {index + 1}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {row.mobile}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {row.user_name}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        ₹{Number(row.before_wallet).toFixed(2)}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        ₹{Number(row.amount).toFixed(2)}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        ₹
                        {(
                          Number(row.before_wallet) + Number(row.amount)
                        ).toFixed(2)}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {remarkObject[row.amount_status] }
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {row.insert_date}
                      </td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 text-center text-gray-500 text-sm"
                  >
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {completeData_state?.recordsFiltered > showEntries_state.length && (
          <Pagination
            recordsFiltered={completeData_state?.recordsFiltered}
            limit={showEntries_state.length}
            totalPages={Math.ceil(
              completeData_state?.recordsFiltered / showEntries_state.length
            )}
            currentPage_state={currentPage_state.deposit_history}
            property_name="deposit_history"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </section>
    </main>
  );
};

export default DepositTransactions;
