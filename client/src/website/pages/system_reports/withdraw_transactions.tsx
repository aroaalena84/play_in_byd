import { useEffect, useRef, useState } from "react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";

type WithdrawRow = {
  _id: string;
  mobile: string;
  user_name: string;
  amount: number;
  fund_status: number; // 0 = Pending, 1 = Success, 2 = Canceled
  insert_date: string; // ISO date
};

const getTodayStr = (day?: 1) => {
  const date = new Date();
  if (day === 1) date.setDate(date.getDate() - 1);
  return date.toISOString().split("T")[0];
};

const WithdrawTransactions: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    submit: false,
    table: false,
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    start_date: getTodayStr(1),
    end_date: getTodayStr(),
    total_withdraw: 0,
    total_transactions: 0,
    total_success: 0,
    total_pending: 0,
    total_canceled: 0,
    data_report_full: [] as WithdrawRow[],
    data_report: [] as WithdrawRow[],
    recordsFiltered: 0,
    limit: 10,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
//   const [searchValue, setSearchValue] = useState<string>("");
  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    withdraw_history: 1,
  });

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: -1,
    order: -1,
  });

  // API call
  //   const get_report_data = async () => {
  //     const { start_date, end_date, limit } = completeData_state;
  //     const errors: { [k: string]: string } = {};
  //     if (!start_date) errors.start_date = "Start Date is required";
  //     if (!end_date) errors.end_date = "End Date is required";
  //     setFormErrors(errors);
  //     if (Object.keys(errors).length > 0) return;

  //     try {
  //       setCustomLoader_state((prev) => ({ ...prev, submit: true, table: true }));

  //       const page = currentPage_state.withdraw_history || 1;

  //       const response = await axiosHandle.post("admin/get-withdraw-report-details", {
  //         length: limit,
  //         start: page,
  //         fieldIndex: 0,
  //         order: -1,
  //         searchValue,
  //         start_withdraw_date: start_date,
  //         end_withdraw_date: end_date,
  //       });

  //       if (response?.data?.success) {
  //         const { data, totalRecords, totalAmount, totalSuccess, totalPending, totalCanceled } =
  //           response.data;

  //         setCompleteData_state((prev: any) => ({
  //           ...prev,
  //           data_report: data || [],
  //           data_report_full: data || [],
  //           recordsFiltered: totalRecords || 0,
  //           total_withdraw: totalAmount || 0,
  //           total_transactions: totalRecords || 0,
  //           total_success: totalSuccess || 0,
  //           total_pending: totalPending || 0,
  //           total_canceled: totalCanceled || 0,
  //         }));
  //       } else {
  //         setCompleteData_state((prev: any) => ({
  //           ...prev,
  //           data_report: [],
  //           data_report_full: [],
  //           recordsFiltered: 0,
  //           total_withdraw: 0,
  //           total_transactions: 0,
  //           total_success: 0,
  //           total_pending: 0,
  //           total_canceled: 0,
  //         }));
  //       }
  //     } catch (err) {
  //       console.error("Error fetching withdraw data:", err);
  //     } finally {
  //       setCustomLoader_state((prev) => ({ ...prev, submit: false, table: false }));
  //     }
  //   };

  // search effect

  const get_report_data = async () => {
    const { start_date, end_date } = completeData_state;
    const errors: { [k: string]: string } = {};
    if (!start_date) errors.start_date = "Start Date is required";
    if (!end_date) errors.end_date = "End Date is required";
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      setCustomLoader_state((prev) => ({ ...prev, submit: true, table: true }));

      const page = currentPage_state.withdraw_history || 1;
      const { length, fieldIndex, order, searchValue } = showEntries_state;

      const response = await axiosHandle.post(
        "admin/get-withdraw-report-details",
        {
          length,
          start: (page - 1) * length,
          fieldIndex: fieldIndex,
          order: order,
          searchValue,
          start_withdraw_date: start_date,
          end_withdraw_date: end_date,
          accessing: "3-3"
        },
        "Withdraw Transactions"
      );

      if (response?.success) {
        const {
          total_success,
          total_pending,
          total_canceled,
          total_processing,
          data,
          recordsFiltered,
          withdraw_amt,
          limit,
        } = response;

        // Calculate sums by status
        // let totalSuccessAmt = 0;
        // let totalPendingAmt = 0;
        // let totalCanceledAmt = 0;
        // let totalProcessingAmt = 0;

        // (data || []).forEach((row: WithdrawRow) => {
        //     switch (row.fund_status) {
        //         case 1: // Success
        //             totalSuccessAmt += row.amount;
        //             break;
        //         case 0: // Pending
        //             totalPendingAmt += row.amount;
        //             break;
        //         case 2: // Canceled
        //             totalCanceledAmt += row.amount;
        //             break;
        //         case 3: // Processing (optional)
        //             totalProcessingAmt += row.amount;
        //             break;
        //     }
        // });

        setCompleteData_state((prev: any) => ({
          ...prev,
          data_report: data || [],
          data_report_full: data || [],
          recordsFiltered: recordsFiltered || 0,
          limit: limit || 10,
          total_withdraw: withdraw_amt || 0, // you can also sum all rows here if needed
          total_success: total_success,
          total_pending: total_pending,
          total_canceled: total_canceled,
          total_processing: total_processing, // optional
          total_transactions: data?.length,
        }));
      }
    } catch (err) {
      console.error("Error fetching withdraw data:", err);
    } finally {
      setCustomLoader_state((prev) => ({
        ...prev,
        submit: false,
        table: false,
      }));
    }
  };

  useEffect(() => {
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEntries_state]);

  // limit effect
  useEffect(() => {
    setCurrentPage_state((prev) => ({ ...prev, withdraw_history: 1 }));
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completeData_state.limit]);

  // page effect
  useEffect(() => {
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage_state.withdraw_history]);

  // initial
  useEffect(() => {
    get_report_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportData = (type: string) => {
    const full = completeData_state.data_report_full || [];
    const headers = [
      "S.no",
      "ID",
      "Mobile",
      "Username",
      "Amount",
      "Withdraw Status",
      "Date",
    ];
    const rows = full.map((r: WithdrawRow, i: number) => [
      i + 1,
      r._id,
      r.mobile,
      r.user_name,
      r.amount,
      r.fund_status === 1
        ? "Success"
        : r.fund_status === 0
        ? "Pending"
        : "Canceled",
      r.insert_date,
    ]);
    exportDataUtil(type as any, headers, rows, "withdraw_report");
    setExportDropdownOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event: any) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setExportDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  return (
    <main className="mx-auto space-y-6">
      <h2 className="text-lg font-bold text-gray-800">WITHDRAW TRANSACTIONS</h2>

      {/* Filters */}
      <section className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap gap-4 items-end mb-2">
          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={completeData_state.start_date}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  start_date: e.target.value,
                }))
              }
            />
            {formErrors.start_date && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">
                {formErrors.start_date}
              </span>
            )}
          </div>

          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={completeData_state.end_date}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  end_date: e.target.value,
                }))
              }
            />
            {formErrors.end_date && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">
                {formErrors.end_date}
              </span>
            )}
          </div>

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

      {/* Summary */}
      <section className="bg-white rounded-xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Total Withdraw
          </h3>
          <p className="text-2xl font-bold text-blue-600">
            ₹{Number(completeData_state.total_withdraw || 0).toFixed(2)}
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Total Transactions
          </h3>
          <p className="text-xl font-bold text-gray-700">
            {completeData_state.total_transactions || 0}
          </p>
        </div>
      </section>

      {/* Extra Summary */}
      <section className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div className="p-4 border rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-green-600">Success</h3>
          <p className="text-2xl font-bold text-green-700">
            {completeData_state.total_success || 0}
          </p>
        </div>
        <div className="p-4 border rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-yellow-600">Pending</h3>
          <p className="text-2xl font-bold text-yellow-700">
            {completeData_state.total_pending || 0}
          </p>
        </div>
        <div className="p-4 border rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-red-600">Canceled</h3>
          <p className="text-2xl font-bold text-red-700">
            {completeData_state.total_canceled || 0}
          </p>
        </div>
      </section>

      {/* Table */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <div className="flex justify-between">
          <h2 className="font-semibold text-gray-800 text-lg">
            Withdraw History
          </h2>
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

        <div className="flex justify-between items-center flex-wrap">
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">
              Show
            </label>
            <select
              id="entries"
              className="border border-gray-300 rounded px-2 py-1"
              value={completeData_state.limit}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  limit: Number(e.target.value),
                }))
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

          <div className="flex items-center gap-4">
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
                setShowEntries_state((prev) => ({
                  ...prev,
                  searchValue: e.target.value,
                }))
              }
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "ID",
                  "Mobile",
                  "Username",
                  "Amount",
                  "Withdraw Status",
                  "Date",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${
                      ["Amount", "Date"].includes(label)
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
                  (row: WithdrawRow, index: number) => (
                    <tr key={row._id || index} className="hover:bg-gray-50">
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
                        ₹{Number(row.amount).toFixed(2)}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {row.fund_status === 1
                          ? "Success"
                          : row.fund_status === 0
                          ? "Pending"
                          : row.fund_status === 2
                          ? "Canceled"
                          : "Processing"}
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

        {completeData_state?.recordsFiltered > completeData_state?.limit && (
          <Pagination
            recordsFiltered={completeData_state?.recordsFiltered}
            limit={completeData_state?.limit}
            totalPages={Math.ceil(
              completeData_state?.recordsFiltered / completeData_state?.limit
            )}
            currentPage_state={currentPage_state.withdraw_history}
            property_name="withdraw_history"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </section>
    </main>
  );
};

export default WithdrawTransactions;

// import { useEffect, useRef, useState } from "react";
// // import CustomLoader from "../../components/CustomLoader";
// import Pagination from "../../components/pagination";
// import { options } from "../../utils/otherFix_values";
// import { exportDataUtil } from "../../utils/exportButton";

// type WithdrawRow = {
//     _id: string;
//     mobile: string;
//     username: string;
//     amount: number;
//     withdraw_status: "Success" | "Pending" | "Canceled" | string;
//     date: string; // YYYY-MM-DD
// };

// /** helper: today / yesterday default */
// const getTodayStr = (day?: 1) => {
//     const date = new Date();
//     if (day === 1) date.setDate(date.getDate() - 1);
//     return date.toISOString().split("T")[0];
// };

// /** Static dataset for withdrawals (sample). Replace or extend as needed. */
// const ALL_WITHDRAW_DATA: WithdrawRow[] = [
//     { _id: "W1001", mobile: "9000000001", username: "ramesh01", amount: 500.0, withdraw_status: "Success", date: "2025-08-21" },
//     { _id: "W1002", mobile: "9000000002", username: "suresh02", amount: 1200.0, withdraw_status: "Pending", date: "2025-08-22" },
//     { _id: "W1003", mobile: "9000000003", username: "anita03", amount: 250.0, withdraw_status: "Canceled", date: "2025-08-23" },
//     { _id: "W1004", mobile: "9000000004", username: "vikram04", amount: 800.0, withdraw_status: "Success", date: "2025-08-24" },
//     { _id: "W1005", mobile: "9000000005", username: "priya05", amount: 3000.0, withdraw_status: "Success", date: "2025-08-25" },
//     { _id: "W1006", mobile: "9000000006", username: "manoj06", amount: 150.0, withdraw_status: "Pending", date: "2025-08-26" },
//     { _id: "W1007", mobile: "9000000007", username: "kavita07", amount: 60.0, withdraw_status: "Canceled", date: "2025-08-27" },
//     { _id: "W1008", mobile: "9000000008", username: "ajay08", amount: 220.0, withdraw_status: "Success", date: "2025-08-28" },
//     { _id: "W1009", mobile: "9000000009", username: "sunita09", amount: 900.0, withdraw_status: "Pending", date: "2025-08-29" },
//     { _id: "W1010", mobile: "9000000010", username: "rohit10", amount: 1750.0, withdraw_status: "Success", date: "2025-08-30" },

//     { _id: "W1011", mobile: "9000000011", username: "meena11", amount: 420.0, withdraw_status: "Success", date: "2025-08-21" },
//     { _id: "W1012", mobile: "9000000012", username: "rahul12", amount: 980.0, withdraw_status: "Canceled", date: "2025-08-22" },
//     { _id: "W1013", mobile: "9000000013", username: "neha13", amount: 140.0, withdraw_status: "Pending", date: "2025-08-23" },
//     { _id: "W1014", mobile: "9000000014", username: "tarun14", amount: 650.0, withdraw_status: "Success", date: "2025-08-24" },
//     { _id: "W1015", mobile: "9000000015", username: "komal15", amount: 2350.0, withdraw_status: "Success", date: "2025-08-25" },
//     { _id: "W1016", mobile: "9000000016", username: "vikas16", amount: 310.0, withdraw_status: "Pending", date: "2025-08-26" },
//     { _id: "W1017", mobile: "9000000017", username: "shruti17", amount: 75.0, withdraw_status: "Success", date: "2025-08-27" },
//     { _id: "W1018", mobile: "9000000018", username: "amit18", amount: 540.0, withdraw_status: "Canceled", date: "2025-08-28" },
//     { _id: "W1019", mobile: "9000000019", username: "rani19", amount: 1250.0, withdraw_status: "Success", date: "2025-08-29" },
//     { _id: "W1020", mobile: "9000000020", username: "deepak20", amount: 1999.0, withdraw_status: "Pending", date: "2025-08-30" },

//     // add more rows if needed...
// ];

// const WithdrawTransactions: React.FC = () => {
//     const [customLoader_state, setCustomLoader_state] = useState({ submit: false, table: false });

//     const [completeData_state, setCompleteData_state] = useState<any>({
//         start_date: getTodayStr(1),
//         end_date: getTodayStr(),
//         // after Submit these get populated:
//         dateFilteredData: [] as WithdrawRow[],
//         total_withdraw: 0,
//         total_transactions: 0,
//         total_success: 0,
//         total_pending: 0,
//         total_canceled: 0,
//         // these are used for search & pagination (data_report_full is search-applied, data_report is paginated slice)
//         data_report_full: [] as WithdrawRow[],
//         data_report: [] as WithdrawRow[],
//         recordsFiltered: 0,
//         limit: 10,
//     });
//     // useEffect(() => {
//     //     console.log("completeData_state", completeData_state)
//     // }, [completeData_state])

//     const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
//     const [searchValue, setSearchValue] = useState<string>("");
//     const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
//         withdraw_history: 1,
//     });

//     const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//     const dropdownRef = useRef<HTMLDivElement>(null);

//     // utils
//     const parseISODate = (s?: string) => {
//         if (!s) return null;
//         if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + "T00:00:00");
//         const d = new Date(s);
//         return isNaN(d.getTime()) ? null : d;
//     };
//     const startOfDay = (d: Date) => { const nd = new Date(d); nd.setHours(0, 0, 0, 0); return nd; };
//     const endOfDay = (d: Date) => { const nd = new Date(d); nd.setHours(23, 59, 59, 999); return nd; };

//     // 1) filter by date only (used on Submit)
//     const filterByDateOnly = (allData: WithdrawRow[], startDateStr?: string, endDateStr?: string) => {
//         const start = parseISODate(startDateStr);
//         const end = parseISODate(endDateStr);
//         if (!start || !end) return [];
//         const s = startOfDay(start).getTime();
//         const e = endOfDay(end).getTime();
//         return allData.filter((r) => {
//             const rd = parseISODate(r.date);
//             if (!rd) return false;
//             const t = rd.getTime();
//             return t >= s && t <= e;
//         });
//     };

//     // 2) apply search on dateFilteredData (immediate)
//     const applySearchOnDateFiltered = (dateFiltered: WithdrawRow[], search: string) => {
//         const sv = (search || "").trim().toLowerCase();
//         if (!sv) return [...dateFiltered];
//         return dateFiltered.filter((r) =>
//             (r._id || "").toLowerCase().includes(sv) ||
//             (r.mobile || "").toLowerCase().includes(sv) ||
//             (r.username || "").toLowerCase().includes(sv) ||
//             (r.withdraw_status || "").toLowerCase().includes(sv) ||
//             (r.amount || "").toString().toLowerCase().includes(sv)
//         );
//     };

//     // 3) paginate
//     const paginateAndSet = (fullFiltered: WithdrawRow[], page: number, limit: number) => {
//         const total = fullFiltered.length;
//         const currentPage = Math.max(1, page || 1);
//         const startIndex = (currentPage - 1) * limit;
//         const slice = fullFiltered.slice(startIndex, startIndex + limit);

//         setCompleteData_state((prev: any) => ({
//             ...prev,
//             data_report_full: fullFiltered,
//             data_report: slice,
//             recordsFiltered: total,
//             limit,
//         }));
//     };

//     // main submit: filter by date, compute totals, then apply current search & paginate
//     const get_report_data = async () => {
//         const { start_date, end_date } = completeData_state;
//         const errors: { [k: string]: string } = {};
//         if (!start_date) errors.start_date = "Start Date is required";
//         if (!end_date) errors.end_date = "End Date is required";
//         setFormErrors(errors);
//         if (Object.keys(errors).length > 0) return;

//         try {
//             setCustomLoader_state((prev) => ({ ...prev, submit: true }));

//             const dateFiltered = filterByDateOnly(ALL_WITHDRAW_DATA, start_date, end_date);

//             // totals
//             const total_withdraw = dateFiltered.reduce((s, r) => s + Number(r.amount || 0), 0);
//             const total_transactions = dateFiltered.length;
//             const total_success = dateFiltered.filter((r) => r.withdraw_status === "Success").length;
//             const total_pending = dateFiltered.filter((r) => r.withdraw_status === "Pending").length;
//             const total_canceled = dateFiltered.filter((r) => r.withdraw_status === "Canceled").length;

//             // set dateFilteredData and totals
//             setCompleteData_state((prev: any) => ({
//                 ...prev,
//                 dateFilteredData: dateFiltered,
//                 total_withdraw,
//                 total_transactions,
//                 total_success,
//                 total_pending,
//                 total_canceled,
//             }));

//             // reset page to 1
//             setCurrentPage_state((prev) => ({ ...prev, withdraw_history: 1 }));

//             // apply search immediately and paginate
//             const filteredBySearch = applySearchOnDateFiltered(dateFiltered, searchValue);
//             const limit = completeData_state.limit || 10;
//             paginateAndSet(filteredBySearch, 1, limit);
//         } catch (err) {
//             console.error("Error filtering withdraw data (client-side):", err);
//         } finally {
//             setCustomLoader_state((prev) => ({ ...prev, submit: false }));
//         }
//     };

//     // search -> immediate apply over dateFilteredData
//     useEffect(() => {
//         const dateFiltered: WithdrawRow[] = completeData_state.dateFilteredData || [];
//         const filteredBySearch = applySearchOnDateFiltered(dateFiltered, searchValue);
//         // reset page to 1 when search changes
//         setCurrentPage_state((prev) => ({ ...prev, withdraw_history: 1 }));
//         paginateAndSet(filteredBySearch, 1, completeData_state.limit || 10);
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [searchValue]);

//     // limit change -> immediate effect (reset to page 1)
//     useEffect(() => {
//         const full = completeData_state.data_report_full || [];
//         setCurrentPage_state((prev) => ({ ...prev, withdraw_history: 1 }));
//         paginateAndSet(full, 1, completeData_state.limit || 10);
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [completeData_state.limit]);

