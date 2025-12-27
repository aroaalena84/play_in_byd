import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, PencilLine } from "lucide-react";
import Pagination from "../../components/pagination";
// import CustomLoader from "../../components/CustomLoader";
import { gameTypes, options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import AxiosHandle from "../../utils/axiosHandle";

const User_bid_archive_history: React.FC = () => {
    const [customLoader_state, setCustomLoader_state] = useState(true);
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    // ---------- game list state ----------
    const [gameNames, setgameNames] = useState<any[]>([]);

    // ---------- date helpers ----------
    const getTodayStr = (day?: 1) => {
        const date = new Date();
        if (day === 1) date.setDate(date.getDate() - 1);
        return date.toISOString().split("T")[0];
    };
    const today = getTodayStr(); // today
    const yesterday = getTodayStr();
    // const yesterday = getTodayStr(1);

    // ---------- component state ----------
    // formInputs: top filter inputs (only applied on Submit)
    const [formInputs, setFormInputs] = useState({
        start_date: yesterday,
        end_date: today,
        selected_gameDB_id: "",
        selected_gameType: "",
        min_amount: "",
    });

    // The dataset that's the result of applying the top filters (full filtered)
    const [filteredFullData, setFilteredFullData] = useState<any[]>([]);
    // const [historyData, setHistoryData] = useState<any[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);

    const [currentPage_state, setCurrentPage_state] = useState<{
        [key: string]: number;
    }>({ user_bid_history: 1 });

    // UI state for showing rows (search, sort, pagination operate on filteredFullData)
    const [showEntries_state, setShowEntries_state] = useState({
        start: currentPage_state.user_bid_history,
        length: 10,
        searchValue: "",
        fieldIndex: -1,
        order: -1,
    });

    const [completeData_state, setCompleteData_state] = useState<any>({
        games_name: [],
        data: [],
        recordsFiltered: 0,
        limit: 10,
    });

    const getGamesNames = async () => {
        try {
            const resp = await axiosHandle.get(
                "admin/get-game-list",
                "Winning Prediction",
                "6-3"
            );
            setgameNames(resp.gamesName);
            console.log("resp from getGameList", resp.gamesName);
        } catch (err) {
            console.log("error in getGameList", err);
        }
    };

    const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
    const exportDropdownRef = useRef<HTMLDivElement>(null);

    const getBidHistory = async () => {
        setCustomLoader_state(false);
        try {
            const payload = { ...formInputs, ...showEntries_state, accessing: "6-3" };

            const resp = await axiosHandle.post(
                "admin/get-bid-archive-history-data",
                payload,
                "get bid archive history"
            );

            if (resp?.data?.length) {
                setTotalRecords(resp?.recordsFiltered);
                setFilteredFullData(resp.data);
            } else {
                // setCompleteData_state((prev: any) => ({
                //   ...prev,
                //   recordsFiltered: totalRecords,
                // }));
                setTotalRecords(0);
                setFilteredFullData([]);
            }
            setCustomLoader_state(true);
        } catch (err) {
            setFilteredFullData([]);
            console.log("error in getBidHistory", err);
            setTotalRecords(0);
            setCustomLoader_state(true);
            // setCompleteData_state((prev: any) => ({
            //   ...prev,
            //   recordsFiltered: 0,
            // }));
        }
    };

    // call applyTopFilters once on mount (so initial view uses yesterday->today)
    useEffect(() => {
        getGamesNames();
        getBidHistory();
    }, []);

    useEffect(() => {
        setShowEntries_state((prev) => ({
            ...prev,
            start: currentPage_state.user_bid_history,
        }));
        getBidHistory();
    }, [currentPage_state]);

    // ---------- Sorting / Searching / Pagination helpers ----------
    // header mapping (index in header array -> field key) for sorting
    const headerFieldsMap: Record<number, string | null> = {
        0: null, // "#"
        1: "user_name",
        2: "bid_tx_id",
        3: "game_name",
        4: "pana",
        5: "session",
        6: "open_pana",
        7: "open_digit",
        8: "close_pana",
        9: "close_digit",
        10: "points",
        11: null, // "Action"
    };

    // compute working dataset: start from filteredFullData -> apply sort -> apply search -> paginate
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
                    (r.bid_tx_id || "").toString().toLowerCase().includes(s) ||
                    (r.game_name || "").toString().toLowerCase().includes(s) ||
                    (r.pana || "").toString().toLowerCase().includes(s) ||
                    (r.session || "").toString().toLowerCase().includes(s) ||
                    (r.open_pana || "").toString().toLowerCase().includes(s) ||
                    (r.open_digit || "").toString().toLowerCase().includes(s) ||
                    (r.close_pana || "").toString().toLowerCase().includes(s) ||
                    (r.close_digit || "").toString().toLowerCase().includes(s) ||
                    (r.points || "").toString().toLowerCase().includes(s)
                );
            });
        }

        console.log("working", working);
        // update recordsFiltered (after search)
        // (we only update computedRecords locally; the stored recordsFiltered reflects pre-search count)
        // const computedRecords = working.length;

        // Pagination
        // const limit = showEntries_state.length || completeData_state.limit || 10;
        // const page = Math.max(1, currentPage_state.user_bid_history || 1);
        // const startIndex = (page - 1) * limit;
        // const pageRows = working.slice(startIndex, startIndex + limit);
        // console.log("PG", pageRows);
        const pageRows = working;

        return { pageRows };
    };

    // update completeData_state.game_names when gameNames changes
    let { pageRows } = computeWorkingData();
    // setFinalData(pageRows);

    // useEffect(() => {
    //   setCompleteData_state((prev: any) => ({
    //     ...prev,
    //     data: historyData,
    //   }));
    //   console.log("History data updated:", historyData)
    // }, [historyData]);

    useEffect(() => {
        // console.log("Game names :", gameNames);
        setCompleteData_state((prev: any) => ({
            ...prev,
            games_name: gameNames,
        }));
    }, [gameNames]);
    // esl

    // update displayed record count when computedRecords changes
    useEffect(() => {
        setCompleteData_state((prev: any) => ({
            ...prev,
            recordsFiltered: totalRecords,
        }));
        console.log("4 updated FullFilteredData -", filteredFullData);
        pageRows = computeWorkingData().pageRows;
        // const computedRecords = computeWorkingData().computedRecords;
        console.log("pageRows -", pageRows);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredFullData]);

    // When entries-per-page changes or search changes, reset to page 1
    useEffect(() => {
        setCurrentPage_state((prev) => ({ ...prev, user_bid_history: 1 }));
    }, [showEntries_state.length, showEntries_state.searchValue]);

    // Sorting handler: set fieldIndex to header index and toggle order
    const orderDir_handler = (index: number) => {
        // index is header index in the rendered header array
        setShowEntries_state((prev) => ({
            ...prev,
            order: prev.order === 1 ? -1 : 1,
            fieldIndex: index,
        }));
    };

    // Export function (uses provided exportDataUtil)
    const exportData = (type: string) => {
        const headers = [
            "#",
            "User Mobile",
            "User Name",
            "Bid Number",
            "Bid Amount",
            "Winning Amount",
            "Type",
            "Bid TX ID",
            "Bid Time",
        ];

        const rows = (filteredFullData || []).map((u: any, i: number) => [
            i + 1,
            u.mobile,
            u.user_name,
            `${u.open_digit ?? "-"}-${u.close_digit ?? "-"}`,
            u.points ?? 0,
            "-", // Winning amount static placeholder
            u.pana,
            u.bid_tx_id,
            u.createdAt ?? u.date ?? "-",
        ]);

        if (["copy", "excel", "csv", "pdf", "print"].includes(type)) {
            exportDataUtil(type as any, headers, rows, "user_bid_history");
        }

        setExportDropdownOpen(false);
    };

    // outside click to close export dropdown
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

    // helper: apply submit button
    const handleSubmit = () => {
        getBidHistory();
    };
    console.log("totalRecords", totalRecords);

    return (
        <main className="mx-auto space-y-4">
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Bid Archive History Report
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Date Range */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Date Range
                        </label>

                        {/* Stack on small, row on sm+; add spacing and min-w to prevent overlap */}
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

                        {/* {formErrors.date_range && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.date_range}
              </span>
            )} */}
                    </div>

                    {/* Game Name */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Game Name
                        </label>
                        <select
                            className="border rounded px-3 py-1 text-sm w-full"
                            value={formInputs.selected_gameDB_id}
                            onChange={(e) =>
                                setFormInputs((prev) => ({
                                    ...prev,
                                    selected_gameDB_id: e.target.value,
                                }))
                            }
                        >
                            <option value="">Select Name</option>
                            {/* {gameNames.map((game: any) => ( */}
                            {completeData_state.games_name.map((game: any) => (
                                <option key={game._id} value={game._id}>
                                    {game.game_name}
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

                    {/* Game Type */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                            Game Type
                        </label>
                        <select
                            className="border rounded px-3 py-1 text-sm w-full"
                            value={formInputs.selected_gameType}
                            onChange={(e) =>
                                setFormInputs((prev) => ({
                                    ...prev,
                                    selected_gameType: e.target.value,
                                }))
                            }
                        >
                            <option value="">Select Game Type</option>
                            <option value="all">All Type</option>
                            {gameTypes.map((v, i) => (
                                <option key={i} value={v}>
                                    {v}
                                </option>
                            ))}
                        </select>
                    </div>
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

            {/* Bid History Report Table */}
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Bid Archive History List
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
                                    "Bid TX ID",
                                    "Game",
                                    "Type",
                                    "Session",
                                    "Open Pana",
                                    "Open Digit",
                                    "Close Pana",
                                    "Close Digit",
                                    "Amount",
                                    "Action",
                                ].map((label, i) => (
                                    <th
                                        key={i}
                                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["Amount"].includes(label)
                                            ? ""
                                            : "cursor-pointer min-w-[120px]"
                                            }`}
                                        onClick={
                                            ["Amount"].includes(label)
                                                ? () => orderDir_handler(i)
                                                : undefined
                                        }
                                    >
                                        <div className="flex items-center gap-1">
                                            {label}
                                            {["Amount"].includes(label) &&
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
                                    pageRows.map((bid: any, index: number) => (
                                        <tr key={bid._id} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {(currentPage_state.user_bid_history - 1) *
                                                    showEntries_state.length +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.user_name}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                                                {bid.bid_tx_id}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                                                {bid.game_name}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                                                {bid.pana}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.session}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.open_pana}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.open_digit}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.close_pana}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.close_digit}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                {bid.points}
                                            </td>
                                            <td className="border border-gray-200 px-2.5 py-3 text-sm">
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        className="p-1 rounded hover:bg-gray-200 transition cursor-pointer"
                                                        title="Edit"
                                                    >
                                                        <PencilLine size={16} className="text-gray-600" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={12} className="py-6 text-center text-gray-500">
                                            No data found
                                        </td>
                                    </tr>
                                )
                            ) : (
                                <tr>
                                    <td colSpan={12} className="py-6 text-center">
                                        {/* <CustomLoader height="500px" /> */}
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
                        currentPage_state={currentPage_state.user_bid_history}
                        property_name="user_bid_history"
                        setCurrentPage_state={setCurrentPage_state}
                    />
                )}
            </section>
        </main>
    );
};

export default User_bid_archive_history;
