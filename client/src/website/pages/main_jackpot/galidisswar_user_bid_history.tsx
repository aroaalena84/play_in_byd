import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { useEffect, useRef, useState } from "react";
import Pagination from "../../components/pagination";
import {
  gameTypes_for_galidisswar,
  options,
} from "../../utils/otherFix_values";
import { ChevronDown, ChevronUp } from "lucide-react";
// import CustomLoader from "../../components/CustomLoader";

const Galidisswar_user_bid_history: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(true);
  const getTodayDate = () => new Date().toISOString().split("T")[0];

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: getTodayDate(),
    selected_gameDB_id: "all",
    selected_gameType: "all",
    data: [],
    recordsFiltered: 0,
    limit: 10,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    bid_history: 1,
  });

  const fetchData_obj = {
    // firstTime_fetch_data: async () => {
    //   try {
    //     const response = await axiosHandle.get('admin/get-galidisswar-game-list', 'galidisswar user bid history', '11-3');

    //     setCompleteData_state((prev: any) => ({
    //       ...prev,
    //       games_name: response?.gamesName || []
    //     }));
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   }
    // },

    firstTime_fetch_data: async () => {
      setCustomLoader_state(false);
      // const start = (currentPage_state - 1) * showEntries_state.length;
      const response = await axiosHandle.post(
        "admin/galidisswar-game-name-list-grid-data",
        {
          // ...showEntries_state,
          fieldIndex: 1,
          length: 10,
          order: 1,
          start: 1,
          accessing: "11-3",
        },
        "galidisswar game names"
      );

      if (response && response.success) {
        // Frontend sorting for galidisswar games
        const sortedData = [...response.data].sort((a, b) => {
          // Parse time strings to minutes for comparison
          const parseTime = (timeStr: string): number => {
            const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
            // console.log("match-", match)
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
          // Default: Sort by Open Time ascending, then by Game Name ascending
          const timeA = parseTime(a.open_time);
          const timeB = parseTime(b.open_time);
          // console.log("time-", timeA,timeB)

          if (timeA === timeB) {
            return a.game_name.localeCompare(b.game_name);
          }
          return timeA - timeB;
        });

        setCompleteData_state((prev: any) => ({
          ...prev,
          games_name: sortedData || [],
        }));
      }
      setCustomLoader_state(true);
    },

    get_bid_history_data: async (page: number) => {
      const start = (page - 1) * showEntries_state.length;
      const { selected_gameDB_id, selected_date, selected_gameType } =
        completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      if (!selected_gameType) {
        errors.selected_gameType = "game type is required";
      }
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }

      try {
        setCustomLoader_state(false);
        const response = await axiosHandle.post(
          "admin/get-galidisswar-bid-history-data",
          {
            ...showEntries_state,
            start,
            gameDB_id: selected_gameDB_id,
            predictionDate: selected_date,
            gameType: selected_gameType,
            accessing: "11-3",
          },
          "galidisswar user bid history"
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: response?.data || [],
          recordsFiltered: response?.recordsFiltered || 0,
          limit: response?.limit || showEntries_state.length,
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state(true);
      }
    },
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, []);

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1,
    }));
  };

  const hasMounted_showEntries = useRef(false);
  const hasMounted_pageChange = useRef(false);

  useEffect(() => {
    if (hasMounted_showEntries.current) {
      fetchData_obj.get_bid_history_data(currentPage_state.bid_history);
    } else {
      hasMounted_showEntries.current = true;
    }
  }, [showEntries_state]);

  useEffect(() => {
    if (hasMounted_pageChange.current) {
      fetchData_obj.get_bid_history_data(currentPage_state.bid_history);
    } else {
      hasMounted_pageChange.current = true;
    }
  }, [currentPage_state]);

  return (
    <main className="mx-auto space-y-6 p-4">
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Jackpot Bid History Report
        </h2>
        <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">
          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={completeData_state.selected_date}
              className="border rounded px-2 py-1 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_date: e.target.value,
                }))
              }
            />
            {formErrors.selected_date && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_date}
              </span>
            )}
          </div>

          {/* Game Name */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Game Name
            </label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameDB_id: e.target.value,
                }))
              }
            >
              <option value="all">All Games</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_gameDB_id}
              </span>
            )}
          </div>

          {/* Game Type */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Game Type
            </label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameType: e.target.value,
                }))
              }
            >
              {/* <option value="">Select Game Type</option> */}
              <option value="all">All Type</option>
              {gameTypes_for_galidisswar.map((v, i) => (
                <option key={i} value={v}>
                  {v}
                </option>
              ))}
            </select>
            {formErrors.selected_gameType && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_gameType}
              </span>
            )}
          </div>

          <button
            onClick={() =>
              fetchData_obj.get_bid_history_data(currentPage_state?.bid_history)
            }
            className="self-end border-2 border-blue-600 cursor-pointer bg-blue-600 text-white text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>
      </section>

      {/* Bid History Report Table */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-sm">
          Bid History List
        </h3>

        {/* Controls */}
        <div className="flex justify-between items-center mb-4 flex-wrap space-y-2">
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">
              Show
            </label>
            <select
              id="entries"
              className="border border-gray-300 rounded px-2 py-1"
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

          {/* Search box */}
          <div className="flex items-center text-sm">
            <label htmlFor="search" className="text-sm mr-2 text-gray-600">
              Search:
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search here..."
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

        {/* Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "#",
                  "User Name",
                  "Game Name",
                  "Game Type",
                  "Bid Tx ID",
                  "Digit",
                  "Points",
                  "Bid Date",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${
                      ![
                        "Game Name",
                        "Game Type",
                        "Digit",
                        "Points",
                        "Bid Date",
                      ].includes(label)
                        ? ""
                        : "cursor-pointer min-w-[120px]"
                    }`}
                    onClick={
                      [
                        "Game Name",
                        "Game Type",
                        "Digit",
                        "Points",
                        "Bid Date",
                      ].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {[ "Game Name",
                        "Game Type",
                        "Digit",
                        "Points",
                        "Bid Date",].includes(label) &&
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
              {customLoader_state ? (
                completeData_state.data.map((bid: any, index: number) => (
                  <tr key={bid._id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      {index + 1}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      {bid.user_name}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                      {bid.game_name}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                      {bid.game_type}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                      {bid.bid_tx_id}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      {bid.digit}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      {bid.points}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      {new Date(bid?.insert_date).toISOString().split("T")[0]}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} className="py-6 text-center">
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
        {completeData_state?.recordsFiltered > completeData_state?.limit && (
          <Pagination
            recordsFiltered={completeData_state?.recordsFiltered}
            limit={completeData_state?.limit}
            totalPages={(function () {
              let length = completeData_state?.limit;
              let totalRecords = completeData_state?.recordsFiltered;
              let totalPages = Math.ceil(totalRecords / length);
              return totalPages;
            })()}
            currentPage_state={currentPage_state.bid_history}
            property_name="bid_history"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </section>
    </main>
  );
};

export default Galidisswar_user_bid_history;