//     // page change -> slice appropriate page
//     useEffect(() => {
//         const full = completeData_state.data_report_full || [];
//         const page = currentPage_state.withdraw_history || 1;
//         const limit = completeData_state.limit || 10;
//         paginateAndSet(full, page, limit);
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [currentPage_state.withdraw_history]);

//     // export full filtered results (not only current page)
//     const exportData = (type: string) => {
//         const full = completeData_state.data_report_full || [];
//         const headers = ["S.no", "ID", "Mobile", "Username", "Amount", "Withdraw Status", "Date"];
//         const rows = full.map((r: WithdrawRow, i: number) => [
//             i + 1,
//             r._id,
//             r.mobile,
//             r.username,
//             r.amount,
//             r.withdraw_status,
//             r.date,
//         ]);
//         exportDataUtil(type as any, headers, rows, "withdraw_report");
//         setExportDropdownOpen(false);
//     };

//     // dropdown outside click
//     useEffect(() => {
//         function handleClickOutside(event: any) {
//             if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//                 setExportDropdownOpen(false);
//             }
//         }
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, []);

//     // initial: run submit with default dates
//     useEffect(() => {
//         get_report_data();
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, []);

//     return (
//         <main className="mx-auto space-y-6">
//             <h2 className="text-lg font-bold text-gray-800">WITHDRAW TRANSACTIONS</h2>

