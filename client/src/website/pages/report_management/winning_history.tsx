import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import Pagination from "../../components/pagination";
import { gameTypes, options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import Smile_image from "../../assets/smile.png";
import Sad_image from "../../assets/sad.png";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";

type BidRow = {
  _id: string;
  userDB_id: string;
  gameDB_id: string;
  game_name: string;
  pana: string;
  session: string;
  digits: string;
  winning_points: number;
  closedigits: string;
  points: number;
  bid_tx_id: string;
  status: number;
  pay_status: number;
  bid_date: string;
  insert_date: string;
};

type WinRow = {
  winning_points: number;
  wining_date: string;
  game_name: string;
  pana: string;
  session: string;
};

type Game = {
  _id: string;
  game_name: string;
  open_time: string;
  close_time: string;
  status: number;
  market_status: number;
};

const Winning_history: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const getTodayStr = () => new Date().toISOString().split("T")[0];
  // const getYesterdayStr = () => {
  //   const d = new Date();
  //   d.setDate(d.getDate() - 1);
  //   return d.toISOString().split("T")[0];
  // };

  // ---------- component state ----------
  const [games, setGames] = useState<Game[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);

  const [formInputs, setFormInputs] = useState({
    // start_date: getYesterdayStr(),
    start_date: getTodayStr(),
    end_date: getTodayStr(),
    selected_gameDB_id: "",
    gameType: "all",
  });

  const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
  const [loading, setLoading] = useState({
    submit: false,
    view_bid: false,
    view_win: false,
  });

  const [filteredBidFull, setFilteredBidFull] = useState<BidRow[]>([]);
  const [filteredWinFull, setFilteredWinFull] = useState<WinRow[]>([]);

  // Filtered data for display
  const [filteredBidData, setFilteredBidData] = useState<BidRow[]>([]);
  const [filteredWinData, setFilteredWinData] = useState<WinRow[]>([]);

  const [totals, setTotals] = useState({
    total_bid_amount: 0,
    total_win_amount: 0,
    total_profit_amount: 0,
    total_loss_amount: 0,
  });

  // Table state management
  const [tableShow, setTableShow] = useState({
    bid_table: false,
    win_table: false,
  });

  const [showEntries_state, setShowEntries_state] = useState({
    length_bid: 10,
    length_win: 10,
    searchValue_bid: "",
    searchValue_win: "",
    fieldIndex_bid: -1,
    fieldIndex_win: -1,
    order_bid: -1,
    order_win: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [k: string]: number;
  }>({
    user_bid_history: 1,
    user_win_history: 1,
  });

  const parseTime = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    if (period === "PM" && hour !== 12) {
      hour += 12;
    } else if (period === "AM" && hour === 12) {
      hour = 0;
    }
    return hour * 60 + minute;
  };

  // Fetch games list on component mount
  useEffect(() => {
    const fetchGames = async () => {
      try {
        setLoadingGames(true);
        const response = await axiosHandle.post(
          "admin/game-name-list-grid-data",
          {accessing:"6-4"},
          "game names"
        );

        if (response && response.success) {
          // Frontend sorting by open_time (ascending), then by game_name (ascending)
          const sortedData = [...response.data].sort((a: Game, b: Game) => {
            const timeA = parseTime(a.open_time);
            const timeB = parseTime(b.open_time);
            if (timeA === timeB) {
              return a.game_name.localeCompare(b.game_name); // Secondary sort by name asc
            }
            const dir = 1; // Ascending
            return dir * (timeA - timeB);
          });
          console.log("🚀 ~ getGamesNames ~ sortedData:", sortedData);
          setGames(sortedData);
        }
      } catch (error) {
        console.error("Failed to fetch games:", error);
      } finally {
        setLoadingGames(false);
      }
    };

    fetchGames();
  }, []);

  // API call to get bid winning report details
  const fetchBidWinningReport = async (startDate: string, endDate: string) => {
    try {
      setLoading((p) => ({ ...p, submit: true }));

      const response = await axiosHandle.post(
        "admin/get-bid-winning-report-details",
        {
          result_dec_start_date: startDate,
          result_dec_end_date: endDate,
          selected_gameDB_id: formInputs?.selected_gameDB_id,
          gameType: formInputs?.gameType,
          accessing: "6-4",
        },
        "bid winning report"
      );

      if (response && response.success) {
        setTotals({
          total_bid_amount: response?.total_bid_amount || 0,
          total_win_amount: response?.total_win_amount || 0,
          total_profit_amount: response?.total_profit_amount || 0,
          total_loss_amount: response?.total_loss_amount || 0,
        });

        setFilteredBidFull(response?.bid_details || []);
        setFilteredWinFull(response?.win_details || []);

        // Initialize filtered data with full data
        setFilteredBidData(response?.bid_details || []);
        setFilteredWinData(response?.win_details || []);
      }
    } catch (error) {
      console.error("Error fetching bid winning report:", error);
    } finally {
      setLoading((p) => ({ ...p, submit: false }));
    }
  };

  // ---------- apply top filters ----------
  const handleSubmit = () => {
    const { start_date, end_date } = formInputs;
    const errors: { [k: string]: string } = {};

    if (!start_date || !end_date) errors.date_range = "Date range is required";
    if (start_date && end_date && new Date(start_date) > new Date(end_date)) {
      errors.date_range = "Start date cannot be after end date";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    fetchBidWinningReport(start_date, end_date);
  };

  // run once on mount so data shows without clicking Submit
  useEffect(() => {
    handleSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Filter data based on search inputs ----------
  useEffect(() => {
    // Filter bid data
    const filteredBid = filteredBidFull.filter((bid) => {
      const searchTerm = showEntries_state.searchValue_bid.toLowerCase();
      return (
        bid.game_name.toLowerCase().includes(searchTerm) ||
        bid.pana.toLowerCase().includes(searchTerm) ||
        bid.session.toLowerCase().includes(searchTerm) ||
        bid.digits.toLowerCase().includes(searchTerm) ||
        (bid.closedigits &&
          bid.closedigits.toLowerCase().includes(searchTerm)) ||
        bid.points.toString().includes(searchTerm) ||
        bid.winning_points.toString().includes(searchTerm) ||
        bid.bid_tx_id.toLowerCase().includes(searchTerm) ||
        bid.bid_date.toLowerCase().includes(searchTerm) ||
        bid.insert_date.toLowerCase().includes(searchTerm)
      );
    });
    setFilteredBidData(filteredBid);

    // Reset to first page when search changes
    setCurrentPage_state((prev) => ({ ...prev, user_bid_history: 1 }));
  }, [filteredBidFull, showEntries_state.searchValue_bid]);

  useEffect(() => {
    // Filter win data
    const filteredWin = filteredWinFull.filter((win) => {
      const searchTerm = showEntries_state.searchValue_win.toLowerCase();
      return (
        win.game_name.toLowerCase().includes(searchTerm) ||
        win.pana.toLowerCase().includes(searchTerm) ||
        win.session.toLowerCase().includes(searchTerm) ||
        win.winning_points.toString().includes(searchTerm) ||
        win.wining_date.toLowerCase().includes(searchTerm)
      );
    });
    setFilteredWinData(filteredWin);

    // Reset to first page when search changes
    setCurrentPage_state((prev) => ({ ...prev, user_win_history: 1 }));
  }, [filteredWinFull, showEntries_state.searchValue_win]);

  // Calculate paginated data
  const bidStartIndex =
    (currentPage_state.user_bid_history - 1) * showEntries_state.length_bid;
  const paginatedBidData = filteredBidData.slice(
    bidStartIndex,
    bidStartIndex + showEntries_state.length_bid
  );

  const winStartIndex =
    (currentPage_state.user_win_history - 1) * showEntries_state.length_win;
  const paginatedWinData = filteredWinData.slice(
    winStartIndex,
    winStartIndex + showEntries_state.length_win
  );

  // ---------- Export ----------
  const exportData = (type: string, which: "bid" | "win") => {
    if (which === "bid") {
      const headers = [
        "Game Name",
        "Game Type",
        "Session",
        "Digits",
        "Closed Digits",
        "Bid Amount",
        "Winning Points",
        "Bid Tx ID",
        "Bid Date",
        "Insert Date",
      ];
      const rows = filteredBidFull.map((r) => [
        r.game_name,
        r.pana,
        r.session,
        r.digits,
        r.closedigits || "-",
        r.points,
        r.winning_points,
        r.bid_tx_id,
        r.bid_date,
        r.insert_date,
      ]);
      exportDataUtil(type as any, headers, rows, "winning_bid_report");
    } else {
      const headers = [
        "Game Name",
        "Game Type",
        "Session",
        "Winning Points",
        "Win Date",
      ];
      const rows = filteredWinFull.map((r) => [
        r.game_name,
        r.pana,
        r.session,
        r.winning_points,
        r.wining_date,
      ]);
      exportDataUtil(type as any, headers, rows, "winning_win_report");
    }
    setExportDropdownOpen(false);
  };

  // outside click to close export dropdown
  const exportDropdownRef = useRef<HTMLDivElement | null>(null);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        exportDropdownRef.current &&
        !exportDropdownRef.current.contains(e.target as Node)
      ) {
        setExportDropdownOpen(false);
      }
    }

    if (exportDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [exportDropdownOpen]);

  // const orderDir_handler = (index: number, which: "bid" | "win") => {

  // Sorting not applicable since we don't have detailed data
  // };

  return (
    <main className="mx-auto space-y-4">
      {/* Filters */}
      <section className="bg-white rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          Winning History
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="text-sm font-medium block mb-1">Start Date</label>
            <input
              type="date"
              value={formInputs.start_date}
              max={getTodayStr()}
              onChange={(e) =>
                setFormInputs((p) => ({ ...p, start_date: e.target.value }))
              }
              className="border rounded w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">End Date</label>
            <input
              type="date"
              value={formInputs.end_date}
              max={getTodayStr()}
              onChange={(e) =>
                setFormInputs((p) => ({ ...p, end_date: e.target.value }))
              }
              className="border rounded w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Game</label>
            <select
              className="border rounded w-full px-3 py-2 text-sm"
              value={formInputs.selected_gameDB_id}
              onChange={(e) =>
                setFormInputs((p) => ({
                  ...p,
                  selected_gameDB_id: e.target.value,
                }))
              }
              disabled={loadingGames}
            >
              <option value="">Select Game</option>
              {games.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.game_name}
                </option>
              ))}
            </select>
            {loadingGames && (
              <div className="text-xs text-gray-500 mt-1">Loading games...</div>
            )}
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Game Type</label>
            <select
              className="border rounded w-full px-3 py-2 text-sm"
              value={formInputs.gameType}
              onChange={(e) =>
                setFormInputs((p) => ({ ...p, gameType: e.target.value }))
              }
            >
              <option value="all">All Type</option>
              {gameTypes?.map((gt: any, i: number) => (
                <option key={i} value={gt}>
                  {gt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {formErrors.date_range && (
          <div className="text-red-500 text-sm mt-2">
            {formErrors.date_range}
          </div>
        )}

        <div className="flex justify-end mt-4">
          <button
            onClick={handleSubmit}
            disabled={loading.submit}
            className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition ${
              loading.submit
                ? "bg-blue-400 text-white cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading.submit ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </section>

      {/* Totals & View Buttons */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-4">
            <div className="border border-dashed border-blue-300 rounded-md px-4 py-3 flex items-center justify-between">
              <h3 className="text-blue-600 font-semibold text-lg">
                Total Bid Amount
              </h3>
              <div className="flex items-center gap-3">
                <span className="font-bold">₹ {totals.total_bid_amount}</span>
                <button
                  onClick={() => {
                    setTableShow({ bid_table: true, win_table: false });
                    setCurrentPage_state((p) => ({
                      ...p,
                      user_bid_history: 1,
                    }));
                  }}
                  className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
                >
                  View
                </button>
              </div>
            </div>

            <div className="border border-dashed border-purple-300 rounded-md px-4 py-3 flex items-center justify-between">
              <h3 className="text-purple-600 font-semibold text-lg">
                Total Win Amount
              </h3>
              <div className="flex items-center gap-3">
                <span className="font-bold">₹ {totals.total_win_amount}</span>
                <button
                  onClick={() => {
                    setTableShow({ bid_table: false, win_table: true });
                    setCurrentPage_state((p) => ({
                      ...p,
                      user_win_history: 1,
                    }));
                  }}
                  className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
                >
                  View
                </button>
              </div>
            </div>

            <div
              className={`${
                totals.total_profit_amount ? "bg-green-500" : "bg-red-500"
              } text-white rounded-md px-4 py-3 flex items-center justify-between`}
            >
              <h3 className="font-semibold text-lg">
                Total {totals.total_profit_amount ? "Profit" : "Loss"} Amount
              </h3>
              <span className="font-bold">
                ₹{" "}
                {totals.total_profit_amount
                  ? totals.total_profit_amount
                  : totals.total_loss_amount}
              </span>
            </div>
          </div>

          <div className="flex-shrink-0">
            <img
              src={totals.total_profit_amount ? Smile_image : Sad_image}
              alt="emoji"
              className="w-28 h-28 md:w-36 md:h-36 object-contain"
            />
          </div>
        </div>
      </section>

      <section className="space-y-8">
        {tableShow.bid_table && (
          <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Bid History List</h3>

              <div className="relative" ref={exportDropdownRef as any}>
                <button
                  onClick={() => setExportDropdownOpen((s) => !s)}
                  className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200"
                >
                  Export
                </button>
                {exportDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
                    {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => exportData(opt.toLowerCase(), "bid")}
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
            <div className="flex justify-between items-center flex-wrap mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <label className="mr-2">Show</label>
                <select
                  className="border rounded px-2 py-1"
                  value={showEntries_state.length_bid}
                  onChange={(e) =>
                    setShowEntries_state((p) => ({
                      ...p,
                      length_bid: Number(e.target.value),
                    }))
                  }
                >
                  {options.map((v, i) => (
                    <option key={i} value={v.option}>
                      {v.option}
                    </option>
                  ))}
                </select>
                <span className="ml-2">entries</span>
              </div>

              <div className="flex items-center text-sm">
                <label className="mr-2 text-gray-600">Search:</label>
                <input
                  type="text"
                  placeholder="Search..."
                  className="border rounded px-2 py-1"
                  value={showEntries_state.searchValue_bid}
                  onChange={(e) =>
                    setShowEntries_state((p) => ({
                      ...p,
                      searchValue_bid: e.target.value,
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
                      "Game Name",
                      "Game Type",
                      "Session",
                      "Digits",
                      "Closed Digits",
                      "Bid Amount",
                      "Winning Points",
                      "Bid Tx ID",
                      "Bid Date",
                      "Insert Date",
                    ].map((label, i) => (
                      <th
                        key={i}
                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${
                          label !== "#" ? "cursor-pointer min-w-[120px]" : ""
                        }`}
                        // onClick={label !== "#" ? () => orderDir_handler(i, "bid") : undefined}
                      >
                        <div className="flex items-center gap-1">
                          {label}
                          {label !== "#" &&
                            (showEntries_state.order_bid === 1 ? (
                              <ChevronUp size={14} />
                            ) : (
                              <ChevronDown size={14} />
                            ))}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedBidData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
                        className="py-6 text-center text-gray-500"
                      >
                        {showEntries_state.searchValue_bid
                          ? "No matching records found"
                          : "No data found"}
                      </td>
                    </tr>
                  ) : (
                    paginatedBidData.map((r, idx) => (
                      <tr key={r._id + idx} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-2.5 py-3">
                          {bidStartIndex + idx + 1}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.game_name}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3 select-text">
                          {r.pana}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.session}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.digits}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.closedigits || "-"}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.points}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.winning_points}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3 select-text">
                          {r.bid_tx_id}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.bid_date}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.insert_date}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredBidData.length > showEntries_state.length_bid && (
              <div className="mt-4">
                <Pagination
                  recordsFiltered={filteredBidData.length}
                  limit={showEntries_state.length_bid}
                  totalPages={Math.ceil(
                    filteredBidData.length / showEntries_state.length_bid
                  )}
                  currentPage_state={currentPage_state.user_bid_history}
                  property_name="user_bid_history"
                  setCurrentPage_state={setCurrentPage_state}
                />
              </div>
            )}
          </div>
        )}

        {/* WIN TABLE */}
        {tableShow.win_table && (
          <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Win History List</h3>

              <div className="relative" ref={exportDropdownRef as any}>
                <button
                  onClick={() => setExportDropdownOpen((s) => !s)}
                  className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200"
                >
                  Export
                </button>
                {exportDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-10">
                    {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => exportData(opt.toLowerCase(), "win")}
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
            <div className="flex justify-between items-center flex-wrap mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <label className="mr-2">Show</label>
                <select
                  className="border rounded px-2 py-1"
                  value={showEntries_state.length_win}
                  onChange={(e) =>
                    setShowEntries_state((p) => ({
                      ...p,
                      length_win: Number(e.target.value),
                    }))
                  }
                >
                  {options.map((v, i) => (
                    <option key={i} value={v.option}>
                      {v.option}
                    </option>
                  ))}
                </select>
                <span className="ml-2">entries</span>
              </div>

              <div className="flex items-center text-sm">
                <label className="mr-2 text-gray-600">Search:</label>
                <input
                  type="text"
                  placeholder="Search..."
                  className="border rounded px-2 py-1"
                  value={showEntries_state.searchValue_win}
                  onChange={(e) =>
                    setShowEntries_state((p) => ({
                      ...p,
                      searchValue_win: e.target.value,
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
                      "Game Name",
                      "Game Type",
                      "Session",
                      "Winning Points",
                      "Win Date",
                    ].map((label, i) => (
                      <th
                        key={i}
                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${
                          label !== "#" ? "cursor-pointer min-w-[120px]" : ""
                        }`}
                      >
                        <div className="flex items-center gap-1">{label}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedWinData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-6 text-center text-gray-500"
                      >
                        {showEntries_state.searchValue_win
                          ? "No matching records found"
                          : "No data found"}
                      </td>
                    </tr>
                  ) : (
                    paginatedWinData.map((r, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-2.5 py-3">
                          {winStartIndex + idx + 1}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.game_name}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.pana}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.session}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.winning_points}
                        </td>
                        <td className="border border-gray-200 px-2.5 py-3">
                          {r.wining_date}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredWinData.length > showEntries_state.length_win && (
              <div className="mt-4">
                <Pagination
                  recordsFiltered={filteredWinData.length}
                  limit={showEntries_state.length_win}
                  totalPages={Math.ceil(
                    filteredWinData.length / showEntries_state.length_win
                  )}
                  currentPage_state={currentPage_state.user_win_history}
                  property_name="user_win_history"
                  setCurrentPage_state={setCurrentPage_state}
                />
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default Winning_history;

// import React, { useEffect, useRef, useState } from "react";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import Pagination from "../../components/pagination";
// import { gameTypes, options } from "../../utils/otherFix_values";
// import { exportDataUtil } from "../../utils/exportButton";
// import Smile_image from "../../assets/smile.png";
// import Sad_image from "../../assets/sad.png";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";

// type BidRow = {
//   _id: string;
//   userDB_id: string;
//   gameDB_id: string;
//   game_name: string;
//   pana: string;
//   session: string;
//   digits: string;
//   winning_points: number;
//   closedigits: string;
//   points: number;
//   bid_tx_id: string;
//   status: number;
//   pay_status: number;
//   bid_date: string;
//   insert_date: string;
// };

// type WinRow = {
//   winning_points: number;
//   wining_date: string;
//   game_name: string;
//   pana: string;
//   session: string;
// };

// type Game = {
//   _id: string;
//   game_name: string;
//   open_time: string;
//   close_time: string;
//   status: number;
//   market_status: number;
// };

// // type ApiResponse = {
// //   success: boolean;
// //   total_bid_amount: number;
// //   total_win_amount: number;
// //   total_profit_amount: number;
// //   total_loss_amount: number;
// //   message?: string;
// // };

// const Winning_history: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const getTodayStr = () => new Date().toISOString().split("T")[0];
//   const getYesterdayStr = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return d.toISOString().split("T")[0];
//   };

//   // ---------- component state ----------
//   const [games, setGames] = useState<Game[]>([]);
//   const [loadingGames, setLoadingGames] = useState(true);

//   const [formInputs, setFormInputs] = useState({
//     start_date: getYesterdayStr(),
//     end_date: getTodayStr(),
//     selected_gameDB_id: "",
//     gameType: "all",
//   });

//   const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
//   const [loading, setLoading] = useState({
//     submit: false,
//     view_bid: false,
//     view_win: false,
//   });

//   const [filteredBidFull, setFilteredBidFull] = useState<BidRow[]>([]);
//   const [filteredWinFull, setFilteredWinFull] = useState<WinRow[]>([]);

//   const [totals, setTotals] = useState({
//     total_bid_amount: 0,
//     total_win_amount: 0,
//     total_profit_amount: 0,
//     total_loss_amount: 0,
//   });

//   // Fetch games list on component mount
//   useEffect(() => {
//     const fetchGames = async () => {
//       try {
//         setLoadingGames(true);
//         const response = await axiosHandle.post(
//           'admin/game-name-list-grid-data',
//           {
//             start: 0,
//             length: 100,
//             searchValue: '',
//             fieldIndex: 0,
//             order: -1,
//             accessing: '9'
//           },
//           'game names'
//         );

//         if (response && response.data) {
//           setGames(response.data);
//         }
//       } catch (error) {
//         console.error('Failed to fetch games:', error);
//       } finally {
//         setLoadingGames(false);
//       }
//     };

//     fetchGames();
//   }, []);

//   // API call to get bid winning report details
//   const fetchBidWinningReport = async (startDate: string, endDate: string) => {
//     try {
//       setLoading((p) => ({ ...p, submit: true }));

//       const response = await axiosHandle.post(
//         'admin/get-bid-winning-report-details',
//         {
//           result_dec_start_date: startDate,
//           result_dec_end_date: endDate,
//           selected_gameDB_id: formInputs?.selected_gameDB_id,
//           gameType: formInputs?.gameType
//         },
//         'bid winning report'
//       );

//       if (response && response.success) {
//         setTotals({
//           total_bid_amount: response?.total_bid_amount || 0,
//           total_win_amount: response?.total_win_amount || 0,
//           total_profit_amount: response?.total_profit_amount || 0,
//           total_loss_amount: response?.total_loss_amount || 0,
//         });

//         setFilteredBidFull(response?.bid_details || []);
//         setFilteredWinFull(response?.win_details || []);
//       }
//     } catch (error) {
//       console.error("Error fetching bid winning report:", error);
//     } finally {
//       setLoading((p) => ({ ...p, submit: false }));
//     }
//   };

//   // ---------- apply top filters ----------
//   const handleSubmit = () => {
//     const { start_date, end_date } = formInputs;
//     const errors: { [k: string]: string } = {};

//     if (!start_date || !end_date) errors.date_range = "Date range is required";
//     if (start_date && end_date && new Date(start_date) > new Date(end_date)) {
//       errors.date_range = "Start date cannot be after end date";
//     }

//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }

//     setFormErrors({});
//     fetchBidWinningReport(start_date, end_date);
//   };

//   // run once on mount so data shows without clicking Submit
//   useEffect(() => {
//     handleSubmit();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ---------- Export ----------
//   const exportData = (type: string, which: "bid" | "win") => {
//     if (which === "bid") {
//       const headers = ["Game Name", "Game Type", "Session", "Digits", "Closed Digits", "Bid Amount", "Winning Points", "Bid Tx ID", "Bid Date", "Insert Date"];
//       const rows = filteredBidFull.map(r => [
//         r.game_name,
//         r.pana,
//         r.session,
//         r.digits,
//         r.closedigits || "-",
//         r.points,
//         r.winning_points,
//         r.bid_tx_id,
//         r.bid_date,
//         r.insert_date
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_bid_report");
//     } else {
//       const headers = ["Game Name", "Game Type", "Session", "Winning Points", "Win Date"];
//       const rows = filteredWinFull.map(r => [
//         r.game_name,
//         r.pana,
//         r.session,
//         r.winning_points,
//         r.wining_date
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_win_report");
//     }
//     setExportDropdownOpen(false);
//   };

//   // outside click to close export dropdown
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
//         setExportDropdownOpen(false);
//       }
//     }

//     if (exportDropdownOpen) {
//       document.addEventListener("mousedown", handleClickOutside);
//     }

//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [exportDropdownOpen]);

//   // Table state management
//   const [tableShow, setTableShow] = useState({
//     bid_table: false,
//     win_table: false,
//   });

//   const [showEntries_state, setShowEntries_state] = useState({
//     length_bid: 10,
//     length_win: 10,
//     searchValue_bid: "",
//     searchValue_win: "",
//     fieldIndex_bid: -1,
//     fieldIndex_win: -1,
//     order_bid: -1,
//     order_win: -1,
//   });

//   const [currentPage_state, setCurrentPage_state] = useState<{ [k: string]: number }>({
//     user_bid_history: 1,
//     user_win_history: 1,
//   });
//   console.log(currentPage_state)

//   const orderDir_handler = (index: number, which: "bid" | "win") => {
//     // Sorting not applicable since we don't have detailed data
//   };
//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm">
//         <h2 className="text-lg font-semibold text-gray-800 mb-3">Winning History</h2>

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
//           <div>
//             <label className="text-sm font-medium block mb-1">Start Date</label>
//             <input
//               type="date"
//               value={formInputs.start_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, start_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">End Date</label>
//             <input
//               type="date"
//               value={formInputs.end_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, end_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game</label>
//             <select
//               className="border rounded w-full px-3 py-2 text-sm"
//               value={formInputs.selected_gameDB_id}
//               onChange={(e) => setFormInputs((p) => ({ ...p, selected_gameDB_id: e.target.value }))}
//               disabled={loadingGames}
//             >
//               <option value="">Select Game</option>
//               {games.map((g) => (
//                 <option key={g._id} value={g._id}>
//                   {g.game_name}
//                 </option>
//               ))}
//             </select>
//             {loadingGames && (
//               <div className="text-xs text-gray-500 mt-1">Loading games...</div>
//             )}
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game Type</label>
//             <select className="border rounded w-full px-3 py-2 text-sm" value={formInputs.gameType} onChange={(e) => setFormInputs((p) => ({ ...p, gameType: e.target.value }))}>
//               <option value="all">All Type</option>
//               {gameTypes?.map((gt: any, i: number) => (
//                 <option key={i} value={gt}>
//                   {gt}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {formErrors.date_range && <div className="text-red-500 text-sm mt-2">{formErrors.date_range}</div>}

//         <div className="flex justify-end mt-4">
//           <button
//             onClick={handleSubmit}
//             disabled={loading.submit}
//             className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition ${loading.submit ? "bg-blue-400 text-white cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
//           >
//             {loading.submit ? (
//               <>
//                 <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
//                 Submitting...
//               </>
//             ) : (
//               "Submit"
//             )}
//           </button>
//         </div>
//       </section>

//       {/* Totals & View Buttons */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <div className="flex flex-col md:flex-row items-center justify-between gap-6">
//           <div className="flex-1 space-y-4">
//             <div className="border border-dashed border-blue-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-blue-600 font-semibold text-lg">Total Bid Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_bid_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: true, win_table: false });
//                     setCurrentPage_state((p) => ({ ...p, user_bid_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className="border border-dashed border-purple-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-purple-600 font-semibold text-lg">Total Win Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_win_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: false, win_table: true });
//                     setCurrentPage_state((p) => ({ ...p, user_win_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className={`${totals.total_profit_amount ? "bg-green-500" : "bg-red-500"} text-white rounded-md px-4 py-3 flex items-center justify-between`}>
//               <h3 className="font-semibold text-lg">Total {totals.total_profit_amount ? "Profit" : "Loss"} Amount</h3>
//               <span className="font-bold">₹ {totals.total_profit_amount ? totals.total_profit_amount : totals.total_loss_amount}</span>
//             </div>
//           </div>

//           <div className="flex-shrink-0">
//             <img src={totals.total_profit_amount ? Smile_image : Sad_image} alt="emoji" className="w-28 h-28 md:w-36 md:h-36 object-contain" />
//           </div>
//         </div>
//       </section>

//        <section className="space-y-8">
//          {tableShow.bid_table && (
//            <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//              <div className="flex justify-between items-center mb-4">
//                <h3 className="text-lg font-semibold">Bid History List</h3>

//                <div className="relative" ref={exportDropdownRef as any}>
//                  <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                    Export
//                  </button>
//                  {exportDropdownOpen && (
//                    <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                      {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                        <button key={opt} onClick={() => exportData(opt.toLowerCase(), "bid")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                          {opt}
//                        </button>
//                      ))}
//                    </div>
//                  )}
//                </div>
//              </div>

//              {/* Controls */}
//              <div className="flex justify-between items-center flex-wrap mb-4">
//                <div className="flex items-center text-sm text-gray-600">
//                  <label className="mr-2">Show</label>
//                  <select className="border rounded px-2 py-1" value={showEntries_state.length_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_bid: Number(e.target.value) }))}>
//                    {options.map((v, i) => (
//                      <option key={i} value={v.option}>
//                        {v.option}
//                      </option>
//                    ))}
//                  </select>
//                  <span className="ml-2">entries</span>
//                </div>

//                <div className="flex items-center text-sm">
//                  <label className="mr-2 text-gray-600">Search:</label>
//                  <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_bid: e.target.value }))} />
//                </div>
//              </div>

//              {/* Table */}
//              <div className="overflow-x-auto">
//                <table className="w-full table-auto border-collapse text-sm">
//                  <thead>
//                     <tr className="bg-gray-100">
//                       {["#", "Game Name", "Game Type", "Session", "Digits", "Closed Digits", "Bid Amount", "Winning Points", "Bid Tx ID", "Bid Date", "Insert Date"].map((label, i) => (
//                         <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`} onClick={label !== "#" ? () => orderDir_handler(i, "bid") : undefined}>
//                           <div className="flex items-center gap-1">
//                             {label}
//                             {label !== "#" && (showEntries_state.order_bid === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
//                           </div>
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredBidFull.length === 0 ? (
//                       <tr>
//                         <td colSpan={11} className="py-6 text-center text-gray-500">No data found</td>
//                       </tr>
//                     ) : (
//                       filteredBidFull.map((r, idx) => (
//                         <tr key={r._id + idx} className="hover:bg-gray-50">
//                           <td className="border border-gray-200 px-2.5 py-3">{idx + 1}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.game_name}</td>
//                           <td className="border border-gray-200 px-2.5 py-3 select-text">{r.pana}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.digits}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.closedigits || "-"}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.points}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.winning_points}</td>
//                           <td className="border border-gray-200 px-2.5 py-3 select-text">{r.bid_tx_id}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.bid_date}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.insert_date}</td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                </table>
//              </div>

//             {/* Pagination */}
//               {/* {computedWin > showEntries_state.length_win && (
//                 <div className="mt-4"> */}
//                   <Pagination
//                     recordsFiltered={computedWin}
//                     limit={showEntries_state.length_win}
//                     totalPages={Math.ceil(computedWin / showEntries_state.length_win)}
//                     currentPage_state={currentPage_state.user_win_history}
//                     property_name="user_win_history"
//                     setCurrentPage_state={setCurrentPage_state}
//                   />
//                 {/* </div>
//               )} */}
//            </div>
//          )}

//          {/* WIN TABLE */}
//          {tableShow.win_table && (
//            <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//              <div className="flex justify-between items-center mb-4">
//                <h3 className="text-lg font-semibold">Win History List</h3>

//                <div className="relative" ref={exportDropdownRef as any}>
//                  <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                    Export
//                  </button>
//                  {exportDropdownOpen && (
//                    <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-10">
//                      {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                        <button key={opt} onClick={() => exportData(opt.toLowerCase(), "win")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                          {opt}
//                        </button>
//                      ))}
//                    </div>
//                  )}
//                </div>
//              </div>

//              {/* Controls */}
//              <div className="flex justify-between items-center flex-wrap mb-4">
//                <div className="flex items-center text-sm text-gray-600">
//                  <label className="mr-2">Show</label>
//                  {/* <select className="border rounded px-2 py-1" value={showEntries_state.length_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_win: Number(e.target.value) }))}>
//                    {options.map((v, i) => (
//                      <option key={i} value={v.option}>
//                        {v.option}
//                      </option>
//                    ))}
//                  </select> */}
//                  <span className="ml-2">entries</span>
//                </div>

//                <div className="flex items-center text-sm">
//                  <label className="mr-2 text-gray-600">Search:</label>
//                  {/* <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_win: e.target.value }))} /> */}
//                </div>
//              </div>

//              {/* Table */}
//              <div className="overflow-x-auto">
//                <table className="w-full table-auto border-collapse text-sm">
//                  <thead>
//                     <tr className="bg-gray-100">
//                       {["#", "Game Name", "Game Type", "Session", "Winning Points", "Win Date"].map((label, i) => (
//                         <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`}>
//                           <div className="flex items-center gap-1">
//                             {label}
//                           </div>
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredWinFull.length === 0 ? (
//                       <tr>
//                         <td colSpan={6} className="py-6 text-center text-gray-500">No data found</td>
//                       </tr>
//                     ) : (
//                       filteredWinFull.map((r, idx) => (
//                         <tr key={idx} className="hover:bg-gray-50">
//                           <td className="border border-gray-200 px-2.5 py-3">{idx + 1}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.game_name}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.pana}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.winning_points}</td>
//                           <td className="border border-gray-200 px-2.5 py-3">{r.wining_date}</td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                </table>
//              </div>

//              {/* Pagination */}
//              {/* {computedWin > showEntries_state.length_win && (
//                <div className="mt-4">
//                  <Pagination
//                    recordsFiltered={computedWin}
//                    limit={showEntries_state.length_win}
//                    totalPages={Math.ceil(computedWin / showEntries_state.length_win)}
//                    currentPage_state={currentPage_state.user_win_history}
//                    property_name="user_win_history"
//                    setCurrentPage_state={setCurrentPage_state}
//                  />
//                </div>
//              )} */}
//            </div>
//          )}
//        </section>
//     </main>
//   );
// };

// export default Winning_history;

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import Pagination from "../../components/pagination";
// import { options, gameTypes } from "../../utils/otherFix_values";
// import { exportDataUtil } from "../../utils/exportButton";
// import Smile_image from "../../assets/smile.png";
// import Sad_image from "../../assets/sad.png";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";

// /**
//  * Winning_history (final)
//  * - Min Amount removed
//  * - "Points" used as "Bid Amount"
//  * - Win table "Amount" shown as "Win Amount"
//  * - On mount, filters are applied automatically (without clicking Submit)
//  */

// type BidRow = {
//   _id: string;
//   user_name: string;
//   mobile?: string;
//   pana: string;
//   session: string;
//   open_pana: string;
//   open_digit: string;
//   close_pana?: string;
//   close_digit?: string;
//   points: number; // used as Bid Amount
//   bid_tx_id: string;
//   insert_date: string; // "YYYY-MM-DD HH:mm"
//   date?: string; // YYYY-MM-DD
// };

// type WinRow = BidRow & {
//   tx_request_number?: string;
//   winning_points?: number;
//   winning_amount?: number; // used as Win Amount
// };

// type Game = {
//   _id: string;
//   game_name: string;
//   open_time: string;
//   close_time: string;
//   status: number;
//   market_status: number;
// };

// const Winning_history: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   // ---------- helper dates ----------
//   const getTodayStr = () => new Date().toISOString().split("T")[0];
//   const getYesterdayStr = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return d.toISOString().split("T")[0];
//   };

//   // 10-day dummy data (2025-08-23 .. 2025-09-01)
//   const staticBidData: BidRow[] = [
//     // 2025-08-23 (profit day)
//     { _id: "b_20250823_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "123", open_digit: "4", close_pana: "000", close_digit: "0", points: 120, bid_tx_id: "TXB_230823_1", insert_date: "2025-08-23 10:00", date: "2025-08-23" },
//     { _id: "b_20250823_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "234", open_digit: "5", close_pana: "678", close_digit: "9", points: 200, bid_tx_id: "TXB_230823_2", insert_date: "2025-08-23 11:15", date: "2025-08-23" },
//     { _id: "b_20250823_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "111", open_digit: "1", close_pana: "222", close_digit: "2", points: 80, bid_tx_id: "TXB_230823_3", insert_date: "2025-08-23 12:20", date: "2025-08-23" },

//     // 2025-08-24 (loss day)
//     { _id: "b_20250824_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "345", open_digit: "6", close_pana: "789", close_digit: "3", points: 150, bid_tx_id: "TXB_240823_1", insert_date: "2025-08-24 09:30", date: "2025-08-24" },
//     { _id: "b_20250824_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "432", open_digit: "8", close_pana: "654", close_digit: "1", points: 180, bid_tx_id: "TXB_240823_2", insert_date: "2025-08-24 10:45", date: "2025-08-24" },
//     { _id: "b_20250824_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "555", open_digit: "5", close_pana: "666", close_digit: "6", points: 120, bid_tx_id: "TXB_240823_3", insert_date: "2025-08-24 13:00", date: "2025-08-24" },

//     // 2025-08-25 (profit day)
//     { _id: "b_20250825_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "159", open_digit: "9", close_pana: "951", close_digit: "1", points: 140, bid_tx_id: "TXB_250823_1", insert_date: "2025-08-25 09:15", date: "2025-08-25" },
//     { _id: "b_20250825_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "246", open_digit: "2", close_pana: "642", close_digit: "4", points: 160, bid_tx_id: "TXB_250823_2", insert_date: "2025-08-25 10:40", date: "2025-08-25" },
//     { _id: "b_20250825_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "202", open_digit: "2", close_pana: "220", close_digit: "2", points: 70, bid_tx_id: "TXB_250823_3", insert_date: "2025-08-25 11:55", date: "2025-08-25" },

//     // 2025-08-26 (loss day)
//     { _id: "b_20250826_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "212", open_digit: "2", close_pana: "221", close_digit: "1", points: 110, bid_tx_id: "TXB_260823_1", insert_date: "2025-08-26 08:05", date: "2025-08-26" },
//     { _id: "b_20250826_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "232", open_digit: "3", close_pana: "322", close_digit: "2", points: 130, bid_tx_id: "TXB_260823_2", insert_date: "2025-08-26 12:30", date: "2025-08-26" },
//     { _id: "b_20250826_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "252", open_digit: "5", close_pana: "525", close_digit: "2", points: 90, bid_tx_id: "TXB_260823_3", insert_date: "2025-08-26 14:00", date: "2025-08-26" },

//     // 2025-08-27 (profit day)
//     { _id: "b_20250827_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "262", open_digit: "6", close_pana: "626", close_digit: "2", points: 150, bid_tx_id: "TXB_270823_1", insert_date: "2025-08-27 09:20", date: "2025-08-27" },
//     { _id: "b_20250827_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "272", open_digit: "7", close_pana: "727", close_digit: "2", points: 190, bid_tx_id: "TXB_270823_2", insert_date: "2025-08-27 11:10", date: "2025-08-27" },
//     { _id: "b_20250827_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "282", open_digit: "8", close_pana: "828", close_digit: "2", points: 60, bid_tx_id: "TXB_270823_3", insert_date: "2025-08-27 15:45", date: "2025-08-27" },

//     // 2025-08-28 (loss day)
//     { _id: "b_20250828_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "303", open_digit: "3", close_pana: "330", close_digit: "0", points: 100, bid_tx_id: "TXB_280823_1", insert_date: "2025-08-28 08:55", date: "2025-08-28" },
//     { _id: "b_20250828_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "404", open_digit: "4", close_pana: "440", close_digit: "0", points: 160, bid_tx_id: "TXB_280823_2", insert_date: "2025-08-28 13:10", date: "2025-08-28" },
//     { _id: "b_20250828_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "121", open_digit: "1", close_pana: "212", close_digit: "2", points: 80, bid_tx_id: "TXB_280823_3", insert_date: "2025-08-28 16:00", date: "2025-08-28" },

//     // 2025-08-29 (profit day)
//     { _id: "b_20250829_1", user_name: "Rahul", pana: "Single Pana", session: "Close", open_pana: "808", open_digit: "8", close_pana: "880", close_digit: "0", points: 140, bid_tx_id: "TXB_290823_1", insert_date: "2025-08-29 10:05", date: "2025-08-29" },
//     { _id: "b_20250829_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "909", open_digit: "9", close_pana: "990", close_digit: "0", points: 180, bid_tx_id: "TXB_290823_2", insert_date: "2025-08-29 12:40", date: "2025-08-29" },
//     { _id: "b_20250829_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "131", open_digit: "1", close_pana: "311", close_digit: "3", points: 70, bid_tx_id: "TXB_290823_3", insert_date: "2025-08-29 17:25", date: "2025-08-29" },

//     // 2025-08-30 (loss day)
//     { _id: "b_20250830_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "141", open_digit: "4", close_pana: "414", close_digit: "1", points: 130, bid_tx_id: "TXB_300823_1", insert_date: "2025-08-30 09:00", date: "2025-08-30" },
//     { _id: "b_20250830_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "151", open_digit: "5", close_pana: "515", close_digit: "1", points: 170, bid_tx_id: "TXB_300823_2", insert_date: "2025-08-30 11:45", date: "2025-08-30" },
//     { _id: "b_20250830_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "161", open_digit: "6", close_pana: "616", close_digit: "1", points: 90, bid_tx_id: "TXB_300823_3", insert_date: "2025-08-30 14:10", date: "2025-08-30" },

//     // 2025-08-31 (profit day)
//     { _id: "b_20250831_1", user_name: "Rahul", pana: "Single Digit", session: "Close", open_pana: "171", open_digit: "7", close_pana: "717", close_digit: "1", points: 160, bid_tx_id: "TXB_310823_1", insert_date: "2025-08-31 10:10", date: "2025-08-31" },
//     { _id: "b_20250831_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "181", open_digit: "8", close_pana: "818", close_digit: "1", points: 210, bid_tx_id: "TXB_310823_2", insert_date: "2025-08-31 12:00", date: "2025-08-31" },
//     { _id: "b_20250831_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "191", open_digit: "9", close_pana: "919", close_digit: "1", points: 80, bid_tx_id: "TXB_310823_3", insert_date: "2025-08-31 15:30", date: "2025-08-31" },

//     // 2025-09-01 (loss day)
//     { _id: "b_20250901_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "202", open_digit: "2", close_pana: "220", close_digit: "2", points: 150, bid_tx_id: "TXB_010925_1", insert_date: "2025-09-01 09:40", date: "2025-09-01" },
//     { _id: "b_20250901_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "212", open_digit: "2", close_pana: "221", close_digit: "1", points: 190, bid_tx_id: "TXB_010925_2", insert_date: "2025-09-01 11:05", date: "2025-09-01" },
//     { _id: "b_20250901_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "222", open_digit: "2", close_pana: "333", close_digit: "3", points: 100, bid_tx_id: "TXB_010925_3", insert_date: "2025-09-01 13:20", date: "2025-09-01" },
//   ];

//   const staticWinData: WinRow[] = [
//     // 2025-08-23 -> Rahul wins big (profit day)
//     { _id: "w_20250823_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "123", open_digit: "4", close_pana: "000", close_digit: "0", points: 120, bid_tx_id: "TXW_230823_1", insert_date: "2025-08-23 12:30", date: "2025-08-23", tx_request_number: "REQ_230823_1", winning_points: 500, winning_amount: 600 },

//     // 2025-08-24 -> small single win (loss day overall)
//     { _id: "w_20250824_1", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "432", open_digit: "8", close_pana: "654", close_digit: "1", points: 180, bid_tx_id: "TXW_240823_1", insert_date: "2025-08-24 14:30", date: "2025-08-24", tx_request_number: "REQ_240823_1", winning_points: 50, winning_amount: 100 },

//     // 2025-08-25 -> two winners (profit)
//     { _id: "w_20250825_1", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "246", open_digit: "2", close_pana: "642", close_digit: "4", points: 160, bid_tx_id: "TXW_250823_1", insert_date: "2025-08-25 13:00", date: "2025-08-25", tx_request_number: "REQ_250823_1", winning_points: 200, winning_amount: 800 },
//     { _id: "w_20250825_2", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "159", open_digit: "9", close_pana: "951", close_digit: "1", points: 140, bid_tx_id: "TXW_250823_2", insert_date: "2025-08-25 13:10", date: "2025-08-25", tx_request_number: "REQ_250823_2", winning_points: 100, winning_amount: 200 },

//     // 2025-08-27 -> Rahul wins (profit)
//     { _id: "w_20250827_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "262", open_digit: "6", close_pana: "626", close_digit: "2", points: 150, bid_tx_id: "TXW_270823_1", insert_date: "2025-08-27 16:00", date: "2025-08-27", tx_request_number: "REQ_270823_1", winning_points: 300, winning_amount: 700 },

//     // 2025-08-28 -> small winner (loss overall)
//     { _id: "w_20250828_1", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "121", open_digit: "1", close_pana: "212", close_digit: "2", points: 80, bid_tx_id: "TXW_280823_1", insert_date: "2025-08-28 17:00", date: "2025-08-28", tx_request_number: "REQ_280823_1", winning_points: 30, winning_amount: 120 },

//     // 2025-08-29 -> Amit wins (profit)
//     { _id: "w_20250829_1", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "909", open_digit: "9", close_pana: "990", close_digit: "0", points: 180, bid_tx_id: "TXW_290823_1", insert_date: "2025-08-29 18:00", date: "2025-08-29", tx_request_number: "REQ_290823_1", winning_points: 350, winning_amount: 900 },

//     // 2025-08-30 -> small winners (loss)
//     { _id: "w_20250830_1", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "191", open_digit: "9", close_pana: "919", close_digit: "1", points: 80, bid_tx_id: "TXW_300823_1", insert_date: "2025-08-30 12:15", date: "2025-08-30", tx_request_number: "REQ_300823_1", winning_points: 50, winning_amount: 200 },

//     // 2025-08-31 -> two winners (profit)
//     { _id: "w_20250831_1", user_name: "Rahul", pana: "Single Digit", session: "Close", open_pana: "171", open_digit: "7", close_pana: "717", close_digit: "1", points: 160, bid_tx_id: "TXW_310823_1", insert_date: "2025-08-31 13:30", date: "2025-08-31", tx_request_number: "REQ_310823_1", winning_points: 250, winning_amount: 700 },
//     { _id: "w_20250831_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "181", open_digit: "8", close_pana: "818", close_digit: "1", points: 210, bid_tx_id: "TXW_310823_2", insert_date: "2025-08-31 13:40", date: "2025-08-31", tx_request_number: "REQ_310823_2", winning_points: 150, winning_amount: 400 },

//     // 2025-09-01 -> one small winner (loss overall)
//     { _id: "w_20250901_1", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "222", open_digit: "2", close_pana: "333", close_digit: "3", points: 100, bid_tx_id: "TXW_010925_1", insert_date: "2025-09-01 14:00", date: "2025-09-01", tx_request_number: "REQ_010925_1", winning_points: 60, winning_amount: 240 },
//   ];

//   // ---------- component state ----------
//   const [games, setGames] = useState<Game[]>([]);
//   const [loadingGames, setLoadingGames] = useState(true);

//   const [formInputs, setFormInputs] = useState({
//     start_date: getYesterdayStr(),
//     end_date: getTodayStr(),
//     selected_gameDB_id: "",
//     gameType: "all",
//   });

//   const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
//   const [loading, setLoading] = useState({
//     submit: false,
//     view_bid: false,
//     view_win: false,
//   });

//   const [filteredBidFull, setFilteredBidFull] = useState<BidRow[]>([]);
//   const [filteredWinFull, setFilteredWinFull] = useState<WinRow[]>([]);

//   // Fetch games list on component mount
//   useEffect(() => {
//     const fetchGames = async () => {
//       try {
//         setLoadingGames(true);
//         const response = await axiosHandle.post(
//           'admin/game-name-list-grid-data',
//           {
//             start: 0,
//             length: 100, // Fetch a reasonable number of games
//             searchValue: '',
//             fieldIndex: 0,
//             order: -1,
//             accessing: '9'
//           },
//           'game names'
//         );

//         if (response && response.data) {
//           setGames(response.data);
//         }
//       } catch (error) {
//         console.error('Failed to fetch games:', error);
//       } finally {
//         setLoadingGames(false);
//       }
//     };

//     fetchGames();
//   }, []);

//   // totals (derived)
//   const totals = useMemo(() => {
//     const total_bid_amount = filteredBidFull.reduce((s, r) => s + (r.points || 0), 0);
//     const total_win_amount = filteredWinFull.reduce((s, r) => s + (r.winning_amount || 0), 0);
//     const profit =  total_bid_amount - total_win_amount ;
//     return {
//       total_bid_amount,
//       total_win_amount,
//       total_profit_amount: profit > 0 ? profit : 0,
//       total_loss_amount: profit < 0 ? Math.abs(profit) : 0,
//     };
//   }, [filteredBidFull, filteredWinFull]);

//   const [tableShow, setTableShow] = useState({
//     bid_table: false,
//     win_table: false,
//   });

//   const [showEntries_state, setShowEntries_state] = useState({
//     length_bid: 10,
//     length_win: 10,
//     searchValue_bid: "",
//     searchValue_win: "",
//     fieldIndex_bid: -1,
//     fieldIndex_win: -1,
//     order_bid: -1,
//     order_win: -1,
//   });

//   const [currentPage_state, setCurrentPage_state] = useState<{ [k: string]: number }>({
//     user_bid_history: 1,
//     user_win_history: 1,
//   });

//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // ---------- apply top filters (client-side simulation) ----------
//   const handleSubmit = () => {
//     const { start_date, end_date } = formInputs;
//     const errors: { [k: string]: string } = {};
//     if (!start_date || !end_date) errors.date_range = "Date range is required";
//     if (start_date && end_date && new Date(start_date) > new Date(end_date)) errors.date_range = "Start date cannot be after end date";

//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     setFormErrors({});
//     setLoading((p) => ({ ...p, submit: true }));

//     setTimeout(() => {
//       const s = new Date(start_date + "T00:00:00").getTime();
//       const e = new Date(end_date + "T23:59:59").getTime();

//       const bidFiltered = staticBidData.filter((r) => {
//         const rd = new Date((r.date || r.insert_date.split(" ")[0]) + "T00:00:00").getTime();
//         if (rd < s || rd > e) return false;
//         return true;
//       });

//       const winFiltered = staticWinData.filter((r) => {
//         const rd = new Date((r.date || r.insert_date.split(" ")[0]) + "T00:00:00").getTime();
//         if (rd < s || rd > e) return false;
//         return true;
//       });

//       setFilteredBidFull(bidFiltered);
//       setFilteredWinFull(winFiltered);
//       setTableShow({ bid_table: false, win_table: false });
//       setCurrentPage_state({ user_bid_history: 1, user_win_history: 1 });
//       setLoading((p) => ({ ...p, submit: false }));
//     }, 350);
//   };

//   // run once on mount so data shows without clicking Submit
//   useEffect(() => {
//     handleSubmit();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);
//   // ---------- Export ----------
//   const exportData = (type: string, which: "bid" | "win") => {
//     if (which === "bid") {
//       const headers = ["#", "User Name", "Pana", "Session", "Open Pana", "Open Digit", "Close Pana", "Close Digit", "Bid Amount", "Bid Tx ID", "Tx Date"];
//       const rows = filteredBidFull.map((r, i) => [
//         i + 1,
//         r.user_name,
//         r.pana,
//         r.session,
//         r.open_pana,
//         r.open_digit,
//         r.close_pana || "-",
//         r.close_digit || "-",
//         r.points,
//         r.bid_tx_id,
//         r.insert_date,
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_bid_report");
//     } else {
//       const headers = ["#", "User Name", "Pana", "Session", "Open Pana", "Open Digit", "Close Pana", "Close Digit", "Bid Amount", "Tx Req Number", "Win Amount", "Bid Tx ID", "Tx Date"];
//       const rows = filteredWinFull.map((r, i) => [
//         i + 1,
//         r.user_name,
//         r.pana,
//         r.session,
//         r.open_pana,
//         r.open_digit,
//         r.close_pana || "-",
//         r.close_digit || "-",
//         r.points,
//         (r as WinRow).tx_request_number || "-",
//         (r as WinRow).winning_amount ?? (r as WinRow).winning_points ?? "-",
//         r.bid_tx_id,
//         r.insert_date,
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_win_report");
//     }
//     setExportDropdownOpen(false);
//   };

//   // outside click to close export dropdown
//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     }
//     if (exportDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, [exportDropdownOpen]);

//   // ---------- Sorting / Searching / Pagination helpers ----------
//   const headerFieldsBid: Record<number, string | null> = {
//     0: null,
//     1: "user_name",
//     2: "pana",
//     3: "session",
//     4: "open_pana",
//     5: "open_digit",
//     6: "close_pana",
//     7: "close_digit",
//     8: "points",
//     9: "bid_tx_id",
//     10: "insert_date",
//   };

//   const headerFieldsWin: Record<number, string | null> = {
//     0: null,
//     1: "user_name",
//     2: "pana",
//     3: "session",
//     4: "open_pana",
//     5: "open_digit",
//     6: "close_pana",
//     7: "close_digit",
//     8: "points",
//     9: "tx_request_number",
//     10: "winning_amount",
//     11: "bid_tx_id",
//     12: "insert_date",
//   };

//   const computeWorkingData_bid = () => {
//     let working = [...filteredBidFull];

//     // Sorting
//     if (showEntries_state.fieldIndex_bid !== -1) {
//       const fld = headerFieldsBid[showEntries_state.fieldIndex_bid];
//       if (fld) {
//         const dir = showEntries_state.order_bid === 1 ? 1 : -1;
//         working.sort((a: any, b: any) => {
//           const A = a[fld];
//           const B = b[fld];
//           if (!isNaN(Number(A)) && !isNaN(Number(B))) return (Number(A) - Number(B)) * dir;
//           const astr = (A ?? "").toString().toLowerCase();
//           const bstr = (B ?? "").toString().toLowerCase();
//           return astr < bstr ? -1 * dir : astr > bstr ? 1 * dir : 0;
//         });
//       }
//     }

//     // Search
//     const s = (showEntries_state.searchValue_bid || "").trim().toLowerCase();
//     if (s) {
//       working = working.filter((r) =>
//         [
//           r.user_name,
//           r.bid_tx_id,
//           r.pana,
//           r.session,
//           r.open_pana,
//           r.open_digit,
//           r.close_pana,
//           r.close_digit,
//           String(r.points),
//           r.insert_date,
//         ]
//           .map(String)
//           .some((v) => v.toLowerCase().includes(s))
//       );
//     }

//     const computedRecords = working.length;
//     const limit = showEntries_state.length_bid || 10;
//     const page = Math.max(1, currentPage_state.user_bid_history || 1);
//     const startIndex = (page - 1) * limit;
//     const pageRows = working.slice(startIndex, startIndex + limit);
//     return { pageRows, computedRecords };
//   };

//   const computeWorkingData_win = () => {
//     let working = [...filteredWinFull];

//     // Sorting
//     if (showEntries_state.fieldIndex_win !== -1) {
//       const fld = headerFieldsWin[showEntries_state.fieldIndex_win];
//       if (fld) {
//         const dir = showEntries_state.order_win === 1 ? 1 : -1;
//         working.sort((a: any, b: any) => {
//           const A = a[fld];
//           const B = b[fld];
//           if (!isNaN(Number(A)) && !isNaN(Number(B))) return (Number(A) - Number(B)) * dir;
//           const astr = (A ?? "").toString().toLowerCase();
//           const bstr = (B ?? "").toString().toLowerCase();
//           return astr < bstr ? -1 * dir : astr > bstr ? 1 * dir : 0;
//         });
//       }
//     }

//     // Search
//     const s = (showEntries_state.searchValue_win || "").trim().toLowerCase();
//     if (s) {
//       working = working.filter((r) =>
//         [
//           r.user_name,
//           r.bid_tx_id,
//           r.pana,
//           r.session,
//           r.open_pana,
//           r.open_digit,
//           r.close_pana,
//           r.close_digit,
//           String(r.points),
//           String((r as WinRow).tx_request_number || ""),
//           String((r as WinRow).winning_amount || (r as WinRow).winning_points || ""),
//           r.insert_date,
//         ]
//           .map(String)
//           .some((v) => v.toLowerCase().includes(s))
//       );
//     }

//     const computedRecords = working.length;
//     const limit = showEntries_state.length_win || 10;
//     const page = Math.max(1, currentPage_state.user_win_history || 1);
//     const startIndex = (page - 1) * limit;
//     const pageRows = working.slice(startIndex, startIndex + limit);
//     return { pageRows, computedRecords };
//   };

//   const { pageRows: pageRowsBid, computedRecords: computedBid } = computeWorkingData_bid();
//   const { pageRows: pageRowsWin, computedRecords: computedWin } = computeWorkingData_win();

//   useEffect(() => {
//     setCurrentPage_state((prev) => ({ ...prev, user_bid_history: 1, user_win_history: 1 }));
//   }, [showEntries_state.length_bid, showEntries_state.length_win, showEntries_state.searchValue_bid, showEntries_state.searchValue_win]);

//   const orderDir_handler = (index: number, which: "bid" | "win") => {
//     if (which === "bid") {
//       setShowEntries_state((prev) => ({
//         ...prev,
//         order_bid: prev.order_bid === 1 ? -1 : 1,
//         fieldIndex_bid: index - 1,
//       }));
//     } else {
//       setShowEntries_state((prev) => ({
//         ...prev,
//         order_win: prev.order_win === 1 ? -1 : 1,
//         fieldIndex_win: index - 1,
//       }));
//     }
//   };

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm">
//         <h2 className="text-lg font-semibold text-gray-800 mb-3">Winning History</h2>

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
//           <div>
//             <label className="text-sm font-medium block mb-1">Start Date</label>
//             <input
//               type="date"
//               value={formInputs.start_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, start_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">End Date</label>
//             <input
//               type="date"
//               value={formInputs.end_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, end_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game</label>
//             <select
//               className="border rounded w-full px-3 py-2 text-sm"
//               value={formInputs.selected_gameDB_id}
//               onChange={(e) => setFormInputs((p) => ({ ...p, selected_gameDB_id: e.target.value }))}
//               disabled={loadingGames}
//             >
//               <option value="">Select Game</option>
//               {games.map((g) => (
//                 <option key={g._id} value={g._id}>
//                   {g.game_name}
//                 </option>
//               ))}
//             </select>
//             {loadingGames && (
//               <div className="text-xs text-gray-500 mt-1">Loading games...</div>
//             )}
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game Type</label>
//             <select className="border rounded w-full px-3 py-2 text-sm" value={formInputs.gameType} onChange={(e) => setFormInputs((p) => ({ ...p, gameType: e.target.value }))}>
//               <option value="all">All Type</option>
//               {gameTypes?.map((gt: any, i: number) => (
//                 <option key={i} value={gt}>
//                   {gt}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {formErrors.date_range && <div className="text-red-500 text-sm mt-2">{formErrors.date_range}</div>}

//         <div className="flex justify-end mt-4">
//           <button
//             onClick={handleSubmit}
//             disabled={loading.submit}
//             className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition ${loading.submit ? "bg-blue-400 text-white cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
//           >
//             {loading.submit ? (
//               <>
//                 <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
//                 Submitting...
//               </>
//             ) : (
//               "Submit"
//             )}
//           </button>
//         </div>
//       </section>

//       {/* Totals & View Buttons */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <div className="flex flex-col md:flex-row items-center justify-between gap-6">
//           <div className="flex-1 space-y-4">
//             <div className="border border-dashed border-blue-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-blue-600 font-semibold text-lg">Total Bid Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_bid_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: true, win_table: false });
//                     setCurrentPage_state((p) => ({ ...p, user_bid_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className="border border-dashed border-purple-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-purple-600 font-semibold text-lg">Total Win Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_win_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: false, win_table: true });
//                     setCurrentPage_state((p) => ({ ...p, user_win_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className={`${totals.total_profit_amount ? "bg-green-500" : "bg-red-500"} text-white rounded-md px-4 py-3 flex items-center justify-between`}>
//               <h3 className="font-semibold text-lg">Total {totals.total_profit_amount ? "Profit" : "Loss"} Amount</h3>
//               <span className="font-bold">₹ {totals.total_profit_amount ? totals.total_profit_amount : totals.total_loss_amount}</span>
//             </div>
//           </div>

//           <div className="flex-shrink-0">
//             <img src={totals.total_profit_amount ? Smile_image : Sad_image} alt="emoji" className="w-28 h-28 md:w-36 md:h-36 object-contain" />
//           </div>
//         </div>
//       </section>

//       {/* Tables section */}
//       <section className="space-y-8">
//         {/* BID TABLE */}
//         {tableShow.bid_table && (
//           <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Bid History List</h3>

//               <div className="relative" ref={exportDropdownRef as any}>
//                 <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                   Export
//                 </button>
//                 {exportDropdownOpen && (
//                   <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                       <button key={opt} onClick={() => exportData(opt.toLowerCase(), "bid")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                         {opt}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Controls */}
//             <div className="flex justify-between items-center flex-wrap mb-4">
//               <div className="flex items-center text-sm text-gray-600">
//                 <label className="mr-2">Show</label>
//                 <select className="border rounded px-2 py-1" value={showEntries_state.length_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_bid: Number(e.target.value) }))}>
//                   {options.map((v, i) => (
//                     <option key={i} value={v.option}>
//                       {v.option}
//                     </option>
//                   ))}
//                 </select>
//                 <span className="ml-2">entries</span>
//               </div>

//               <div className="flex items-center text-sm">
//                 <label className="mr-2 text-gray-600">Search:</label>
//                 <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_bid: e.target.value }))} />
//               </div>
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="w-full table-auto border-collapse text-sm">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {["#", "User Name", "Game Type", "Session", "Open Paana", "Open Digit", "Close Paana", "Close Digit", "Bid Amount", "Bid Tx ID", "Tx Date"].map((label, i) => (
//                       <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`} onClick={label !== "#" ? () => orderDir_handler(i, "bid") : undefined}>
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {label !== "#" && (showEntries_state.order_bid === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredBidFull.length === 0 ? (
//                     <tr>
//                       <td colSpan={11} className="py-6 text-center text-gray-500">No data found</td>
//                     </tr>
//                   ) : (
//                     (pageRowsBid.length ? pageRowsBid : []).map((r, idx) => (
//                       <tr key={r._id + idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-2.5 py-3">{(currentPage_state.user_bid_history - 1) * showEntries_state.length_bid + idx + 1}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.user_name}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_digit}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_pana || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_digit || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.points}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.bid_tx_id}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.insert_date}</td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {computedBid > showEntries_state.length_bid && (
//               <div className="mt-4">
//                 <Pagination
//                   recordsFiltered={computedBid}
//                   limit={showEntries_state.length_bid}
//                   totalPages={Math.ceil(computedBid / showEntries_state.length_bid)}
//                   currentPage_state={currentPage_state.user_bid_history}
//                   property_name="user_bid_history"
//                   setCurrentPage_state={setCurrentPage_state}
//                 />
//               </div>
//             )}
//           </div>
//         )}

//         {/* WIN TABLE */}
//         {tableShow.win_table && (
//           <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Win History List</h3>

//               <div className="relative" ref={exportDropdownRef as any}>
//                 <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                   Export
//                 </button>
//                 {exportDropdownOpen && (
//                   <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-10">
//                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                       <button key={opt} onClick={() => exportData(opt.toLowerCase(), "win")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                         {opt}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Controls */}
//             <div className="flex justify-between items-center flex-wrap mb-4">
//               <div className="flex items-center text-sm text-gray-600">
//                 <label className="mr-2">Show</label>
//                 <select className="border rounded px-2 py-1" value={showEntries_state.length_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_win: Number(e.target.value) }))}>
//                   {options.map((v, i) => (
//                     <option key={i} value={v.option}>
//                       {v.option}
//                     </option>
//                   ))}
//                 </select>
//                 <span className="ml-2">entries</span>
//               </div>

//               <div className="flex items-center text-sm">
//                 <label className="mr-2 text-gray-600">Search:</label>
//                 <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_win: e.target.value }))} />
//               </div>
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="w-full table-auto border-collapse text-sm">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {["#", "User Name", "Game Type", "Session", "Open Paana", "Open Digit", "Close Paana", "Close Digit", "Bid Amount", "Tx Req Number", "Win Amount", "Bid Tx ID", "Tx Date"].map((label, i) => (
//                       <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`} onClick={label !== "#" ? () => orderDir_handler(i, "win") : undefined}>
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {label !== "#" && (showEntries_state.order_win === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredWinFull.length === 0 ? (
//                     <tr>
//                       <td colSpan={13} className="py-6 text-center text-gray-500">No data found</td>
//                     </tr>
//                   ) : (
//                     (pageRowsWin.length ? pageRowsWin : []).map((r, idx) => (
//                       <tr key={r._id + idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-2.5 py-3">{(currentPage_state.user_win_history - 1) * showEntries_state.length_win + idx + 1}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.user_name}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_digit}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_pana || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_digit || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.points}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{(r as WinRow).tx_request_number || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{(r as WinRow).winning_amount ?? (r as WinRow).winning_points ?? "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.bid_tx_id}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.insert_date}</td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {computedWin > showEntries_state.length_win && (
//               <div className="mt-4">
//                 <Pagination
//                   recordsFiltered={computedWin}
//                   limit={showEntries_state.length_win}
//                   totalPages={Math.ceil(computedWin / showEntries_state.length_win)}
//                   currentPage_state={currentPage_state.user_win_history}
//                   property_name="user_win_history"
//                   setCurrentPage_state={setCurrentPage_state}
//                 />
//               </div>
//             )}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// };

// export default Winning_history;

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import Pagination from "../../components/pagination";
// import { options, gameTypes } from "../../utils/otherFix_values";
// import { exportDataUtil } from "../../utils/exportButton";
// import Smile_image from "../../assets/smile.png";
// import Sad_image from "../../assets/sad.png";

// /**
//  * Winning_history (final)
//  * - Min Amount removed
//  * - "Points" used as "Bid Amount"
//  * - Win table "Amount" shown as "Win Amount"
//  * - On mount, filters are applied automatically (without clicking Submit)
//  */

// type BidRow = {
//   _id: string;
//   user_name: string;
//   mobile?: string;
//   pana: string;
//   session: string;
//   open_pana: string;
//   open_digit: string;
//   close_pana?: string;
//   close_digit?: string;
//   points: number; // used as Bid Amount
//   bid_tx_id: string;
//   insert_date: string; // "YYYY-MM-DD HH:mm"
//   date?: string; // YYYY-MM-DD
// };

// type WinRow = BidRow & {
//   tx_request_number?: string;
//   winning_points?: number;
//   winning_amount?: number; // used as Win Amount
// };

// const Winning_history: React.FC = () => {
//   // ---------- helper dates ----------
//   const getTodayStr = () => new Date().toISOString().split("T")[0];
//   const getYesterdayStr = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return d.toISOString().split("T")[0];
//   };

//   // ---------- static dummy games & data ----------
//   const staticGames = [
//     { _id: "1", game_name: "MADHUR DAY (01:20 PM - 02:20 PM)" },
//     { _id: "2", game_name: "TIME BAZAR (12:54 PM - 02:54 PM)" },
//     { _id: "3", game_name: "HYDERABAD MORNING (12:15 PM - 12:45 PM)" },
//   ];

//   // 10-day dummy data (2025-08-23 .. 2025-09-01)
//   const staticBidData: BidRow[] = [
//     // 2025-08-23 (profit day)
//     { _id: "b_20250823_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "123", open_digit: "4", close_pana: "000", close_digit: "0", points: 120, bid_tx_id: "TXB_230823_1", insert_date: "2025-08-23 10:00", date: "2025-08-23" },
//     { _id: "b_20250823_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "234", open_digit: "5", close_pana: "678", close_digit: "9", points: 200, bid_tx_id: "TXB_230823_2", insert_date: "2025-08-23 11:15", date: "2025-08-23" },
//     { _id: "b_20250823_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "111", open_digit: "1", close_pana: "222", close_digit: "2", points: 80, bid_tx_id: "TXB_230823_3", insert_date: "2025-08-23 12:20", date: "2025-08-23" },

//     // 2025-08-24 (loss day)
//     { _id: "b_20250824_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "345", open_digit: "6", close_pana: "789", close_digit: "3", points: 150, bid_tx_id: "TXB_240823_1", insert_date: "2025-08-24 09:30", date: "2025-08-24" },
//     { _id: "b_20250824_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "432", open_digit: "8", close_pana: "654", close_digit: "1", points: 180, bid_tx_id: "TXB_240823_2", insert_date: "2025-08-24 10:45", date: "2025-08-24" },
//     { _id: "b_20250824_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "555", open_digit: "5", close_pana: "666", close_digit: "6", points: 120, bid_tx_id: "TXB_240823_3", insert_date: "2025-08-24 13:00", date: "2025-08-24" },

//     // 2025-08-25 (profit day)
//     { _id: "b_20250825_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "159", open_digit: "9", close_pana: "951", close_digit: "1", points: 140, bid_tx_id: "TXB_250823_1", insert_date: "2025-08-25 09:15", date: "2025-08-25" },
//     { _id: "b_20250825_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "246", open_digit: "2", close_pana: "642", close_digit: "4", points: 160, bid_tx_id: "TXB_250823_2", insert_date: "2025-08-25 10:40", date: "2025-08-25" },
//     { _id: "b_20250825_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "202", open_digit: "2", close_pana: "220", close_digit: "2", points: 70, bid_tx_id: "TXB_250823_3", insert_date: "2025-08-25 11:55", date: "2025-08-25" },

//     // 2025-08-26 (loss day)
//     { _id: "b_20250826_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "212", open_digit: "2", close_pana: "221", close_digit: "1", points: 110, bid_tx_id: "TXB_260823_1", insert_date: "2025-08-26 08:05", date: "2025-08-26" },
//     { _id: "b_20250826_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "232", open_digit: "3", close_pana: "322", close_digit: "2", points: 130, bid_tx_id: "TXB_260823_2", insert_date: "2025-08-26 12:30", date: "2025-08-26" },
//     { _id: "b_20250826_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "252", open_digit: "5", close_pana: "525", close_digit: "2", points: 90, bid_tx_id: "TXB_260823_3", insert_date: "2025-08-26 14:00", date: "2025-08-26" },

//     // 2025-08-27 (profit day)
//     { _id: "b_20250827_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "262", open_digit: "6", close_pana: "626", close_digit: "2", points: 150, bid_tx_id: "TXB_270823_1", insert_date: "2025-08-27 09:20", date: "2025-08-27" },
//     { _id: "b_20250827_2", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "272", open_digit: "7", close_pana: "727", close_digit: "2", points: 190, bid_tx_id: "TXB_270823_2", insert_date: "2025-08-27 11:10", date: "2025-08-27" },
//     { _id: "b_20250827_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "282", open_digit: "8", close_pana: "828", close_digit: "2", points: 60, bid_tx_id: "TXB_270823_3", insert_date: "2025-08-27 15:45", date: "2025-08-27" },

//     // 2025-08-28 (loss day)
//     { _id: "b_20250828_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "303", open_digit: "3", close_pana: "330", close_digit: "0", points: 100, bid_tx_id: "TXB_280823_1", insert_date: "2025-08-28 08:55", date: "2025-08-28" },
//     { _id: "b_20250828_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "404", open_digit: "4", close_pana: "440", close_digit: "0", points: 160, bid_tx_id: "TXB_280823_2", insert_date: "2025-08-28 13:10", date: "2025-08-28" },
//     { _id: "b_20250828_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "121", open_digit: "1", close_pana: "212", close_digit: "2", points: 80, bid_tx_id: "TXB_280823_3", insert_date: "2025-08-28 16:00", date: "2025-08-28" },

//     // 2025-08-29 (profit day)
//     { _id: "b_20250829_1", user_name: "Rahul", pana: "Single Pana", session: "Close", open_pana: "808", open_digit: "8", close_pana: "880", close_digit: "0", points: 140, bid_tx_id: "TXB_290823_1", insert_date: "2025-08-29 10:05", date: "2025-08-29" },
//     { _id: "b_20250829_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "909", open_digit: "9", close_pana: "990", close_digit: "0", points: 180, bid_tx_id: "TXB_290823_2", insert_date: "2025-08-29 12:40", date: "2025-08-29" },
//     { _id: "b_20250829_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "131", open_digit: "1", close_pana: "311", close_digit: "3", points: 70, bid_tx_id: "TXB_290823_3", insert_date: "2025-08-29 17:25", date: "2025-08-29" },

//     // 2025-08-30 (loss day)
//     { _id: "b_20250830_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "141", open_digit: "4", close_pana: "414", close_digit: "1", points: 130, bid_tx_id: "TXB_300823_1", insert_date: "2025-08-30 09:00", date: "2025-08-30" },
//     { _id: "b_20250830_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "151", open_digit: "5", close_pana: "515", close_digit: "1", points: 170, bid_tx_id: "TXB_300823_2", insert_date: "2025-08-30 11:45", date: "2025-08-30" },
//     { _id: "b_20250830_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "161", open_digit: "6", close_pana: "616", close_digit: "1", points: 90, bid_tx_id: "TXB_300823_3", insert_date: "2025-08-30 14:10", date: "2025-08-30" },

//     // 2025-08-31 (profit day)
//     { _id: "b_20250831_1", user_name: "Rahul", pana: "Single Digit", session: "Close", open_pana: "171", open_digit: "7", close_pana: "717", close_digit: "1", points: 160, bid_tx_id: "TXB_310823_1", insert_date: "2025-08-31 10:10", date: "2025-08-31" },
//     { _id: "b_20250831_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "181", open_digit: "8", close_pana: "818", close_digit: "1", points: 210, bid_tx_id: "TXB_310823_2", insert_date: "2025-08-31 12:00", date: "2025-08-31" },
//     { _id: "b_20250831_3", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "191", open_digit: "9", close_pana: "919", close_digit: "1", points: 80, bid_tx_id: "TXB_310823_3", insert_date: "2025-08-31 15:30", date: "2025-08-31" },

//     // 2025-09-01 (loss day)
//     { _id: "b_20250901_1", user_name: "Suresh", pana: "Single Pana", session: "Close", open_pana: "202", open_digit: "2", close_pana: "220", close_digit: "2", points: 150, bid_tx_id: "TXB_010925_1", insert_date: "2025-09-01 09:40", date: "2025-09-01" },
//     { _id: "b_20250901_2", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "212", open_digit: "2", close_pana: "221", close_digit: "1", points: 190, bid_tx_id: "TXB_010925_2", insert_date: "2025-09-01 11:05", date: "2025-09-01" },
//     { _id: "b_20250901_3", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "222", open_digit: "2", close_pana: "333", close_digit: "3", points: 100, bid_tx_id: "TXB_010925_3", insert_date: "2025-09-01 13:20", date: "2025-09-01" },
//   ];

//   const staticWinData: WinRow[] = [
//     // 2025-08-23 -> Rahul wins big (profit day)
//     { _id: "w_20250823_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "123", open_digit: "4", close_pana: "000", close_digit: "0", points: 120, bid_tx_id: "TXW_230823_1", insert_date: "2025-08-23 12:30", date: "2025-08-23", tx_request_number: "REQ_230823_1", winning_points: 500, winning_amount: 600 },

//     // 2025-08-24 -> small single win (loss day overall)
//     { _id: "w_20250824_1", user_name: "Priya", pana: "Double Pana", session: "Close", open_pana: "432", open_digit: "8", close_pana: "654", close_digit: "1", points: 180, bid_tx_id: "TXW_240823_1", insert_date: "2025-08-24 14:30", date: "2025-08-24", tx_request_number: "REQ_240823_1", winning_points: 50, winning_amount: 100 },

//     // 2025-08-25 -> two winners (profit)
//     { _id: "w_20250825_1", user_name: "Amit", pana: "Double Pana", session: "Close", open_pana: "246", open_digit: "2", close_pana: "642", close_digit: "4", points: 160, bid_tx_id: "TXW_250823_1", insert_date: "2025-08-25 13:00", date: "2025-08-25", tx_request_number: "REQ_250823_1", winning_points: 200, winning_amount: 800 },
//     { _id: "w_20250825_2", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "159", open_digit: "9", close_pana: "951", close_digit: "1", points: 140, bid_tx_id: "TXW_250823_2", insert_date: "2025-08-25 13:10", date: "2025-08-25", tx_request_number: "REQ_250823_2", winning_points: 100, winning_amount: 200 },

//     // 2025-08-27 -> Rahul wins (profit)
//     { _id: "w_20250827_1", user_name: "Rahul", pana: "Single Digit", session: "Open", open_pana: "262", open_digit: "6", close_pana: "626", close_digit: "2", points: 150, bid_tx_id: "TXW_270823_1", insert_date: "2025-08-27 16:00", date: "2025-08-27", tx_request_number: "REQ_270823_1", winning_points: 300, winning_amount: 700 },

//     // 2025-08-28 -> small winner (loss overall)
//     { _id: "w_20250828_1", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "121", open_digit: "1", close_pana: "212", close_digit: "2", points: 80, bid_tx_id: "TXW_280823_1", insert_date: "2025-08-28 17:00", date: "2025-08-28", tx_request_number: "REQ_280823_1", winning_points: 30, winning_amount: 120 },

//     // 2025-08-29 -> Amit wins (profit)
//     { _id: "w_20250829_1", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "909", open_digit: "9", close_pana: "990", close_digit: "0", points: 180, bid_tx_id: "TXW_290823_1", insert_date: "2025-08-29 18:00", date: "2025-08-29", tx_request_number: "REQ_290823_1", winning_points: 350, winning_amount: 900 },

//     // 2025-08-30 -> small winners (loss)
//     { _id: "w_20250830_1", user_name: "Neha", pana: "Jodi Digit", session: "Open", open_pana: "191", open_digit: "9", close_pana: "919", close_digit: "1", points: 80, bid_tx_id: "TXW_300823_1", insert_date: "2025-08-30 12:15", date: "2025-08-30", tx_request_number: "REQ_300823_1", winning_points: 50, winning_amount: 200 },

//     // 2025-08-31 -> two winners (profit)
//     { _id: "w_20250831_1", user_name: "Rahul", pana: "Single Digit", session: "Close", open_pana: "171", open_digit: "7", close_pana: "717", close_digit: "1", points: 160, bid_tx_id: "TXW_310823_1", insert_date: "2025-08-31 13:30", date: "2025-08-31", tx_request_number: "REQ_310823_1", winning_points: 250, winning_amount: 700 },
//     { _id: "w_20250831_2", user_name: "Amit", pana: "Double Pana", session: "Open", open_pana: "181", open_digit: "8", close_pana: "818", close_digit: "1", points: 210, bid_tx_id: "TXW_310823_2", insert_date: "2025-08-31 13:40", date: "2025-08-31", tx_request_number: "REQ_310823_2", winning_points: 150, winning_amount: 400 },

//     // 2025-09-01 -> one small winner (loss overall)
//     { _id: "w_20250901_1", user_name: "Kavita", pana: "Single Digit", session: "Open", open_pana: "222", open_digit: "2", close_pana: "333", close_digit: "3", points: 100, bid_tx_id: "TXW_010925_1", insert_date: "2025-09-01 14:00", date: "2025-09-01", tx_request_number: "REQ_010925_1", winning_points: 60, winning_amount: 240 },
//   ];

//   // ---------- component state ----------
//   const [formInputs, setFormInputs] = useState({
//     start_date: getYesterdayStr(),
//     end_date: getTodayStr(),
//     selected_gameDB_id: "",
//     gameType: "all",
//   });

//   const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
//   const [loading, setLoading] = useState({
//     submit: false,
//     view_bid: false,
//     view_win: false,
//   });

//   const [filteredBidFull, setFilteredBidFull] = useState<BidRow[]>([]);
//   const [filteredWinFull, setFilteredWinFull] = useState<WinRow[]>([]);

//   // totals (derived)
//   const totals = useMemo(() => {
//     const total_bid_amount = filteredBidFull.reduce((s, r) => s + (r.points || 0), 0);
//     const total_win_amount = filteredWinFull.reduce((s, r) => s + (r.winning_amount || 0), 0);
//     const profit =  total_bid_amount - total_win_amount ;
//     return {
//       total_bid_amount,
//       total_win_amount,
//       total_profit_amount: profit > 0 ? profit : 0,
//       total_loss_amount: profit < 0 ? Math.abs(profit) : 0,
//     };
//   }, [filteredBidFull, filteredWinFull]);

//   const [tableShow, setTableShow] = useState({
//     bid_table: false,
//     win_table: false,
//   });

//   const [showEntries_state, setShowEntries_state] = useState({
//     length_bid: 10,
//     length_win: 10,
//     searchValue_bid: "",
//     searchValue_win: "",
//     fieldIndex_bid: -1,
//     fieldIndex_win: -1,
//     order_bid: -1,
//     order_win: -1,
//   });

//   const [currentPage_state, setCurrentPage_state] = useState<{ [k: string]: number }>({
//     user_bid_history: 1,
//     user_win_history: 1,
//   });

//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // ---------- apply top filters (client-side simulation) ----------
//   const handleSubmit = () => {
//     const { start_date, end_date } = formInputs;
//     const errors: { [k: string]: string } = {};
//     if (!start_date || !end_date) errors.date_range = "Date range is required";
//     if (start_date && end_date && new Date(start_date) > new Date(end_date)) errors.date_range = "Start date cannot be after end date";

//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
//     setFormErrors({});
//     setLoading((p) => ({ ...p, submit: true }));

//     setTimeout(() => {
//       const s = new Date(start_date + "T00:00:00").getTime();
//       const e = new Date(end_date + "T23:59:59").getTime();

//       const bidFiltered = staticBidData.filter((r) => {
//         const rd = new Date((r.date || r.insert_date.split(" ")[0]) + "T00:00:00").getTime();
//         if (rd < s || rd > e) return false;
//         return true;
//       });

//       const winFiltered = staticWinData.filter((r) => {
//         const rd = new Date((r.date || r.insert_date.split(" ")[0]) + "T00:00:00").getTime();
//         if (rd < s || rd > e) return false;
//         return true;
//       });

//       setFilteredBidFull(bidFiltered);
//       setFilteredWinFull(winFiltered);
//       setTableShow({ bid_table: false, win_table: false });
//       setCurrentPage_state({ user_bid_history: 1, user_win_history: 1 });
//       setLoading((p) => ({ ...p, submit: false }));
//     }, 350);
//   };

//   // run once on mount so data shows without clicking Submit
//   useEffect(() => {
//     handleSubmit();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ---------- Export ----------
//   const exportData = (type: string, which: "bid" | "win") => {
//     if (which === "bid") {
//       const headers = ["#", "User Name", "Pana", "Session", "Open Pana", "Open Digit", "Close Pana", "Close Digit", "Bid Amount", "Bid Tx ID", "Tx Date"];
//       const rows = filteredBidFull.map((r, i) => [
//         i + 1,
//         r.user_name,
//         r.pana,
//         r.session,
//         r.open_pana,
//         r.open_digit,
//         r.close_pana || "-",
//         r.close_digit || "-",
//         r.points,
//         r.bid_tx_id,
//         r.insert_date,
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_bid_report");
//     } else {
//       const headers = ["#", "User Name", "Pana", "Session", "Open Pana", "Open Digit", "Close Pana", "Close Digit", "Bid Amount", "Tx Req Number", "Win Amount", "Bid Tx ID", "Tx Date"];
//       const rows = filteredWinFull.map((r, i) => [
//         i + 1,
//         r.user_name,
//         r.pana,
//         r.session,
//         r.open_pana,
//         r.open_digit,
//         r.close_pana || "-",
//         r.close_digit || "-",
//         r.points,
//         (r as WinRow).tx_request_number || "-",
//         (r as WinRow).winning_amount ?? (r as WinRow).winning_points ?? "-",
//         r.bid_tx_id,
//         r.insert_date,
//       ]);
//       exportDataUtil(type as any, headers, rows, "winning_win_report");
//     }
//     setExportDropdownOpen(false);
//   };

//   // outside click to close export dropdown
//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     }
//     if (exportDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, [exportDropdownOpen]);

//   // ---------- Sorting / Searching / Pagination helpers ----------
//   const headerFieldsBid: Record<number, string | null> = {
//     0: null,
//     1: "user_name",
//     2: "pana",
//     3: "session",
//     4: "open_pana",
//     5: "open_digit",
//     6: "close_pana",
//     7: "close_digit",
//     8: "points",
//     9: "bid_tx_id",
//     10: "insert_date",
//   };

//   const headerFieldsWin: Record<number, string | null> = {
//     0: null,
//     1: "user_name",
//     2: "pana",
//     3: "session",
//     4: "open_pana",
//     5: "open_digit",
//     6: "close_pana",
//     7: "close_digit",
//     8: "points",
//     9: "tx_request_number",
//     10: "winning_amount",
//     11: "bid_tx_id",
//     12: "insert_date",
//   };

//   const computeWorkingData_bid = () => {
//     let working = [...filteredBidFull];

//     // Sorting
//     if (showEntries_state.fieldIndex_bid !== -1) {
//       const fld = headerFieldsBid[showEntries_state.fieldIndex_bid];
//       if (fld) {
//         const dir = showEntries_state.order_bid === 1 ? 1 : -1;
//         working.sort((a: any, b: any) => {
//           const A = a[fld];
//           const B = b[fld];
//           if (!isNaN(Number(A)) && !isNaN(Number(B))) return (Number(A) - Number(B)) * dir;
//           const astr = (A ?? "").toString().toLowerCase();
//           const bstr = (B ?? "").toString().toLowerCase();
//           return astr < bstr ? -1 * dir : astr > bstr ? 1 * dir : 0;
//         });
//       }
//     }

//     // Search
//     const s = (showEntries_state.searchValue_bid || "").trim().toLowerCase();
//     if (s) {
//       working = working.filter((r) =>
//         [
//           r.user_name,
//           r.bid_tx_id,
//           r.pana,
//           r.session,
//           r.open_pana,
//           r.open_digit,
//           r.close_pana,
//           r.close_digit,
//           String(r.points),
//           r.insert_date,
//         ]
//           .map(String)
//           .some((v) => v.toLowerCase().includes(s))
//       );
//     }

//     const computedRecords = working.length;
//     const limit = showEntries_state.length_bid || 10;
//     const page = Math.max(1, currentPage_state.user_bid_history || 1);
//     const startIndex = (page - 1) * limit;
//     const pageRows = working.slice(startIndex, startIndex + limit);
//     return { pageRows, computedRecords };
//   };

//   const computeWorkingData_win = () => {
//     let working = [...filteredWinFull];

//     // Sorting
//     if (showEntries_state.fieldIndex_win !== -1) {
//       const fld = headerFieldsWin[showEntries_state.fieldIndex_win];
//       if (fld) {
//         const dir = showEntries_state.order_win === 1 ? 1 : -1;
//         working.sort((a: any, b: any) => {
//           const A = a[fld];
//           const B = b[fld];
//           if (!isNaN(Number(A)) && !isNaN(Number(B))) return (Number(A) - Number(B)) * dir;
//           const astr = (A ?? "").toString().toLowerCase();
//           const bstr = (B ?? "").toString().toLowerCase();
//           return astr < bstr ? -1 * dir : astr > bstr ? 1 * dir : 0;
//         });
//       }
//     }

//     // Search
//     const s = (showEntries_state.searchValue_win || "").trim().toLowerCase();
//     if (s) {
//       working = working.filter((r) =>
//         [
//           r.user_name,
//           r.bid_tx_id,
//           r.pana,
//           r.session,
//           r.open_pana,
//           r.open_digit,
//           r.close_pana,
//           r.close_digit,
//           String(r.points),
//           String((r as WinRow).tx_request_number || ""),
//           String((r as WinRow).winning_amount || (r as WinRow).winning_points || ""),
//           r.insert_date,
//         ]
//           .map(String)
//           .some((v) => v.toLowerCase().includes(s))
//       );
//     }

//     const computedRecords = working.length;
//     const limit = showEntries_state.length_win || 10;
//     const page = Math.max(1, currentPage_state.user_win_history || 1);
//     const startIndex = (page - 1) * limit;
//     const pageRows = working.slice(startIndex, startIndex + limit);
//     return { pageRows, computedRecords };
//   };

//   const { pageRows: pageRowsBid, computedRecords: computedBid } = computeWorkingData_bid();
//   const { pageRows: pageRowsWin, computedRecords: computedWin } = computeWorkingData_win();

//   useEffect(() => {
//     setCurrentPage_state((prev) => ({ ...prev, user_bid_history: 1, user_win_history: 1 }));
//   }, [showEntries_state.length_bid, showEntries_state.length_win, showEntries_state.searchValue_bid, showEntries_state.searchValue_win]);

//   const orderDir_handler = (index: number, which: "bid" | "win") => {
//     if (which === "bid") {
//       setShowEntries_state((prev) => ({
//         ...prev,
//         order_bid: prev.order_bid === 1 ? -1 : 1,
//         fieldIndex_bid: index - 1,
//       }));
//     } else {
//       setShowEntries_state((prev) => ({
//         ...prev,
//         order_win: prev.order_win === 1 ? -1 : 1,
//         fieldIndex_win: index - 1,
//       }));
//     }
//   };

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm">
//         <h2 className="text-lg font-semibold text-gray-800 mb-3">Winning History</h2>

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
//           <div>
//             <label className="text-sm font-medium block mb-1">Start Date</label>
//             <input
//               type="date"
//               value={formInputs.start_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, start_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">End Date</label>
//             <input
//               type="date"
//               value={formInputs.end_date}
//               max={getTodayStr()}
//               onChange={(e) => setFormInputs((p) => ({ ...p, end_date: e.target.value }))}
//               className="border rounded w-full px-3 py-2 text-sm"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game</label>
//             <select className="border rounded w-full px-3 py-2 text-sm" value={formInputs.selected_gameDB_id} onChange={(e) => setFormInputs((p) => ({ ...p, selected_gameDB_id: e.target.value }))}>
//               <option value="">Select Game</option>
//               {staticGames.map((g) => (
//                 <option key={g._id} value={g._id}>
//                   {g.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label className="text-sm font-medium block mb-1">Game Type</label>
//             <select className="border rounded w-full px-3 py-2 text-sm" value={formInputs.gameType} onChange={(e) => setFormInputs((p) => ({ ...p, gameType: e.target.value }))}>
//               <option value="all">All Type</option>
//               {gameTypes?.map((gt: any, i: number) => (
//                 <option key={i} value={gt}>
//                   {gt}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {formErrors.date_range && <div className="text-red-500 text-sm mt-2">{formErrors.date_range}</div>}

//         <div className="flex justify-end mt-4">
//           <button
//             onClick={handleSubmit}
//             disabled={loading.submit}
//             className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition ${loading.submit ? "bg-blue-400 text-white cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
//           >
//             {loading.submit ? (
//               <>
//                 <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
//                 Submitting...
//               </>
//             ) : (
//               "Submit"
//             )}
//           </button>
//         </div>
//       </section>

//       {/* Totals & View Buttons */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <div className="flex flex-col md:flex-row items-center justify-between gap-6">
//           <div className="flex-1 space-y-4">
//             <div className="border border-dashed border-blue-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-blue-600 font-semibold text-lg">Total Bid Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_bid_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: true, win_table: false });
//                     setCurrentPage_state((p) => ({ ...p, user_bid_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className="border border-dashed border-purple-300 rounded-md px-4 py-3 flex items-center justify-between">
//               <h3 className="text-purple-600 font-semibold text-lg">Total Win Amount</h3>
//               <div className="flex items-center gap-3">
//                 <span className="font-bold">₹ {totals.total_win_amount}</span>
//                 <button
//                   onClick={() => {
//                     setTableShow({ bid_table: false, win_table: true });
//                     setCurrentPage_state((p) => ({ ...p, user_win_history: 1 }));
//                   }}
//                   className="flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-2 py-1 bg-blue-600 text-white hover:bg-blue-700"
//                 >
//                   View
//                 </button>
//               </div>
//             </div>

//             <div className={`${totals.total_profit_amount ? "bg-green-500" : "bg-red-500"} text-white rounded-md px-4 py-3 flex items-center justify-between`}>
//               <h3 className="font-semibold text-lg">Total {totals.total_profit_amount ? "Profit" : "Loss"} Amount</h3>
//               <span className="font-bold">₹ {totals.total_profit_amount ? totals.total_profit_amount : totals.total_loss_amount}</span>
//             </div>
//           </div>

//           <div className="flex-shrink-0">
//             <img src={totals.total_profit_amount ? Smile_image : Sad_image} alt="emoji" className="w-28 h-28 md:w-36 md:h-36 object-contain" />
//           </div>
//         </div>
//       </section>

//       {/* Tables section */}
//       <section className="space-y-8">
//         {/* BID TABLE */}
//         {tableShow.bid_table && (
//           <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Bid History List</h3>

//               <div className="relative" ref={exportDropdownRef as any}>
//                 <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                   Export
//                 </button>
//                 {exportDropdownOpen && (
//                   <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                       <button key={opt} onClick={() => exportData(opt.toLowerCase(), "bid")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                         {opt}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Controls */}
//             <div className="flex justify-between items-center flex-wrap mb-4">
//               <div className="flex items-center text-sm text-gray-600">
//                 <label className="mr-2">Show</label>
//                 <select className="border rounded px-2 py-1" value={showEntries_state.length_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_bid: Number(e.target.value) }))}>
//                   {options.map((v, i) => (
//                     <option key={i} value={v.option}>
//                       {v.option}
//                     </option>
//                   ))}
//                 </select>
//                 <span className="ml-2">entries</span>
//               </div>

//               <div className="flex items-center text-sm">
//                 <label className="mr-2 text-gray-600">Search:</label>
//                 <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_bid} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_bid: e.target.value }))} />
//               </div>
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="w-full table-auto border-collapse text-sm">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {["#", "User Name", "Game Type", "Session", "Open Paana", "Open Digit", "Close Paana", "Close Digit", "Bid Amount", "Bid Tx ID", "Tx Date"].map((label, i) => (
//                       <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`} onClick={label !== "#" ? () => orderDir_handler(i, "bid") : undefined}>
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {label !== "#" && (showEntries_state.order_bid === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredBidFull.length === 0 ? (
//                     <tr>
//                       <td colSpan={11} className="py-6 text-center text-gray-500">No data found</td>
//                     </tr>
//                   ) : (
//                     (pageRowsBid.length ? pageRowsBid : []).map((r, idx) => (
//                       <tr key={r._id + idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-2.5 py-3">{(currentPage_state.user_bid_history - 1) * showEntries_state.length_bid + idx + 1}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.user_name}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_digit}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_pana || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_digit || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.points}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.bid_tx_id}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.insert_date}</td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {computedBid > showEntries_state.length_bid && (
//               <div className="mt-4">
//                 <Pagination
//                   recordsFiltered={computedBid}
//                   limit={showEntries_state.length_bid}
//                   totalPages={Math.ceil(computedBid / showEntries_state.length_bid)}
//                   currentPage_state={currentPage_state.user_bid_history}
//                   property_name="user_bid_history"
//                   setCurrentPage_state={setCurrentPage_state}
//                 />
//               </div>
//             )}
//           </div>
//         )}

//         {/* WIN TABLE */}
//         {tableShow.win_table && (
//           <div className="bg-white rounded-xl p-4 shadow-sm max-w-full overflow-x-auto">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Win History List</h3>

//               <div className="relative" ref={exportDropdownRef as any}>
//                 <button onClick={() => setExportDropdownOpen((s) => !s)} className="border-2 border-gray-300 rounded px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200">
//                   Export
//                 </button>
//                 {exportDropdownOpen && (
//                   <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-10">
//                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                       <button key={opt} onClick={() => exportData(opt.toLowerCase(), "win")} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                         {opt}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Controls */}
//             <div className="flex justify-between items-center flex-wrap mb-4">
//               <div className="flex items-center text-sm text-gray-600">
//                 <label className="mr-2">Show</label>
//                 <select className="border rounded px-2 py-1" value={showEntries_state.length_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, length_win: Number(e.target.value) }))}>
//                   {options.map((v, i) => (
//                     <option key={i} value={v.option}>
//                       {v.option}
//                     </option>
//                   ))}
//                 </select>
//                 <span className="ml-2">entries</span>
//               </div>

//               <div className="flex items-center text-sm">
//                 <label className="mr-2 text-gray-600">Search:</label>
//                 <input type="text" placeholder="Search..." className="border rounded px-2 py-1" value={showEntries_state.searchValue_win} onChange={(e) => setShowEntries_state((p) => ({ ...p, searchValue_win: e.target.value }))} />
//               </div>
//             </div>

//             {/* Table */}
//             <div className="overflow-x-auto">
//               <table className="w-full table-auto border-collapse text-sm">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     {["#", "User Name", "Game Type", "Session", "Open Paana", "Open Digit", "Close Paana", "Close Digit", "Bid Amount", "Tx Req Number", "Win Amount", "Bid Tx ID", "Tx Date"].map((label, i) => (
//                       <th key={i} className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 ${label !== "#" ? "cursor-pointer min-w-[120px]" : ""}`} onClick={label !== "#" ? () => orderDir_handler(i, "win") : undefined}>
//                         <div className="flex items-center gap-1">
//                           {label}
//                           {label !== "#" && (showEntries_state.order_win === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredWinFull.length === 0 ? (
//                     <tr>
//                       <td colSpan={13} className="py-6 text-center text-gray-500">No data found</td>
//                     </tr>
//                   ) : (
//                     (pageRowsWin.length ? pageRowsWin : []).map((r, idx) => (
//                       <tr key={r._id + idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-200 px-2.5 py-3">{(currentPage_state.user_win_history - 1) * showEntries_state.length_win + idx + 1}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.user_name}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.session}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_pana}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.open_digit}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_pana || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.close_digit || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.points}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{(r as WinRow).tx_request_number || "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{(r as WinRow).winning_amount ?? (r as WinRow).winning_points ?? "-"}</td>
//                         <td className="border border-gray-200 px-2.5 py-3 select-text">{r.bid_tx_id}</td>
//                         <td className="border border-gray-200 px-2.5 py-3">{r.insert_date}</td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {computedWin > showEntries_state.length_win && (
//               <div className="mt-4">
//                 <Pagination
//                   recordsFiltered={computedWin}
//                   limit={showEntries_state.length_win}
//                   totalPages={Math.ceil(computedWin / showEntries_state.length_win)}
//                   currentPage_state={currentPage_state.user_win_history}
//                   property_name="user_win_history"
//                   setCurrentPage_state={setCurrentPage_state}
//                 />
//               </div>
//             )}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// };

// export default Winning_history;
