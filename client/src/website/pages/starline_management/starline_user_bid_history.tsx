import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { useEffect, useRef, useState } from "react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import moment_timeZone from "moment-timezone";

const Starline_user_bid_history: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(true);

  // Get current date for default values
  const today = new Date().toISOString().split("T")[0];

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    start_date: today,
    end_date: today,
    selected_gameDB_id: "",
    selected_gameType: "all",
    selected_session: "", // Add session state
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
    starline_bid_history: 1,
  });

  // Function to parse time string to minutes for sorting
  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 0;

    const [time, period] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    // Handle 12-hour format conversion
    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  };

  // Function to sort data by open time
  const sortDataByOpenTime = (data: any[]): any[] => {
    return [...data].sort((a, b) => {
      const timeA = parseTimeToMinutes(a.open_time);
      const timeB = parseTimeToMinutes(b.open_time);
      return (timeA - timeB);
    });
  };

  const fetchData_obj = {
    firstTime_fetch_data: async () => {
      try {
        const response = await axiosHandle.post(
          'admin/starline-game-name-list-grid-data',
          {
            fieldIndex:1,
            length:10,
            order:1,
            start: 1,
            accessing: '10-3'
          },
          'starline game names'
        );

        if (response && response.success) {
          const sortedData = sortDataByOpenTime(response.data);

          setCompleteData_state((prev: any) => ({
            ...prev,
            games_name: sortedData || [],
          }));
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      }
    },



    get_winning_prediction_list_data: async (page: number) => {
      const start = (page - 1) * showEntries_state.length;
      const {
        selected_gameDB_id,
        start_date,
        end_date,
        selected_gameType,
        selected_session
      } = completeData_state;

      console.log('Form Data:', {
        selected_gameDB_id,
        start_date,
        end_date,
        selected_gameType,
        selected_session
      });

      const errors: { [key: string]: string } = {};
      if (!start_date) errors.start_date = "Start date is required";
      if (!end_date) errors.end_date = "End date is required";
      // if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      if (!selected_gameType) {
        errors.selected_gameType = "Game type is required";
      }

      if (Object.keys(errors).length > 0) {
        console.log('Form Errors:', errors);
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }

      try {
        setCustomLoader_state(false);
        const response = await axiosHandle.post(
          "admin/get-starline-bid-history-data",
          {
            ...showEntries_state,
            start,
            gameDB_id: selected_gameDB_id,
            startDate: start_date,
            endDate: end_date,
            gameType: selected_gameType,
            session: selected_session, // Add session to API payload
            accessing: "10-3",
          },
          "starline user bid history"
        );

        console.log('API Response:', response);

        setCompleteData_state((prev: any) => ({
          ...prev,
          data: response?.data || [],
          recordsFiltered: response?.recordsFiltered || 0,
          limit: response?.limit || showEntries_state.length,
        }));
      } catch (err) {
        console.error("Failed to fetch bid history", err);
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
      // fieldIndex: index - 1,
      fieldIndex: index,
    }));
  };

  const hasMounted_showEntries = useRef(false);
  const hasMounted_pageChange = useRef(false);

  useEffect(() => {
    if (hasMounted_showEntries.current) {
      // alert("show entries change");
      fetchData_obj.get_winning_prediction_list_data(currentPage_state.starline_bid_history);
    } else {
      hasMounted_showEntries.current = true;
    }
  }, [showEntries_state]);

  useEffect(() => {
    if (hasMounted_pageChange.current) {
      // alert("page change");
      fetchData_obj.get_winning_prediction_list_data(
        currentPage_state.starline_bid_history
      );
    } else {
      hasMounted_pageChange.current = true;
    }
  }, [currentPage_state]);

  return (
    <main className="mx-auto space-y-6 p-4">
      <section className="bg-white rounded-lg p-4 shadow border border-gray-200">
        <h2 className="text-md font-semibold text-gray-800 mb-4">
          StarLine Bid History
        </h2>

        {/* Filters row */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
          {/* Start Date */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={completeData_state.start_date}
              className={`border ${formErrors.start_date ? 'border-red-500' : 'border-gray-300'} rounded px-2 py-1 w-full text-sm`}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  start_date: e.target.value,
                }))
              }
            />
            {formErrors.start_date && (
              <p className="text-red-500 text-xs mt-1">{formErrors.start_date}</p>
            )}
          </div>

          {/* End Date */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              End Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={completeData_state.end_date}
              className={`border ${formErrors.end_date ? 'border-red-500' : 'border-gray-300'} rounded px-2 py-1 w-full text-sm`}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  end_date: e.target.value,
                }))
              }
            />
            {formErrors.end_date && (
              <p className="text-red-500 text-xs mt-1">{formErrors.end_date}</p>
            )}
          </div>

          {/* Game Selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Game <span className="text-red-500">*</span>
            </label>
            <select
              className={`border ${formErrors.selected_gameDB_id ? 'border-red-500' : 'border-gray-300'} rounded px-2 py-1 w-full text-sm`}
              value={completeData_state.selected_gameDB_id}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameDB_id: e.target.value,
                }))
              }
            >
              <option value="">All Games</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name} ({game.open_time})
                </option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && (
              <p className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</p>
            )}
          </div>

          {/* Game Type */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Game Type <span className="text-red-500">*</span>
            </label>
            <select
              className={`border ${formErrors.selected_gameType ? 'border-red-500' : 'border-gray-300'} rounded px-2 py-1 w-full text-sm`}
              value={completeData_state.selected_gameType}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameType: e.target.value,
                }))
              }
            >
              <option value="all">All</option>
              <option value="Single Digit">Single Digit</option>
              <option value="Single Digit Bulk">Single Digit Bulk</option>
              <option value="Single Pana">Single Pana</option>
              <option value="Single Pana Bulk">Single Pana Bulk</option>
              <option value="Double Pana">Double Pana</option>
              <option value="Double Pana Bulk">Double Pana Bulk </option>
              <option value="Triple Pana">Triple Pana</option>
              <option value="Odd Even">Odd Even</option>
              <option value="Sp Dp Tp">Sp Dp Tp</option>
            </select>
            {formErrors.selected_gameType && (
              <p className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</p>
            )}
          </div>

          {/* Session - Updated */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Session
            </label>
            <select
              className="border border-gray-300 rounded px-2 py-1 w-full text-sm"
              value={completeData_state.selected_session}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_session: e.target.value,
                }))
              }
            >
              <option value="">All Sessions</option>
              <option value="Open">Open</option>
              <option value="Close">Close</option>
            </select>
          </div>

          <button
            onClick={() => {
              // setCurrentPage_state({ starline_bid_history: 1 });
              // alert("submit");
              fetchData_obj.get_winning_prediction_list_data(1);
            }}
            className="self-end border-2 border-blue-600 cursor-pointer bg-blue-600 text-white text-sm font-semibold mt-4 rounded px-4 py-1.5 hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>

        {/* Rest of the component remains the same */}
        {/* Table Controls */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center text-sm">
            <label className="mr-2">Show</label>
            <select
              className="border border-gray-300 rounded px-2 py-1"
              value={showEntries_state.length}
              onChange={(e) => {
                setShowEntries_state((prev) => ({
                  ...prev,
                  length: Number(e.target.value),
                }));
                setCurrentPage_state({ starline_bid_history: 1 });
              }}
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
            <label className="mr-2">Search:</label>
            <input
              type="text"
              className="border border-gray-300 rounded px-2 py-1"
              placeholder="Search..."
              value={showEntries_state.searchValue}
              onChange={(e) => {
                setShowEntries_state((prev) => ({
                  ...prev,
                  searchValue: e.target.value,
                }));
                setCurrentPage_state({ starline_bid_history: 1 });
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-gray-200 rounded">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.N.",
                  "Mobile",
                  "User Name",
                  "Market",
                  "Game",
                  "Game Type",
                  // "Session",
                  "Bid Id",
                  "Digit",
                  "Bid Amount",
                  "Win Amount",
                  // "Date",
                  "Status",
                  "Created At",
                ].map((label, i) => (
                  <th
                    key={i}
                    className="border border-gray-300 px-2 py-2 text-left font-medium text-gray-700 cursor-pointer"
                    onClick={() => {
                      if (i == 8 || i == 9 || i == 11) {  //allow filter only for date and bid amount and winning amount
                        orderDir_handler(i)
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      {/* {label} */}
                      <span>{label}</span>


                      {/* Sort indicator for sortable columns */}
                      {[8, 9, 11].includes(i) && (
                        <div className="relative">
                          <svg
                            className="w-4 h-4 text-blue-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                          </svg>
                          {/* <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            Click to sort
                          </div> */}
                        </div>
                      )}


                      {/* Search indicator icon for searchable columns */}
                      {[2, 5, 6, 7, 8].includes(i) && (
                        <svg
                          className="w-4 h-4 text-blue-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        // title="Searchable column"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state ? (
                completeData_state.data.length > 0 ? (
                  completeData_state.data.map((bid: any, index: any) => (
                    <tr key={bid._id} className={`hover:bg-gray-50  ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                      <td className="border border-gray-200 px-2 py-2">
                        {(index + 1) + (currentPage_state?.starline_bid_history - 1) * 10 || "N/A"}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.mobile_number || "N/A"}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.user_name}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.market || "Starline"}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.game_name}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.game_type}
                      </td>
                      {/* <td className="border border-gray-200 px-2 py-2">
                        {bid.session || "N/A"}
                      </td> */}
                      <td className="border border-gray-200 px-2 py-2">
                        {bid?.bid_tx_id || "N/A"}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.digit}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.points}
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {bid.winning_points}
                      </td>
                      {/* <td className="border border-gray-200 px-2 py-2">
                        {bid.date}
                      </td> */}
                      <td className={`border border-gray-200 px-2 py-2 ${bid.status === 'win' ? 'bg-green-100 text-green-800' :
                        bid.status === 'lose' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                        <span className={`px-2 py-1 rounded text-xs font-medium`}>
                          {bid.status || 'Pending'}
                        </span>
                      </td>
                      <td className="border border-gray-200 px-2 py-2">
                        {moment_timeZone(bid.insert_date).tz("Asia/Kolkata").format("DD-MM-YYYY")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={11}
                      className="text-center py-6 text-gray-500"
                    >
                      No data available in table
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={11} className="py-6 text-center">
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
        <div className="mt-4">
          {completeData_state?.recordsFiltered > completeData_state?.limit && (
            <Pagination
              recordsFiltered={completeData_state?.recordsFiltered}
              limit={completeData_state?.limit}
              totalPages={Math.ceil(completeData_state?.recordsFiltered / completeData_state?.limit)}
              currentPage_state={currentPage_state.starline_bid_history}
              property_name="starline_bid_history"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
        </div>
      </section>
    </main>
  );
};

export default Starline_user_bid_history;