//             {/* Filters */}
//             <section className="bg-white rounded-xl p-4 shadow-sm">
//                 <div className="flex flex-wrap gap-4 items-end mb-2">
//                     {/* Start Date */}
//                     <div className="flex flex-col w-full sm:w-52 relative">
//                         <label className="text-sm font-medium text-gray-700 mb-1">Start Date</label>
//                         <input
//                             type="date"
//                             value={completeData_state.start_date}
//                             className="border rounded px-3 py-2 text-sm"
//                             onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, start_date: e.target.value }))}
//                         />
//                         {formErrors.start_date && <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">{formErrors.start_date}</span>}
//                     </div>

//                     {/* End Date */}
//                     <div className="flex flex-col w-full sm:w-52 relative">
//                         <label className="text-sm font-medium text-gray-700 mb-1">End Date</label>
//                         <input
//                             type="date"
//                             value={completeData_state.end_date}
//                             className="border rounded px-3 py-2 text-sm"
//                             onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, end_date: e.target.value }))}
//                         />
//                         {formErrors.end_date && <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">{formErrors.end_date}</span>}
//                     </div>

//                     {/* Submit Button */}
//                     <div className="flex flex-col w-full sm:w-auto mt-4">
//                         <button
//                             onClick={get_report_data}
//                             disabled={customLoader_state.submit}
//                             className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
//                     ${customLoader_state.submit ? "bg-blue-400 cursor-not-allowed text-white" : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"}`}
//                         >
//                             {customLoader_state.submit ? "Submitting..." : "Submit"}
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             {/* Main Summary Section */}
//             <section className="bg-white rounded-xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center">
//                 <div>
//                     <h3 className="text-lg font-semibold text-gray-800">Total Withdraw</h3>
//                     <p className="text-2xl font-bold text-blue-600">₹{Number(completeData_state.total_withdraw || 0).toFixed(2)}</p>
//                 </div>
//                 <div>
//                     <h3 className="text-lg font-semibold text-gray-800">Total Transactions</h3>
//                     <p className="text-xl font-bold text-gray-700">{completeData_state.total_transactions || 0}</p>
//                 </div>
//             </section>

