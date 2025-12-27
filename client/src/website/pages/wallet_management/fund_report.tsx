import React, { useState, useEffect } from "react";
import Pagination from "../../components/pagination";
import ExportButton from "../../components/ExportButton";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { ChevronDown, ChevronUp } from "lucide-react";
 
interface Transaction {
  user_name: string, 
  mobile: string,
  amount: number,
  amount_status: number,
  transaction_note: string,
  insert_date: string,
  before_wallet: number; // Add this line
}

interface FormattedTransaction {
  id: number;
  user: string;
  mobile: string;
  type: "Credit" | "Debit";
  amount: number;
  remark: string;
  beforeWallet: number; // camelCase
  afterWallet: number;  // camelCase
  date: string;
  img: string;
}

const FundReport: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  // Get today's date in YYYY-MM-DD format for the date input
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);

  const [formInputs, setFormInputs] = useState({
    selected_date: today,
    type: "All", // This can be "All", "Credit", or "Debit"
  });

  const [paginationState, setPaginationState] = useState({
    start: 1,
    length: 10,
    searchValue: "",
    fieldIndex: 4,
    order: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
    history: 1
  });

  const currentPage = currentPage_state.history || 1;

  const getWalletTransactionHistory = async () => {
    setLoading(true);
    try {
      // Prepare the payload correctly for the backend
      const payload = {
        start: currentPage,
        length: paginationState.length,
        searchValue: paginationState.searchValue,
        fieldIndex: paginationState.fieldIndex,
        order: paginationState.order,
        selected_date: formInputs.selected_date,
        // Only send type if it's not "All"
        type: formInputs.type === "All" ? undefined : formInputs.type,
        accessing: "7-3",
      };

      // Clean the payload to remove undefined values
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, value]) => value !== undefined)
      );

      const response = await axiosHandle.post(
        "admin/get-all-wallet-transaction-history", 
        cleanPayload, 
        "AllWalletTransactionHistory"
      );
      
      setTotalRecords(response?.recordsFiltered || 0);
      setTransactions(response?.data || []);
      
    } catch (error) {
      console.error("Error fetching wallet transaction history:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when dependencies change
  useEffect(() => {
    getWalletTransactionHistory();
  }, [currentPage, paginationState.length]);

  // Reset to page 1 when date or type filters change
  // useEffect(() => {
  //   setCurrentPage_state(prev => ({ ...prev, history: 1 }));
  //   getWalletTransactionHistory();
  // }, [formInputs.selected_date, formInputs.type]);

  const handleApplyFilters = () => {
    setCurrentPage_state(prev => ({ ...prev, history: 1 }));
    getWalletTransactionHistory();
  };

  const formatTransactions = (): FormattedTransaction[] => {
  return transactions.map((item, index) => ({
    id: ((currentPage - 1) * paginationState.length) + index + 1,
    user: item.user_name,
    mobile: item.mobile,
    type: [2, 3, 5].includes(item.amount_status) ? "Debit" : "Credit",
    amount: item.amount,
    remark: item.transaction_note,
    beforeWallet: item?.before_wallet || 0, // Default to 0 if undefined
    afterWallet: [2, 3, 5].includes(item.amount_status) 
      ? (item?.before_wallet || 0) - item.amount 
      : (item?.before_wallet || 0) + item.amount,
    date: item.insert_date,
    img: `https://placehold.co/40x40?text=${index + 1}`,
  }));
};

  const formattedData = formatTransactions();

  const handleShowEntriesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLength = Number(e.target.value);
    setPaginationState(prev => ({
      ...prev,
      length: newLength
    }));
    setCurrentPage_state(prev => ({ ...prev, history: 1 }));
  };


  // Debug: Log the current filter state
  console.log("Current Filter State:", {
    type: formInputs.type,
    selected_date: formInputs.selected_date,
    search: paginationState.searchValue
  });     

  const orderDir_handler = (index: number) => {

    setPaginationState((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
    console.log("fieldIndex-", paginationState.fieldIndex);
  };

useEffect(()=>{
  handleApplyFilters()
},[paginationState])


  return (
    <div className="bg-white rounded-lg shadow p-6 mt-6 space-y-6">
      {/* Title */}
      <h2 className="text-lg font-semibold text-gray-800">Transaction History</h2>

      {/* Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        {/* Date Filter */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Date</label>
          <input
            type="date"
            className="border rounded-md px-3 py-2 text-sm w-full"
            value={formInputs.selected_date}
            onChange={(e) => {
              setFormInputs(prev => ({
                ...prev, 
                selected_date: e.target.value
              }));
            }}
          />
        </div>

        {/* Type Filter - FIXED */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Type</label>
          <select
            className="border rounded-md px-3 py-2 text-sm w-full"
            value={formInputs.type}
            onChange={(e) => {
              setFormInputs(prev => ({
                ...prev, 
                type: e.target.value as "All" | "Credit" | "Debit"
              }));
            }}
          >
            <option value="All">All</option>
            <option value="Credit">Credit</option>
            <option value="Debit">Debit</option>
          </select>
        </div>

        {/* Search */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Search</label>
          <input
            type="text"
            className="border rounded-md px-3 py-2 text-sm w-full"
            placeholder="Search by user, mobile, amount..."
            value={paginationState.searchValue}
            onChange={(e) =>
                    setPaginationState((prev) => ({
                      ...prev,
                      searchValue: e.target.value,
                    }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleApplyFilters();
              }
            }}
          />
        </div>

        {/* Apply Button */}
        <div className="flex gap-3">
          <button
            onClick={handleApplyFilters}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Applying...' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Show current filter status for debugging */}
      <div className="text-sm text-gray-600">
        <span className="font-medium">Current Filter:</span> 
        Type: {formInputs.type} | 
        Date: {formInputs.selected_date} |
        Search: {paginationState.searchValue || 'None'}
      </div>

      {/* Show Entries + Export */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            className="border rounded-md px-2 py-1 text-sm"
            value={paginationState.length}
            onChange={handleShowEntriesChange}
            disabled={loading}
          >
            {[5, 10, 20, 50].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
          <span>entries</span>
        </div>

        <ExportButton
          headers={[
            "ID",
            "User name",
            "Mobile",
            "Amount",
            "Type",
            "Remark",
            "Before Wallet",
            "After Wallet",
            "Date",
          ]}
          rows={formattedData.map((t) => [
            t.id,
            t.user,
            t.mobile,
            t.amount,
            t.type,
            t.remark,
            t.beforeWallet,
            t.afterWallet,
            t.date,
          ])}
          fileName="Transaction_Report"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-gray-100 shadow-sm">
            <tr className="text-gray-700">
              {[
                "ID",
                "Mobile Number",
                "User name",
                "Amount",
                "Type",
                "Remark",
                "Before Wallet",
                "After Wallet",
                "Date",
              ].map((label, i) => (
                <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 
                          ${
                            !["Amount", "Before Wallet", "After Wallet", "Date"].includes(label)
                              ? ""
                              : "cursor-pointer min-w-[120px]"
                          }`}
                    onClick={
                      ["Amount", "Before Wallet", "After Wallet", "Date"].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Amount", "Before Wallet", "After Wallet", "Date"].includes(label) &&
                        (paginationState.fieldIndex === i ? (
                          paginationState.order === 1 ? (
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
                <td colSpan={9} className="text-center py-6 text-gray-500">
                  <div className="flex justify-center items-center">
                    <svg className="animate-spin h-5 w-5 mr-3 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    Loading...
                  </div>
                </td>
              </tr>
            ) : formattedData.length > 0 ? (
              formattedData.map((t, i) => (
                <tr key={t.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="border px-3 py-2">{t.id}</td>
                  <td className="border px-3 py-2">{t.mobile}</td>
                  <td className="border px-3 py-2">{t.user}</td>
                  <td className="border px-3 py-2">₹{t.amount}</td>
                  <td
                    className={`border px-3 py-2 font-semibold ${
                      t.type === "Credit" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {t.type}
                  </td>
                  <td className="border px-3 py-2">{t.remark}</td>
                  <td className="border px-3 py-2">{t.beforeWallet}</td>
                  <td className="border px-3 py-2">{t.afterWallet}</td>
                  <td className="border px-3 py-2">{(t.date).replace("T", " | ")}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center py-6 text-gray-500 italic">
                  No data available in table
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalRecords > 0 && (
        <Pagination
          recordsFiltered={totalRecords}
          limit={paginationState.length}
          totalPages={Math.ceil(totalRecords / paginationState.length)}
          currentPage_state={currentPage}
          property_name="history"
          setCurrentPage_state={setCurrentPage_state}
        />
      )}
    </div>
  );
};

export default FundReport;












