import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import AxiosHandle from "../../utils/axiosHandle";

const User_wallet_transaction_archive_history: React.FC = () => {
    const [customLoader_state, setCustomLoader_state] = useState(true);
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    // ---------- date helpers ----------
    const getTodayStr = (day?: 1) => {
        const date = new Date();
        if (day === 1) date.setDate(date.getDate() - 1);
        return date.toISOString().split("T")[0];
    };
    const today = getTodayStr();
    const yesterday = getTodayStr(1);

    // ---------- component state ----------
    const [formInputs, setFormInputs] = useState({
        start_date: yesterday,
        end_date: today,
        transaction_type: "",
        min_amount: "",
    });

    const [filteredFullData, setFilteredFullData] = useState<any[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);

    const [currentPage_state, setCurrentPage_state] = useState<{
        [key: string]: number;
    }>({ wallet_transaction_history: 1 });

    const [showEntries_state, setShowEntries_state] = useState({
        start: currentPage_state.wallet_transaction_history,
        length: 10,
        searchValue: "",
        fieldIndex: -1,
        order: -1,
    });

    // Transaction type options
    const transactionTypes = [
        { value: "", label: "All Types" },
        { value: "1", label: "Deposit/Add Fund" },
        { value: "2", label: "Withdraw Fund" },
        { value: "3", label: "Transfer to User" },
        { value: "4", label: "Received from User" },
        { value: "5", label: "Bid Placed" },
        { value: "6", label: "Welcome Bonus" },
        { value: "7", label: "Game Refund" },
        { value: "8", label: "Winning Amount" },
        { value: "19", label: "User Deposit" },
    ];

    // Amount status mapping
    const amountStatusMap: { [key: number]: string } = {
        1: "Deposit by Admin",
        2: "Withdraw by Admin",
        3: "Transfer to User",
        4: "Received from User",
        5: "Bid Placed",
        6: "Welcome Bonus",
        7: "Game Refund",
        8: "Winning Amount",
        19: "User Deposit",
    };

    const getWalletTransactionHistory = async () => {
        setCustomLoader_state(false);
        try {
            const payload = { ...formInputs, ...showEntries_state, accessing: "7-7" };

            const resp = await axiosHandle.post(
                "admin/get-wallet-transaction-archive-history",
                payload,
                "get wallet transaction archive history"
            );

            if (resp?.data?.length) {
                setTotalRecords(resp?.recordsFiltered);
                setFilteredFullData(resp.data);
            } else {
                setTotalRecords(0);
                setFilteredFullData([]);
            }
            setCustomLoader_state(true);
        } catch (err) {
            setFilteredFullData([]);
            console.log("error in getWalletTransactionHistory", err);
            setTotalRecords(0);
            setCustomLoader_state(true);
        }
    };

    // Initial load
    useEffect(() => {
        getWalletTransactionHistory();
    }, []);

    useEffect(() => {
        setShowEntries_state((prev) => ({
            ...prev,
            start: currentPage_state.wallet_transaction_history,
        }));
        getWalletTransactionHistory();
    }, [currentPage_state]);

    // ---------- Sorting / Searching / Pagination helpers ----------
    const headerFieldsMap: Record<number, string | null> = {
        0: null, // "#"
        1: "user_name",
        2: "mobile",
        3: "amount",
        4: "transaction_type",
        5: "transaction_note",
        6: "amount_status",
        7: "tx_request_number",
        8: "insert_date",
    };

    const computeWorkingData = () => {
        let working = Array.isArray(filteredFullData) ? [...filteredFullData] : [];

        // Sorting
        if (showEntries_state.fieldIndex !== -1) {
            const fld = headerFieldsMap[showEntries_state.fieldIndex];
            if (fld) {
                const dir = showEntries_state.order === 1 ? 1 : -1;
                working.sort((a: any, b: any) => {
                    const A = a[fld];
                    const B = b[fld];
                    // numeric?
                    if (!isNaN(Number(A)) && !isNaN(Number(B))) {
                        return (Number(A) - Number(B)) * dir;
                    }
                    const astr = (A ?? "").toString().toLowerCase();
                    const bstr = (B ?? "").toString().toLowerCase();
                    if (astr < bstr) return -1 * dir;
                    if (astr > bstr) return 1 * dir;
                    return 0;
                });
            }
        }

        // Search
        const s = (showEntries_state.searchValue || "").trim().toLowerCase();
        if (s) {
            working = working.filter((r: any) => {
                return (
                    (r.user_name || "").toString().toLowerCase().includes(s) ||
                    (r.mobile || "").toString().toLowerCase().includes(s) ||
                    (r.transaction_note || "").toString().toLowerCase().includes(s) ||
                    (r.transfer_note || "").toString().toLowerCase().includes(s) ||
                    (r.tx_request_number || "").toString().toLowerCase().includes(s) ||
                    (r.amount || "").toString().toLowerCase().includes(s)
                );
            });
        }

        const pageRows = working;
        return { pageRows };
    };

    let { pageRows } = computeWorkingData();

    useEffect(() => {
        pageRows = computeWorkingData().pageRows;
    }, [filteredFullData]);

    useEffect(() => {
        setCurrentPage_state((prev) => ({ ...prev, wallet_transaction_history: 1 }));
    }, [showEntries_state.length, showEntries_state.searchValue]);

    const orderDir_handler = (index: number) => {
        setShowEntries_state((prev) => ({
            ...prev,
            order: prev.order === 1 ? -1 : 1,
            fieldIndex: index,
        }));
    };

    const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
    const exportDropdownRef = useRef<HTMLDivElement>(null);

    const exportData = (type: string) => {
        const headers = [
            "#",
            "User Name",
            "Mobile",
            "Amount",
            "Transaction Type",
            "Transaction Note",
            "Amount Status",
            "TX Request Number",
            "Before Wallet",
            "Date & Time",
        ];

        const rows = (filteredFullData || []).map((u: any, i: number) => [
            i + 1,
            u.user_name,
            u.mobile,
            u.amount,
            u.transaction_type === 1 ? "Deposit" : "Withdraw",
            u.transaction_note,
            amountStatusMap[u.amount_status] || "Unknown",
            u.tx_request_number,
            u.before_wallet,
            u.insert_date,
        ]);

        if (["copy", "excel", "csv", "pdf", "print"].includes(type)) {
            exportDataUtil(type as any, headers, rows, "wallet_transaction_history");
        }

        setExportDropdownOpen(false);
    };

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (
                exportDropdownRef.current &&
                !exportDropdownRef.current.contains(e.target as Node)
            ) {
                setExportDropdownOpen(false);
            }
        }
        if (exportDropdownOpen)
            document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [exportDropdownOpen]);

    const handleSubmit = () => {
        getWalletTransactionHistory();
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <main className="mx-auto space-y-4">
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Wallet Transaction Archive History Report
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Date Range */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Date Range
                        </label>
                        <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0">
                            <input
                                type="date"
                                className="border rounded px-2 py-1 text-sm w-full min-w-0 flex-1"
                                value={formInputs.start_date}
                                max={today}
                                onChange={(e) =>
                                    setFormInputs((prev) => ({
                                        ...prev,
                                        start_date: e.target.value,
                                    }))
                                }
                                aria-label="Start date"
                            />
                            <input
                                type="date"
                                className="border rounded px-2 py-1 text-sm w-full min-w-0 flex-1"
                                value={formInputs.end_date}
                                max={today}
                                onChange={(e) =>
                                    setFormInputs((prev) => ({
                                        ...prev,
                                        end_date: e.target.value,
                                    }))
                                }
                                aria-label="End date"
                            />
                        </div>
                    </div>

                    {/* Transaction Type */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Transaction Type
                        </label>
                        <select
                            className="border rounded px-3 py-1 text-sm w-full"
                            value={formInputs.transaction_type}
                            onChange={(e) =>
                                setFormInputs((prev) => ({
                                    ...prev,
                                    transaction_type: e.target.value,
                                }))
                            }
                        >
                            {transactionTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Min Amount */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Min Amount
                        </label>
                        <input
                            type="number"
                            className="border rounded px-2 py-1 text-sm w-full"
                            placeholder="Enter Min Amount"
                            value={formInputs.min_amount}
                            onChange={(e) =>
                                setFormInputs((prev) => ({
                                    ...prev,
                                    min_amount: e.target.value.replace(/[^0-9]/g, ""),
                                }))
                            }
                        />
                    </div>

                    {/* Empty div for grid alignment */}
                    <div className="flex flex-col"></div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSubmit}
                        className="w-full md:w-auto border-2 border-blue-600 cursor-pointer bg-blue-600 text-white text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
                    >
                        Submit
                    </button>
                </div>
            </section>

            {/* Wallet Transaction History Report Table */}
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Wallet Transaction Archive List
                    </h2>
                    {/* Export Button */}
                    <div className="relative" ref={exportDropdownRef}>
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
                    <div className="flex items-center text-sm text-gray-600 mt-4">
                        <label htmlFor="entries" className="mr-2">
                            Show
                        </label>
                        <select
                            id="entries"
                            className="border border-gray-300 rounded px-2 py-1"
                            value={showEntries_state.length}
                            onChange={(e) =>
                                setShowEntries_state((prev) => ({
                                    ...prev,
                                    length: Number(e.target.value),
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

                    <div className="flex items-center text-sm mt-4">
                        <label htmlFor="search" className="text-sm mr-2 text-gray-600">
                            Search:
                        </label>
                        <input
                            id="search"
                            type="text"
                            placeholder="Search here..."
                            className="border border-gray-300 rounded px-2 py-1"
                            value={showEntries_state.searchValue}
                            onChange={(e) =>
                                setShowEntries_state((prev) => ({
                                    ...prev,
                                    searchValue: e.target.value,
                                }))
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
                                    "#",
                                    "User Name",
                                    "Mobile",
                                    "Before Wallet",
                                    "Amount",
                                    "Transaction Type",
                                    "Transaction Note",
                                    "Amount Status",
                                    "TX Request No.",
                                    "Date & Time",
                                ].map((label, i) => (
                                    <th
                                        key={i}
                                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["Amount", "Before Wallet"].includes(label)
                                            ? ""
                                            : "cursor-pointer min-w-[120px]"
                                            }`}
                                        onClick={
                                            ["Amount", "Before Wallet"].includes(label)
                                                ? () => orderDir_handler(i)
                                                : undefined
                                        }
                                    >
                                        <div className="flex items-center gap-1">
                                            {label}
                                            {["Amount", "Before Wallet"].includes(label) &&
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
                            {customLoader_state ? (
                                pageRows.length > 0 ? (
                                    pageRows.map((transaction: any, index: number) => (
                                        <tr key={transaction._id} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {(currentPage_state.wallet_transaction_history - 1) *
                                                    showEntries_state.length +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {transaction.user_name}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {transaction.mobile}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm font-medium">
                                                <span className={
                                                    transaction.transaction_type === 1
                                                        ? "text-green-600"
                                                        : transaction.transaction_type === 2
                                                            ? "text-red-600"
                                                            : "text-gray-600"
                                                }>
                                                    {formatCurrency(transaction.amount)}
                                                </span>
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {formatCurrency(transaction.before_wallet || 0)}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {transaction.transaction_type === 1 ? "Deposit" : "Withdraw"}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm max-w-xs truncate">
                                                {transaction.transaction_note}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {amountStatusMap[transaction.amount_status] || "Unknown"}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                                                {transaction.tx_request_number}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {transaction.insert_date}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={10} className="py-6 text-center text-gray-500">
                                            No data found
                                        </td>
                                    </tr>
                                )
                            ) : (
                                <tr>
                                    <td colSpan={10} className="py-6 text-center">
                                        <div className="flex items-center justify-center h-64">
                                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {(totalRecords || 0) > showEntries_state.length && (
                    <Pagination
                        recordsFiltered={totalRecords}
                        limit={showEntries_state.length}
                        totalPages={Math.ceil(
                            (totalRecords || 0) / showEntries_state.length
                        )}
                        currentPage_state={currentPage_state.wallet_transaction_history}
                        property_name="wallet_transaction_history"
                        setCurrentPage_state={setCurrentPage_state}
                    />
                )}
            </section>
        </main>
    );
};

export default User_wallet_transaction_archive_history;