//             {/* Extra Summary Section */}
//             <section className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
//                 <div className="p-4 border rounded-lg shadow-sm">
//                     <h3 className="text-lg font-semibold text-green-600">Success</h3>
//                     <p className="text-2xl font-bold text-green-700">{completeData_state.total_success || 0}</p>
//                 </div>
//                 <div className="p-4 border rounded-lg shadow-sm">
//                     <h3 className="text-lg font-semibold text-yellow-600">Pending</h3>
//                     <p className="text-2xl font-bold text-yellow-700">{completeData_state.total_pending || 0}</p>
//                 </div>
//                 <div className="p-4 border rounded-lg shadow-sm">
//                     <h3 className="text-lg font-semibold text-red-600">Canceled</h3>
//                     <p className="text-2xl font-bold text-red-700">{completeData_state.total_canceled || 0}</p>
//                 </div>
//             </section>

//             {/* Table Section */}
//             <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
//                 <div className="flex justify-between">
//                     <h2 className="font-semibold text-gray-800 text-lg">Withdraw History</h2>
//                     {/* Export Dropdown */}
//                     <div className="relative" ref={dropdownRef}>
//                         <button onClick={() => setExportDropdownOpen(!exportDropdownOpen)} className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition">Export</button>
//                         {exportDropdownOpen && (
//                             <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                                     <button key={opt} onClick={() => exportData(opt.toLowerCase())} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">{opt}</button>
//                                 ))}
//                             </div>
//                         )}
//                     </div>
//                 </div>

