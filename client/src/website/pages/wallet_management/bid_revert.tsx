import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Pagination from "../../components/pagination";
import { ChevronDown, ChevronUp } from "lucide-react";
import { options } from "../../utils/otherFix_values";
// import CustomLoader from "../../components/CustomLoader";
import Success_top_right_message from "../../utils/success_top_right_message";
import Fail_top_right_message from "../../utils/fail_top_right_message";

type ShowEntriesState = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
};

type CompleteDataState = {
  data: any[];
  recordsFiltered: number;
  limit: number;
  gamesName: any[];
};

const BidRevert = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [selectedGame, setSelectedGame] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [bidData, setBidData] = useState<any[]>([]);
  const [error, setError] = useState<{ game?: string; date?: string }>({});

  const [completeData, setCompleteData] = useState<CompleteDataState>({
    data: [],
    recordsFiltered: 0,
    limit: 10,
    gamesName: []
  });

  const [showEntries, setShowEntries] = useState<ShowEntriesState>({
    start: 0,
    length: 10,
    searchValue: '',
    fieldIndex: 0,
    order: -1
  });

  const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
    bid_management: 1,
  });

  const [customLoader_state, setCustomLoader_state] = useState(false)
  const [customLoader_for_process_state, setCustomLoader_for_process_state] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        setCustomLoader_state(false)
        const response = await axiosHandle.get('admin/get-game-list', 'Bid Revert', '6');
        setCompleteData(prev => ({
          ...prev,
          gamesName: response?.gamesName || []
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state(true)
      }
    })();
  }, []);

  const fetchBidHistory = async (page: number) => {
    let errorMessage = {}
    if (!selectedGame) {
      errorMessage = { ...errorMessage, game: 'Please select a game' };
    }

    if (!selectedDate) {
      errorMessage = { ...errorMessage, date: 'Please select a date' };
    }
    if (Object.keys(errorMessage).length > 0) {
      setError(errorMessage);
      return;
    } else {
      setError({});
    }
    setCustomLoader_state(false)
    try {
      const start = (page - 1) * showEntries.length;

      const response = await axiosHandle.post(
        'admin/get-bid-revert-data',
        {
          ...showEntries,
          start,
          gameDB_id: selectedGame,
          date: selectedDate,
          accessing: '6'
        },
        'Bid Revert'
      );

      setBidData(response?.data || []);
      setCompleteData(prev => ({
        ...prev,
        recordsFiltered: response?.recordsFiltered || 0
      }));
      setCustomLoader_for_process_state(false)
    } catch (err) {
      console.error("Failed to fetch bid data", err);
    } finally {
      setCustomLoader_state(true)
    }
  };

  const refundAmount = async () => {
    if (!selectedGame || !selectedDate) return;
    try {
      setCustomLoader_for_process_state(true)
      const response = await axiosHandle.post(
        'admin/refund-amount',
        {
          gameDB_id: selectedGame,
          bid_revert_date: selectedDate,
          accessing: '6'
        },
        'Bid Revert'
      );
      if (response.success) {
        Success_top_right_message('Bid Reverted Successfully')
        fetchBidHistory(currentPage.bid_management);
        setCustomLoader_for_process_state(false)
      } else {
        Fail_top_right_message(response?.already_msg || 'Refund is in progress. Please try again in a few seconds.');
      }
    } catch (err) {
      console.error("Failed to fetch bid data", err);
    }
  };

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false; // skip first render
      return;
    }
    fetchBidHistory(currentPage.bid_management);
  }, [currentPage.bid_management, showEntries]);


  useEffect(() => {
    setCurrentPage(prev => ({ ...prev, bid_management: 1 }));
  }, [selectedGame, selectedDate]);

  const handleSubmit = () => {
    fetchBidHistory(currentPage.bid_management);
  };

  const orderDirHandler = (index: number) => {
    setShowEntries(prev => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1
    }));
  };

  const totalPages = Math.ceil(completeData.recordsFiltered / showEntries.length);

  return (
    <main className="mx-auto space-y-6 p-4">
      {/* Filter section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
        <div className="flex flex-wrap md:flex-nowrap items-center space-y-5 md:space-y-0 md:space-x-10">
          <div className="flex w-full flex-col">
            <h3 className="text-sm font-medium text-gray-700 mb-1">Date</h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
          </div>

          <div className="flex w-full flex-col">
            <h3 className="text-sm font-medium text-gray-700 mb-1">Game Name</h3>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>Select Game</option>
              {completeData.gamesName.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
            {error.game && <p className="text-red-500 text-sm">{error?.game}</p>}
          </div>

          <button
            onClick={handleSubmit}
            className="border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>
      </section>

      {/* Table Section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-sm">Bid History List</h3>

        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          {/* Entries dropdown */}
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">Show</label>
            <select
              id="entries"
              className="border border-gray-300 rounded px-2 py-1"
              onChange={(e) =>
                setShowEntries(prev => ({
                  ...prev,
                  length: Number(e.target.value)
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

          <div className="flex flex-col gap-2">
            {/* Clear & Refund All Button */}
            {bidData.length > 0 && (
              <button
                onClick={refundAmount}
                disabled={!!customLoader_for_process_state}
                aria-disabled={!!customLoader_for_process_state}
                className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium w-full sm:w-auto transition-all duration-150 ease-in-out ${customLoader_for_process_state ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                  }`}
              >
                {customLoader_for_process_state && (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                )}
                Clear & Refund All
              </button>
            )}

            {/* Search input */}
            <div className="flex items-center text-sm">
              <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
              <input
                id="search"
                type="text"
                placeholder="Search here..."
                className="border border-gray-300 rounded px-2 py-1"
                onChange={(e) =>
                  setShowEntries(prev => ({
                    ...prev,
                    searchValue: e.target.value
                  }))
                }
              />
            </div>
          </div>
        </div>


        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
            <thead className="bg-gray-100">
              <tr>
                {[
                  { label: "#", sortable: false },
                  { label: "User Name", sortable: true },
                  { label: "Bid Points", sortable: true },
                  { label: "Type", sortable: true }
                ].map((col, i) => (
                  <th
                    key={i}
                    className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? 'cursor-pointer min-w-[100px]' : ''
                      }`}
                    onClick={col.sortable ? () => orderDirHandler(i) : undefined}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.sortable &&
                        (showEntries.fieldIndex === i - 1 ? (
                          showEntries.order === 1 ? (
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
                bidData.map((item, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="border-r border-gray-200 px-3 py-2">{i + 1}</td>
                    <td className="border-r border-gray-200 px-3 py-2">
                      <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">
                        {item.user_name}
                      </Link>
                    </td>
                    <td className="border-r border-gray-200 px-3 py-2">{item.points}</td>
                    <td className="border-r border-gray-200 px-3 py-2">{item.bid_date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-6">
                    {/* <CustomLoader height="300px" /> */}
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
        {completeData.recordsFiltered > showEntries.length && (
          <Pagination
            recordsFiltered={completeData.recordsFiltered}
            limit={showEntries.length}
            totalPages={totalPages}
            currentPage_state={currentPage.bid_management}
            property_name="bid_management"
            setCurrentPage_state={setCurrentPage}
          />
        )}
      </section>
    </main>
  );
};

export default BidRevert;
