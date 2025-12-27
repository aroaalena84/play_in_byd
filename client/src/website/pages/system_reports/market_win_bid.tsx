import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Smile_image from "../../assets/smile.png";
import Sad_image from "../../assets/sad.png";
// import CustomLoader from "../../components/CustomLoader";
import { ChevronDown, ChevronUp } from "lucide-react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { exportDataUtil } from "../../utils/exportButton";
import AxiosHandle from "../../utils/axiosHandle";

type WinRow = {
  _id: string;
  user_name: string;
  game_name: string;
  pana: string;
  session: string;
  open_pana?: string | number;
  open_digit?: string | number;
  close_pana?: string | number;
  close_digit?: string | number;
  points?: number;
  tx_request_number?: string | number;
  winning_points?: number;
  bid_tx_id?: string;
  insert_date: string; // either ISO YYYY-MM-DD or DD-MM-YYYY
};

const Market_win_bid: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    submit: false,
    table: false,
    view_bid: false,
    view_win: false,
  });

  const getTodayStr = (day?: 1) => {
    const date = new Date();
    if (day === 1) date.setDate(date.getDate() - 1);
    return date.toISOString().split("T")[0];
  };

  const [formInputs, setFormInputs] = useState({
    selected_start_date: getTodayStr(),
    selected_end_date: getTodayStr(),
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    data_bid: [],
    data_win: [],
    full_filtered_win: [] as WinRow[],
    recordsFiltered_bid: 0,
    recordsFiltered_win: 0,
    limit_bid: 10,
    limit_win: 10,
    bid_amount: {
      total_bid_amount: 0,
      total_win_amount: 0,
      total_profit_amount: 0,
      total_loss_amount: 0,
    },
    table_show: {
      bid_table: false,
      win_table: true,
    },
  });

  const [showEntries_state, setShowEntries_state] = useState({
    start_bid: 0,
    start_win: 0,
    length_bid: 10,
    length_win: 10,
    searchValue_bid: "",
    searchValue_win: "",
    fieldIndex_bid: 0,
    fieldIndex_win: 0,
    fieldIndex: 0,
    order: -1,
    order_bid: -1,
    order_win: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    user_bid_history: 1,
    user_win_history: 1,
  });

  // get report data

  const getBidWinningReportDetails = async () => {
    try {
      setCustomLoader_state((prev) => ({
        ...prev,
        table: true,
        view_bid: false,
        view_win: true,
      }));

      const payload = { ...formInputs, ...showEntries_state, accessing: "3-1" };

      const resp = await axiosHandle.post(
        "admin/get-winning-report-details",
        payload,
        "getBidWinningReportDetails"
      );
      //   console.log("RESP-", resp);

      setCompleteData_state((prev: any) => ({
        ...prev,
        full_filtered_win: [],
        data_win: resp.data,
        // data_win: pageRows,
        bid_amount: {
          total_bid_amount: resp?.total_bid_amount || 0,
          total_win_amount: resp?.total_win_amount || 0,
          total_profit_amount: resp.total_bid_amount > resp.total_win_amount ? resp.total_bid_amount - resp.total_win_amount : "",
          total_loss_amount: resp.total_bid_amount < resp.total_win_amount ? resp.total_win_amount - resp.total_bid_amount : "",
        },
        recordsFiltered_win: 10,
        limit_win: 10,
        table_show: { bid_table: false, win_table: true },
      }));
    } catch (err) {
      console.error("Client-side getBidWinningReportDetails error:", err);
    } finally {
      setCustomLoader_state((prev) => ({ ...prev, submit: false }));
      setCustomLoader_state((prev) => ({
        ...prev,
        table: false,
        view_bid: false,
        view_win: false,
      }));
    }
  };

  // Sorting handler
  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));

    // if (completeData_state.table_show.bid_table) {
    //   setShowEntries_state((prev) => ({
    //     ...prev,
    //     order_bid: prev.order_bid === 1 ? -1 : 1,
    //     fieldIndex_bid: index,
    //   }));
    // } else if (completeData_state.table_show.win_table) {
    //   setShowEntries_state((prev) => ({
    //     ...prev,
    //     order_win: prev.order_win === 1 ? -1 : 1,
    //     fieldIndex_win: index,
    //   }));
    // }
  };

  // mount
  useEffect(() => {
    // firstTime_fetch_data();
    getBidWinningReportDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // firstTime_fetch_data();
    getBidWinningReportDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEntries_state.fieldIndex, showEntries_state.order]);

  // Re-run table on showEntries changes (search, length, sort)
  const hasMounted_showEntries = useRef(false);
  useEffect(() => {
    if (hasMounted_showEntries.current) {
      if (completeData_state.table_show.win_table) {
        // getBidWinningReportDetails(currentPage_state.user_win_history);
      } else if (completeData_state.table_show.bid_table) {
        // placeholder
      }
    } else hasMounted_showEntries.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEntries_state]);

  // Re-run table on page change
  const hasMounted_pageChange = useRef(false);
  useEffect(() => {
    if (hasMounted_pageChange.current) {
      if (completeData_state.table_show.win_table) {
        // getBidWinningReportDetails(currentPage_state.user_win_history);
      } else if (completeData_state.table_show.bid_table) {
        // placeholder
      }
    } else hasMounted_pageChange.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage_state]);

  // export
  const exportData = (type: string) => {
    const headers = [
      "S.no",
      "User Name",
      "Game Name",
      "Game Type",
      "Session",
      "Open Paana",
      "Open Digit",
      "Close Paana",
      "Close Digit",
      "Points", // 9 idx
      "Tx Req Number",
      "Amount (Winning)",
      "Profit/Lose",
      "Bid Tx ID",
      "Tx Date", // 14 idx
    ];

    const rows = (completeData_state.full_filtered_win || []).map(
      (u: any, i: number) => {
        const profit = Number(u.points || 0) - Number(u.winning_points || 0);
        return [
          i + 1,
          u.user_name,
          u.game_name,
          u.pana,
          u.session,
          u.open_pana ?? "-",
          u.open_digit ?? "-",
          u.close_pana ?? "-",
          u.close_digit ?? "-",
          u.points ?? 0,
          u.tx_request_number ?? "-",
          u.winning_points ?? 0,
          profit,
          u.bid_tx_id ?? "-",
          u.insert_date ?? "-",
        ];
      }
    );

    exportDataUtil(type as any, headers, rows, "winning_report");
  };

  // export dropdown handling
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setExportDropdownOpen(false);
      }
    };
    if (exportDropdownOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [exportDropdownOpen]);

  return (
    <main className="mx-auto space-y-6 ">
      <h2 className="text-lg font-bold text-gray-800">
        MARKET BIDDING TRANSACTION
      </h2>

      <section className="bg-white rounded-xl p-4 shadow-sm space-y-6">
        <div className="flex flex-wrap gap-4 items-end mb-2">
          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={formInputs.selected_start_date}
              className="border rounded px-3 py-2 text-sm"
              max={getTodayStr(1)}
              onChange={(e) =>
                setFormInputs((prev: any) => ({
                  ...prev,
                  selected_start_date: e.target.value,
                }))
              }
            />
          </div>

          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={formInputs.selected_end_date}
              className="border rounded px-3 py-2 text-sm"
              max={getTodayStr()}
              onChange={(e) =>
                setFormInputs((prev: any) => ({
                  ...prev,
                  selected_end_date: e.target.value,
                }))
              }
            />
          </div>

          <div className="flex flex-col w-full sm:w-auto mt-4">
            <button
              onClick={() => {
                console.log("submit bool-", customLoader_state.submit);
                setCustomLoader_state((prev) => ({ ...prev, submit: true }));
                // firstTime_fetch_data();
                getBidWinningReportDetails();
              }}
              disabled={customLoader_state.submit}
              className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition ${customLoader_state.submit
                  ? "bg-blue-400 cursor-not-allowed text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                }`}
            >
              {customLoader_state.submit ? (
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
        </div>
      </section>

      <section className="bg-white rounded-xl p-4 shadow-sm  max-w-full overflow-x-auto flex flex-col md:flex-row items-center md:items-stretch justify-between gap-6">
        <div className="flex-1 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-dashed border-blue-300 rounded-md px-4 py-3 flex items-center justify-between">
              <h3 className="text-blue-600 font-semibold text-lg">
                Total Bid Amount
              </h3>
              <span className="font-bold">
                ₹ {completeData_state?.bid_amount?.total_bid_amount}
              </span>
            </div>
            <div className="border border-dashed border-purple-300 rounded-md px-4 py-3 flex items-center justify-between">
              <h3 className="text-purple-600 font-semibold text-lg">
                Total Win Amount
              </h3>
              <span className="font-bold">
                ₹ {completeData_state?.bid_amount?.total_win_amount}
              </span>
            </div>
          </div>

          <div
            className={`${completeData_state?.bid_amount?.total_profit_amount
                ? "bg-green-500"
                : "bg-red-500"
              } text-white rounded-md px-4 py-3 flex items-center justify-between`}
          >
            <h3 className="font-semibold text-lg">
              Total{" "}
              {completeData_state?.bid_amount?.total_profit_amount
                ? "Profit"
                : "Lose"}{" "}
              Amount
            </h3>
            <span className="font-bold">
              ₹{" "}
              {completeData_state?.bid_amount?.total_profit_amount
                ? completeData_state?.bid_amount?.total_profit_amount
                : completeData_state?.bid_amount?.total_loss_amount}
            </span>
          </div>
        </div>

        <div>
          <img
            src={`${completeData_state?.bid_amount?.total_profit_amount
                ? Smile_image
                : Sad_image
              }`}
            alt="emoji"
            className="w-28 object-contain"
          />
        </div>
      </section>

      <section className="space-y-10">
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
          <div className="flex justify-between">
            <h2 className="font-semibold text-lg text-gray-800">
              Win History List
            </h2>

            <div className="flex justify-end items-center">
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
          </div>

          <div className="flex justify-between items-center flex-wrap">
            <div className="flex items-center text-sm text-gray-600">
              <label htmlFor="entries_win" className="mr-2">
                Show
              </label>
              <select
                id="entries_win"
                className="border border-gray-300 rounded px-2 py-1"
                value={showEntries_state.length_win}
                onChange={(e) =>
                  setShowEntries_state((prev) => ({
                    ...prev,
                    length_win: Number(e.target.value),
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

            <div className="flex items-center text-sm">
              <label
                htmlFor="search_win"
                className="text-sm mr-2 text-gray-600"
              >
                Search:
              </label>
              <input
                id="search_win"
                type="text"
                placeholder="Search here..."
                className="border border-gray-300 rounded px-2 py-1"
                onChange={(e) =>
                  setShowEntries_state((prev) => ({
                    ...prev,
                    searchValue_win: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  {[
                    "S no.",
                    "User Name",
                    "Game Name",
                    "Game Type",
                    "Session",
                    "Open Paana",
                    "Open Digit",
                    "Close Paana",
                    "Close Digit",
                    "Points",
                    "Tx Req Number",
                    "Amount (Winning)",
                    "Profit/Lose",
                    "Bid Tx ID",
                    "Tx Date",
                  ].map((label, i) => (
                    <th
                      key={i}
                      className={`border text-nowrap border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${!["Points", "Tx Date"].includes(label)
                          ? ""
                          : "cursor-pointer min-w-[120px]"
                        }`}
                      onClick={
                        ["Points", "Tx Date"].includes(label)
                          ? () => orderDir_handler(i - 1)
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {["Points", "Tx Date"].includes(label) &&
                          (showEntries_state?.order === 1 ? (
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
                {customLoader_state.table ? (
                  <tr>
                    <td colSpan={15} className="py-6 text-center">
                      {/* <CustomLoader height="500px" /> */}
                      <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                      </div>
                    </td>
                  </tr>
                ) : (completeData_state.data_win || []).length > 0 ? (
                  (completeData_state.data_win || []).map(
                    (bid: any, idx: number) => {
                      const profit =
                        Number(bid.points || 0) -
                        Number(bid.winning_points || 0);
                      const rowIndex =
                        idx +
                        1 +
                        (currentPage_state.user_win_history - 1) *
                        showEntries_state.length_win;
                      return (
                        <tr key={bid._id + idx} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-2.5 py-3 text-sm">
                            {rowIndex}
                          </td>
                          <td className="border border-gray-200 px-2.5 py-3 text-sm">
                            {bid.user_name}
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
                            {bid.tx_request_number}
                          </td>
                          <td className="border border-gray-200 px-2.5 py-3 text-sm">
                            {bid.winning_points}
                          </td>

                          {/* Profit/Lose column */}
                          <td className="border border-gray-200 px-2.5 py-3 text-sm">
                            {profit > 0 ? (
                              <span className="text-green-700 font-semibold">
                                +₹{profit}
                              </span>
                            ) : profit < 0 ? (
                              <span className="text-red-700 font-semibold">
                                -₹{Math.abs(profit)}
                              </span>
                            ) : (
                              <span>₹0</span>
                            )}
                          </td>

                          <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                            {bid.bid_tx_id}
                          </td>
                          <td className="border border-gray-200 px-2.5 py-3 text-sm">
                            {bid.insert_date}
                          </td>
                        </tr>
                      );
                    }
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={15}
                      className="py-6 text-center text-gray-500 font-medium"
                    >
                      No Data Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {completeData_state?.recordsFiltered_win >
            completeData_state?.limit_win && (
              <Pagination
                recordsFiltered={completeData_state?.recordsFiltered_win}
                limit={completeData_state?.limit_win}
                totalPages={Math.ceil(
                  completeData_state?.recordsFiltered_win /
                  completeData_state?.limit_win
                )}
                currentPage_state={currentPage_state.user_win_history}
                property_name="user_win_history"
                setCurrentPage_state={setCurrentPage_state}
              />
            )}
        </div>
      </section>
    </main>
  );
};

export default Market_win_bid;