//                 {/* Controls */}
//                 <div className="flex justify-between items-center flex-wrap">
//                     <div className="flex items-center text-sm text-gray-600">
//                         <label htmlFor="entries" className="mr-2">Show</label>
//                         <select
//                             id="entries"
//                             className="border border-gray-300 rounded px-2 py-1"
//                             value={completeData_state.limit}
//                             onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, limit: Number(e.target.value) }))}
//                         >
//                             {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//                         </select>
//                         <span className="ml-2">entries</span>
//                     </div>

//                     {/* Search + Export */}
//                     <div className="flex items-center gap-4">
//                         <div className="flex items-center text-sm">
//                             <label htmlFor="search" className="text-sm mr-2 text-gray-600">Search:</label>
//                             <input id="search" type="text" placeholder="Search here..." value={searchValue} className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setSearchValue(e.target.value)} />
//                         </div>

//                     </div>
//                 </div>

//                 {/* Table */}
//                 <div className="overflow-x-auto">
//                     <table className="w-full table-auto border-collapse text-sm">
//                         <thead>
//                             <tr className="bg-gray-100">
//                                 {["ID", "Mobile", "Username", "Amount", "Withdraw Status", "Date"].map((label, i) => (
//                                     <th key={i} className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700">{label}</th>
//                                 ))}
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {customLoader_state.table ? (
//                                 <tr>
//                                     <td colSpan={6} className="py-6 text-center">
//                                         {/* <CustomLoader height="300px" /> */}
//                                         <div className="flex items-center justify-center h-64">
//                                             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ) : (completeData_state.data_report || []).length > 0 ? (
//                                 (completeData_state.data_report || []).map((row: WithdrawRow, index: number) => (
//                                     <tr key={row._id || index} className="hover:bg-gray-50">
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">{row._id}</td>
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">{row.mobile}</td>
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">{row.username}</td>
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">₹{Number(row.amount).toFixed(2)}</td>
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">{row.withdraw_status}</td>
//                                         <td className="border border-gray-200 px-2.5 py-3 text-sm">{row.date}</td>
//                                     </tr>
//                                 ))
//                             ) : (
//                                 <tr>
//                                     <td colSpan={6} className="py-6 text-center text-gray-500 text-sm">No records found</td>
//                                 </tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Pagination */}
//                 {completeData_state?.recordsFiltered > completeData_state?.limit && (
//                     <Pagination
//                         recordsFiltered={completeData_state?.recordsFiltered}
//                         limit={completeData_state?.limit}
//                         totalPages={Math.ceil(completeData_state?.recordsFiltered / completeData_state?.limit)}
//                         currentPage_state={currentPage_state.withdraw_history}
//                         property_name="withdraw_history"
//                         setCurrentPage_state={setCurrentPage_state}
//                     />
//                 )}
//             </section>
//         </main>
//     );
// };

// export default WithdrawTransactions;
