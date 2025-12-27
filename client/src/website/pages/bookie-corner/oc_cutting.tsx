import React, { useEffect, useState } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";

type DigitData = {
  digit: string;
  amount: number;
};

type GameTypeData = {
  title: string;
  total: number;
  digits: DigitData[];
};

type ApiResponse = {
  singleDigit: GameTypeData;
  jodiDigit: GameTypeData;
  singlePana: GameTypeData;
  doublePana: GameTypeData;
  triplePana: GameTypeData;
  halfSangam: GameTypeData;
  fullSangam: GameTypeData;
  grandTotal: number;
};

interface Game {
  _id: string;
  game_name: string;
  open_time: string;
  close_time: string;
  status: number;
  gameDB_id: string;
  market_status: number;
}
const Oc_cutting: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  // Applied filters
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    game: "",
    session: "Open",
  });

  // API data state
  const [apiData, setApiData] = useState<ApiResponse | null>(null);
  const [gameList, setGameList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Add this state near the top with other states
  const [grandTotal, setGrandTotal] = useState(0);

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
  // Fetch game list
  const getGamesNames = async () => {
    try {
      // const resp = await axiosHandle.get(
      //   "admin/get-game-list",
      //   "Winning Prediction",
      //   "5"
      // );
      // setgameNames(resp.gamesName);
      // console.log("resp from getGameList", resp.gamesName);
      const response = await axiosHandle.post(
        "admin/game-name-list-grid-data",
        {accessing:"5-2"},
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

        setGameList(sortedData || []);
      }
    } catch (err) {
      console.log("error in getGameList", err);
    }
  };

  // Fetch data from API
  const fetchData = async () => {
    try {
      if (!filters.game) {
        setError("Please select a game");
        return;
      }

      setLoading(true);
      setError("");

      const payload = {
        date: filters.date,
        gameDB_id: filters.game,
        session: filters.session,
        accessing: "5-2",
      };

      const response = await axiosHandle.post(
        "admin/bookie/oc-cutting-data",
        payload,
        "oc_cutting"
      );

      if (response.success) {
        setApiData(response.data);
        setGrandTotal(response.grandTotal || 0);
      } else {
        setError(response.message || "Failed to fetch data");
        setApiData(null);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Error fetching data from server");
      setApiData(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch game list on component mount
  useEffect(() => {
    getGamesNames();
  }, []);

  // Fetch data when filters change
  // useEffect(() => {
  //     if (filters.game && filters.date && filters.session) {
  //         fetchData();
  //     }
  // }, [filters]);

  // Handle filter submit
  const handleSubmit = () => {
    if (!filters.game) {
      setError("Please select a game");
      return;
    }
    fetchData();
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)}`;
  };

  // Get maximum rows needed across all game types
  const getMaxRows = () => {
    if (!apiData) return 0;

    const gameTypes = [
      apiData.singleDigit,
      apiData.jodiDigit,
      apiData.singlePana,
      apiData.doublePana,
      apiData.triplePana,
      apiData.halfSangam,
      apiData.fullSangam,
    ];

    return Math.max(...gameTypes.map((type) => type?.digits?.length || 0));
  };

  // Get digit data for specific row and game type
  const getDigitData = (
    gameType: GameTypeData | undefined,
    rowIndex: number
  ) => {
    if (!gameType || !gameType.digits || rowIndex >= gameType.digits.length) {
      return null;
    }
    return gameType.digits[rowIndex];
  };

  // Get current game name for display
  const getCurrentGameName = () => {
    if (!filters.game) return "-";
    const game = gameList.find((g) => g._id === filters.game);
    return game ? game.game_name : "-";
  };

  return (
    <main className="space-y-4 p-4 bg-gray-50 min-h-screen">
      {/* Filter row */}
      <section className="bg-white rounded-lg shadow p-4">
        <div className="grid md:grid-cols-4 grid-cols-1 gap-3 items-end">
          <div>
            <label className="text-sm font-medium block mb-1">Date</label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              className="border rounded w-full px-3 py-2 text-sm"
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Game</label>
            <select
              value={filters.game}
              onChange={(e) => setFilters({ ...filters, game: e.target.value })}
              className="border rounded w-full px-3 py-2 text-sm"
            >
              <option value="">Select Game</option>
              {gameList.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Session</label>
            <select
              value={filters.session}
              onChange={(e) =>
                setFilters({ ...filters, session: e.target.value })
              }
              className="border rounded w-full px-3 py-2 text-sm"
            >
              <option value="Open">Open</option>
              <option value="Close">Close</option>
            </select>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={handleSubmit}
              disabled={loading || !filters.game}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300 text-sm font-medium"
            >
              {loading ? "Loading..." : "Submit"}
            </button>
          </div>
        </div>
      </section>

      {/* Error Display */}
      {error && (
        <section className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </section>
      )}

      {/* Applied Filters Display */}
      <section className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="text-sm text-gray-700">
            Date: {filters.date || "—"} , Market: {getCurrentGameName()} ,
            Session: {filters.session || "—"}
          </div>

          {apiData && (
            <div className="text-right">
              <div className="text-sm text-gray-600">Grand Total Amount</div>
              <div className="text-xl font-bold text-blue-600">
                {formatCurrency(grandTotal || 0)}
                {/* 0 */}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Data Table - Dynamic rows based on actual data */}
      <section className="bg-white rounded-lg shadow p-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="text-lg text-gray-600">Loading data...</div>
          </div>
        ) : apiData ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="border px-3 py-2 text-left font-semibold">
                    Single Digit
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Jodi Digit
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Single Pana
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Double Pana
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Triple Pana
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    SP
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    DP
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    TP
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    CP
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    FP
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Half Sangam
                  </th>
                  <th className="border px-3 py-2 text-left font-semibold">
                    Full Sangam
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Totals Row */}
                <tr className="bg-gray-100 font-semibold">
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.singleDigit?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.jodiDigit?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.singlePana?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.doublePana?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.triplePana?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">Total-0</div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">Total-0</div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">Total-0</div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">Total-0</div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">Total-0</div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.halfSangam?.total.toLocaleString()}
                    </div>
                  </td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">
                      Total-{apiData.fullSangam?.total.toLocaleString()}
                    </div>
                  </td>
                </tr>

                {/* Data Rows - Dynamic based on actual data length */}
                {Array.from({ length: getMaxRows() }).map((_, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    {/* Single Digit */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.singleDigit, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.singleDigit, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.singleDigit, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* Jodi Digit */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.jodiDigit, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.jodiDigit, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.jodiDigit, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* Single Pana */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.singlePana, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.singlePana, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.singlePana, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* Double Pana */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.doublePana, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.doublePana, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.doublePana, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* Triple Pana */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.triplePana, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.triplePana, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.triplePana, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* SP */}
                    <td className="border px-3 py-1">
                      <div className="text-gray-400">-</div>
                    </td>

                    {/* DP */}
                    <td className="border px-3 py-1">
                      <div className="text-gray-400">-</div>
                    </td>

                    {/* TP */}
                    <td className="border px-3 py-1">
                      <div className="text-gray-400">-</div>
                    </td>

                    {/* CP */}
                    <td className="border px-3 py-1">
                      <div className="text-gray-400">-</div>
                    </td>

                    {/* FP */}
                    <td className="border px-3 py-1">
                      <div className="text-gray-400">-</div>
                    </td>

                    {/* Half Sangam */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.halfSangam, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.halfSangam, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.halfSangam, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>

                    {/* Full Sangam */}
                    <td className="border px-3 py-1">
                      {getDigitData(apiData.fullSangam, rowIndex) ? (
                        <div className="flex justify-between items-center">
                          <span className="font-medium">
                            {getDigitData(apiData.fullSangam, rowIndex)?.digit}
                          </span>
                          <span className="text-blue-600 font-medium ml-2">
                            {formatCurrency(
                              getDigitData(apiData.fullSangam, rowIndex)
                                ?.amount || 0
                            )}
                          </span>
                        </div>
                      ) : (
                        <div className="text-gray-400">-</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {filters.game
              ? "No data available for the selected filters"
              : "Please select a game to view data"}
          </div>
        )}
      </section>
    </main>
  );
};

export default Oc_cutting;

// import React, { useEffect, useState } from "react";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";

// type DigitData = {
//     digit: string;
//     amount: number;
// };

// type GameTypeData = {
//     title: string;
//     total: number;
//     digits: DigitData[];
// };

// type ApiResponse = {
//     singleDigit: GameTypeData;
//     jodiDigit: GameTypeData;
//     singlePana: GameTypeData;
//     doublePana: GameTypeData;
//     triplePana: GameTypeData;
//     halfSangam: GameTypeData;
//     fullSangam: GameTypeData;
// };

// const Oc_cutting: React.FC = () => {
//     const navigate = useNavigate();
//     const axiosHandle = new AxiosHandle(navigate);

//     // Applied filters
//     const [filters, setFilters] = useState({
//         date: new Date().toISOString().split("T")[0],
//         game: "KALYAN",
//         session: "Open",
//     });

//     // API data state
//     const [apiData, setApiData] = useState<ApiResponse | null>(null);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // Games list
//     const games = [
//         "KALYAN",
//         "SRIDEVI",
//         "TIME BAZAR",
//         "MADHUR DAY",
//         "MILAN DAY",
//         "RAJDHANI DAY",
//         "MAIN BAZAR"
//     ];

//     // Fetch data from API
//     const fetchData = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const payload = {
//                 date: filters.date,
//                 game_name: filters.game,
//                 session: filters.session,
//             };

//             const response = await axiosHandle.post('admin/bookie/oc-cutting-data', payload, 'oc_cutting');

//             if (response.success) {
//                 // setApiData(response.data);
//                  setApiData({
//     "singleDigit": {
//       "title": "Single Digit",
//       "total": 123231,
//       "digits": [
//         {"digit": "0", "amount": 12749},
//         {"digit": "1", "amount": 13365},
//         {"digit": "2", "amount": 11995},
//         {"digit": "3", "amount": 11084},
//         {"digit": "4", "amount": 12322},
//         {"digit": "5", "amount": 10187},
//         {"digit": "6", "amount": 9856},
//         {"digit": "7", "amount": 11234},
//         {"digit": "8", "amount": 10789},
//         {"digit": "9", "amount": 11750}
//       ]
//     },
//     "jodiDigit": {
//       "title": "Jodi Digit",
//       "total": 88474,
//       "digits": [
//         {"digit": "00", "amount": 934},
//         {"digit": "01", "amount": 1099},
//         {"digit": "02", "amount": 837},
//         {"digit": "03", "amount": 660},
//         {"digit": "04", "amount": 1041},
//         {"digit": "05", "amount": 760},
//         {"digit": "11", "amount": 890},
//         {"digit": "12", "amount": 1120},
//         {"digit": "23", "amount": 780},
//         {"digit": "45", "amount": 950},
//         {"digit": "46", "amount": 760},
//         {"digit": "47", "amount": 890},
//         {"digit": "48", "amount": 1120},
//         {"digit": "49", "amount": 780},
//         {"digit": "50", "amount": 950}
//       ]
//     },
//     "singlePana": {
//       "title": "Single Pana",
//       "total": 21710,
//       "digits": [
//         {"digit": "120", "amount": 265},
//         {"digit": "123", "amount": 219},
//         {"digit": "124", "amount": 261},
//         {"digit": "125", "amount": 185},
//         {"digit": "126", "amount": 293},
//         {"digit": "127", "amount": 181},
//         {"digit": "128", "amount": 210},
//         {"digit": "129", "amount": 195},
//         {"digit": "130", "amount": 245},
//         {"digit": "134", "amount": 278}
//       ]
//     },
//     "doublePana": {
//       "title": "Double Pana",
//       "total": 10579,
//       "digits": [
//         {"digit": "100", "amount": 138},
//         {"digit": "110", "amount": 173},
//         {"digit": "112", "amount": 157},
//         {"digit": "113", "amount": 152},
//         {"digit": "114", "amount": 74},
//         {"digit": "115", "amount": 83},
//         {"digit": "116", "amount": 165},
//         {"digit": "117", "amount": 142},
//         {"digit": "118", "amount": 128},
//         {"digit": "119", "amount": 135}
//       ]
//     },
//     "triplePana": {
//       "title": "Triple Pana",
//       "total": 186,
//       "digits": [
//         {"digit": "000", "amount": 15},
//         {"digit": "111", "amount": 35},
//         {"digit": "222", "amount": 21},
//         {"digit": "333", "amount": 10},
//         {"digit": "444", "amount": 15},
//         {"digit": "555", "amount": 10},
//         {"digit": "666", "amount": 25},
//         {"digit": "777", "amount": 18},
//         {"digit": "888", "amount": 22},
//         {"digit": "999", "amount": 15}
//       ]
//     },
//     "halfSangam": {
//       "title": "Half Sangam",
//       "total": 366,
//       "digits": [
//         {"digit": "0-334", "amount": 30},
//         {"digit": "0-344", "amount": 20},
//         {"digit": "1-146", "amount": 5},
//         {"digit": "1-290", "amount": 5},
//         {"digit": "1-489", "amount": 5},
//         {"digit": "2-255", "amount": 15},
//         {"digit": "3-367", "amount": 10},
//         {"digit": "4-478", "amount": 8},
//         {"digit": "5-589", "amount": 12},
//         {"digit": "6-690", "amount": 7}
//       ]
//     },
//     "fullSangam": {
//       "title": "Full Sangam",
//       "total": 257,
//       "digits": [
//         {"digit": "116-235", "amount": 5},
//         {"digit": "120-257", "amount": 1},
//         {"digit": "120-367", "amount": 1},
//         {"digit": "120-389", "amount": 1},
//         {"digit": "120-789", "amount": 1},
//         {"digit": "123-456", "amount": 15},
//         {"digit": "234-567", "amount": 12},
//         {"digit": "345-678", "amount": 10},
//         {"digit": "456-789", "amount": 8},
//         {"digit": "567-890", "amount": 6}
//       ]
//     }
//   });
//             } else {
//                 setError(response.message || "Failed to fetch data");
//                 setApiData(null);
//             }
//         } catch (err) {
//             console.error("Error fetching data:", err);
//             setError("Error fetching data from server");
//             setApiData(null);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Fetch data when filters change
//     useEffect(() => {
//         fetchData();
//     }, [filters]);

//     // Handle filter submit
//     const handleSubmit = () => {
//         fetchData();
//     };

//     // Format currency
//     const formatCurrency = (amount: number) => {
//         return `¥${amount.toFixed(2)}`;
//     };

//     // Render digit list for a game type
//     const renderDigitList = (data: GameTypeData, maxRows: number = 6) => {
//         if (!data || !data.digits || data.digits.length === 0) {
//             return Array.from({ length: maxRows }, (_, i) => (
//                 <div key={i} className="p-1 text-gray-400">-</div>
//             ));
//         }

//         return data.digits.slice(0, maxRows).map((item, index) => (
//             <div key={index} className="p-1 flex justify-between">
//                 <span>{item.digit}</span>
//                 <span className="text-blue-600">{formatCurrency(item.amount)}</span>
//             </div>
//         ));
//     };

//     return (
//         <main className="space-y-4 p-4 bg-gray-50 min-h-screen">
//             {/* Filter row */}
//             <section className="bg-white rounded-lg shadow p-4">
//                 <div className="grid md:grid-cols-4 grid-cols-1 gap-3 items-end">
//                     <div>
//                         <label className="text-sm font-medium block mb-1">Date</label>
//                         <input
//                             type="date"
//                             value={filters.date}
//                             onChange={(e) => setFilters({ ...filters, date: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                             max={new Date().toISOString().split("T")[0]}
//                         />
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block mb-1">Game</label>
//                         <select
//                             value={filters.game}
//                             onChange={(e) => setFilters({ ...filters, game: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             {games.map((game, i) => (
//                                 <option key={i} value={game}>
//                                     {game}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block mb-1">Session</label>
//                         <select
//                             value={filters.session}
//                             onChange={(e) => setFilters({ ...filters, session: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             <option value="Open">Open</option>
//                             <option value="Close">Close</option>
//                         </select>
//                     </div>

//                     <div className="flex gap-2 justify-end">
//                         <button
//                             onClick={handleSubmit}
//                             disabled={loading}
//                             className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300 text-sm font-medium"
//                         >
//                             {loading ? "Loading..." : "Submit"}
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             {/* Error Display */}
//             {error && (
//                 <section className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
//                     {error}
//                 </section>
//             )}

//             {/* Main Data Table - Horizontal Layout matching the image */}
//             <section className="bg-white rounded-lg shadow p-4">
//                 {loading ? (
//                     <div className="text-center py-8">
//                         <div className="text-lg text-gray-600">Loading data...</div>
//                     </div>
//                 ) : apiData ? (
//                     <div className="overflow-x-auto">
//                         <table className="w-full border-collapse text-sm">
//                             <thead>
//                                 <tr className="bg-gray-800 text-white">
//                                     <th className="border px-3 py-2 text-left font-semibold">Single Digit</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Jodi Digit</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Single Pana</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Double Pana</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Triple Pana</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">SP</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">DP</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">TP</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">CP</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">FP</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Half Sangam</th>
//                                     <th className="border px-3 py-2 text-left font-semibold">Full Sangam</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {/* Totals Row */}
//                                 <tr className="bg-gray-100 font-semibold">
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.singleDigit?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.jodiDigit?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.singlePana?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.doublePana?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.triplePana?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-0</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-0</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-0</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-0</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-0</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.halfSangam?.total.toLocaleString()}</div>
//                                     </td>
//                                     <td className="border px-3 py-2">
//                                         <div className="font-semibold">Total-{apiData.fullSangam?.total.toLocaleString()}</div>
//                                     </td>
//                                 </tr>

//                                 {/* Data Rows */}
//                                 {Array.from({ length: 6 }).map((_, rowIndex) => (
//                                     <tr key={rowIndex} className="hover:bg-gray-50">
//                                         {/* Single Digit */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.singleDigit?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.singleDigit.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.singleDigit.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* Jodi Digit */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.jodiDigit?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.jodiDigit.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.jodiDigit.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* Single Pana */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.singlePana?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.singlePana.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.singlePana.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* Double Pana */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.doublePana?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.doublePana.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.doublePana.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* Triple Pana */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.triplePana?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.triplePana.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.triplePana.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* SP */}
//                                         <td className="border px-3 py-1">
//                                             <div className="text-gray-400">-</div>
//                                         </td>

//                                         {/* DP */}
//                                         <td className="border px-3 py-1">
//                                             <div className="text-gray-400">-</div>
//                                         </td>

//                                         {/* TP */}
//                                         <td className="border px-3 py-1">
//                                             <div className="text-gray-400">-</div>
//                                         </td>

//                                         {/* CP */}
//                                         <td className="border px-3 py-1">
//                                             <div className="text-gray-400">-</div>
//                                         </td>

//                                         {/* FP */}
//                                         <td className="border px-3 py-1">
//                                             <div className="text-gray-400">-</div>
//                                         </td>

//                                         {/* Half Sangam */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.halfSangam?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.halfSangam.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.halfSangam.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>

//                                         {/* Full Sangam */}
//                                         <td className="border px-3 py-1">
//                                             {apiData.fullSangam?.digits[rowIndex] ? (
//                                                 <div className="flex justify-between">
//                                                     <span>{apiData.fullSangam.digits[rowIndex].digit}</span>
//                                                     <span className="text-blue-600 font-medium">
//                                                         {formatCurrency(apiData.fullSangam.digits[rowIndex].amount)}
//                                                     </span>
//                                                 </div>
//                                             ) : (
//                                                 <div className="text-gray-400">-</div>
//                                             )}
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     </div>
//                 ) : (
//                     <div className="text-center py-8 text-gray-500">
//                         No data available for the selected filters
//                     </div>
//                 )}
//             </section>

//             {/* Grand Total */}
//             {apiData && (
//                 <section className="bg-white rounded-lg shadow p-4">
//                     <div className="text-center">
//                         <div className="text-sm text-gray-600 mb-1">Grand Total Amount</div>
//                         <div className="text-2xl font-bold text-blue-600">
//                             {formatCurrency(apiData.grandTotal || 0)}
//                         </div>
//                     </div>
//                 </section>
//             )}
//         </main>
//     );
// };

// export default Oc_cutting;

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { exportDataUtil } from "../../utils/exportButton";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";

// type DigitData = {
//     digit: string;
//     amount: number;
// };

// type GameTypeData = {
//     title: string;
//     total: number;
//     digits: DigitData[];
// };

// type ApiResponse = {
//     singleDigit: GameTypeData;
//     jodiDigit: GameTypeData;
//     singlePana: GameTypeData;
//     doublePana: GameTypeData;
//     triplePana: GameTypeData;
//     halfSangam: GameTypeData;
//     fullSangam: GameTypeData;
// };

// const Oc_cutting: React.FC = () => {
//     const navigate = useNavigate();
//     const axiosHandle = new AxiosHandle(navigate);

//     // Applied filters
//     const [filters, setFilters] = useState({
//         date: new Date().toISOString().split("T")[0],
//         game: "KALYAN",
//         session: "Open",
//     });

//     // API data state
//     const [apiData, setApiData] = useState<ApiResponse | null>(null);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // Games list
//     const games = [
//         "KALYAN",
//         "SRIDEVI",
//         "TIME BAZAR",
//         "MADHUR DAY",
//         "MILAN DAY",
//         "RAJDHANI DAY",
//         "MAIN BAZAR"
//     ];

//     // Fetch data from API
//     const fetchData = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const payload = {
//                 date: filters.date,
//                 game_name: filters.game,
//                 session: filters.session,
//             };

//             const response = await axiosHandle.post('admin/bookie/oc-cutting-data', payload, 'oc_cutting');

//             if (response.success) {
//                 // setApiData(response.data);
//                 setApiData({
//     "singleDigit": {
//       "title": "Single Digit",
//       "total": 123231,
//       "digits": [
//         {"digit": "0", "amount": 12749},
//         {"digit": "1", "amount": 13365},
//         {"digit": "2", "amount": 11995},
//         {"digit": "3", "amount": 11084},
//         {"digit": "4", "amount": 12322},
//         {"digit": "5", "amount": 10187},
//         {"digit": "6", "amount": 9856},
//         {"digit": "7", "amount": 11234},
//         {"digit": "8", "amount": 10789},
//         {"digit": "9", "amount": 11750}
//       ]
//     },
//     "jodiDigit": {
//       "title": "Jodi Digit",
//       "total": 88474,
//       "digits": [
//         {"digit": "00", "amount": 934},
//         {"digit": "01", "amount": 1099},
//         {"digit": "02", "amount": 837},
//         {"digit": "03", "amount": 660},
//         {"digit": "04", "amount": 1041},
//         {"digit": "05", "amount": 760},
//         {"digit": "11", "amount": 890},
//         {"digit": "12", "amount": 1120},
//         {"digit": "23", "amount": 780},
//         {"digit": "45", "amount": 950}
//       ]
//     },
//     "singlePana": {
//       "title": "Single Pana",
//       "total": 21710,
//       "digits": [
//         {"digit": "120", "amount": 265},
//         {"digit": "123", "amount": 219},
//         {"digit": "124", "amount": 261},
//         {"digit": "125", "amount": 185},
//         {"digit": "126", "amount": 293},
//         {"digit": "127", "amount": 181},
//         {"digit": "128", "amount": 210},
//         {"digit": "129", "amount": 195},
//         {"digit": "130", "amount": 245},
//         {"digit": "134", "amount": 278}
//       ]
//     },
//     "doublePana": {
//       "title": "Double Pana",
//       "total": 10579,
//       "digits": [
//         {"digit": "100", "amount": 138},
//         {"digit": "110", "amount": 173},
//         {"digit": "112", "amount": 157},
//         {"digit": "113", "amount": 152},
//         {"digit": "114", "amount": 74},
//         {"digit": "115", "amount": 83},
//         {"digit": "116", "amount": 165},
//         {"digit": "117", "amount": 142},
//         {"digit": "118", "amount": 128},
//         {"digit": "119", "amount": 135}
//       ]
//     },
//     "triplePana": {
//       "title": "Triple Pana",
//       "total": 186,
//       "digits": [
//         {"digit": "000", "amount": 15},
//         {"digit": "111", "amount": 35},
//         {"digit": "222", "amount": 21},
//         {"digit": "333", "amount": 10},
//         {"digit": "444", "amount": 15},
//         {"digit": "555", "amount": 10},
//         {"digit": "666", "amount": 25},
//         {"digit": "777", "amount": 18},
//         {"digit": "888", "amount": 22},
//         {"digit": "999", "amount": 15}
//       ]
//     },
//     "halfSangam": {
//       "title": "Half Sangam",
//       "total": 366,
//       "digits": [
//         {"digit": "0-334", "amount": 30},
//         {"digit": "0-344", "amount": 20},
//         {"digit": "1-146", "amount": 5},
//         {"digit": "1-290", "amount": 5},
//         {"digit": "1-489", "amount": 5},
//         {"digit": "2-255", "amount": 15},
//         {"digit": "3-367", "amount": 10},
//         {"digit": "4-478", "amount": 8},
//         {"digit": "5-589", "amount": 12},
//         {"digit": "6-690", "amount": 7}
//       ]
//     },
//     "fullSangam": {
//       "title": "Full Sangam",
//       "total": 257,
//       "digits": [
//         {"digit": "116-235", "amount": 5},
//         {"digit": "120-257", "amount": 1},
//         {"digit": "120-367", "amount": 1},
//         {"digit": "120-389", "amount": 1},
//         {"digit": "120-789", "amount": 1},
//         {"digit": "123-456", "amount": 15},
//         {"digit": "234-567", "amount": 12},
//         {"digit": "345-678", "amount": 10},
//         {"digit": "456-789", "amount": 8},
//         {"digit": "567-890", "amount": 6}
//       ]
//     }
//   });
//             } else {
//                 setError(response.message || "Failed to fetch data");
//                 setApiData(null);
//             }
//         } catch (err) {
//             console.error("Error fetching data:", err);
//             setError("Error fetching data from server");
//             setApiData(null);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Fetch data when filters change
//     useEffect(() => {
//         fetchData();
//     }, [filters]);

//     // Handle filter submit
//     const handleSubmit = () => {
//         fetchData();
//     };

//     // Format currency
//     const formatCurrency = (amount: number) => {
//         return `¥${amount.toFixed(2)}`;
//     };

//     // Render digit list for a game type
//     const renderDigitList = (data: GameTypeData, maxRows: number = 6) => {
//         if (!data || !data.digits || data.digits.length === 0) {
//             return Array.from({ length: maxRows }, (_, i) => (
//                 <div key={i} className="p-1 border-b border-gray-200 text-gray-400">-</div>
//             ));
//         }

//         return data.digits.slice(0, maxRows).map((item, index) => (
//             <div key={index} className="p-1 border-b border-gray-200 flex justify-between">
//                 <span className="font-medium">{item.digit}</span>
//                 <span className="text-blue-600">{formatCurrency(item.amount)}</span>
//             </div>
//         ));
//     };

//     // Calculate column totals
//     const columnTotals = useMemo(() => {
//         if (!apiData) return null;

//         return {
//             singleDigit: apiData.singleDigit?.total || 0,
//             jodiDigit: apiData.jodiDigit?.total || 0,
//             singlePana: apiData.singlePana?.total || 0,
//             doublePana: apiData.doublePana?.total || 0,
//             triplePana: apiData.triplePana?.total || 0,
//             halfSangam: apiData.halfSangam?.total || 0,
//             fullSangam: apiData.fullSangam?.total || 0,
//         };
//     }, [apiData]);

//     return (
//         <main className="space-y-4 p-4">
//             {/* Filter row */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="grid md:grid-cols-4 grid-cols-1 gap-3 items-end">
//                     <div>
//                         <label className="text-sm font-medium block">Date</label>
//                         <input
//                             type="date"
//                             value={filters.date}
//                             onChange={(e) => setFilters({ ...filters, date: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                             max={new Date().toISOString().split("T")[0]}
//                         />
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Game</label>
//                         <select
//                             value={filters.game}
//                             onChange={(e) => setFilters({ ...filters, game: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             {games.map((game, i) => (
//                                 <option key={i} value={game}>
//                                     {game}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Session</label>
//                         <select
//                             value={filters.session}
//                             onChange={(e) => setFilters({ ...filters, session: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             <option value="Open">Open</option>
//                             <option value="Close">Close</option>
//                         </select>
//                     </div>

//                     <div className="flex gap-2 justify-end">
//                         <button
//                             onClick={handleSubmit}
//                             disabled={loading}
//                             className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
//                         >
//                             {loading ? "Loading..." : "Submit"}
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             {/* Error Display */}
//             {error && (
//                 <section className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
//                     {error}
//                 </section>
//             )}

//             {/* Main Data Grid */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 {loading ? (
//                     <div className="text-center py-8">
//                         <div className="text-lg text-gray-600">Loading data...</div>
//                     </div>
//                 ) : apiData ? (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//                         {/* Single Digit Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-gray-800 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Single Digit</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.singleDigit?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.singleDigit)}
//                             </div>
//                         </div>

//                         {/* Jodi Digit Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-gray-700 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Jodi Digit</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.jodiDigit?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.jodiDigit)}
//                             </div>
//                         </div>

//                         {/* Single Pana Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-gray-600 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Single Pana</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.singlePana?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.singlePana)}
//                             </div>
//                         </div>

//                         {/* Double Pana Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-gray-500 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Double Pana</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.doublePana?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.doublePana)}
//                             </div>
//                         </div>

//                         {/* Triple Pana Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-gray-400 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Triple Pana</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.triplePana?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.triplePana)}
//                             </div>
//                         </div>

//                         {/* Half Sangam Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-blue-600 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Half Sangam</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.halfSangam?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.halfSangam)}
//                             </div>
//                         </div>

//                         {/* Full Sangam Column */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-green-600 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">Full Sangam</h3>
//                                 <div className="text-center text-sm">
//                                     Total: {formatCurrency(apiData.fullSangam?.total || 0)}
//                                 </div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {renderDigitList(apiData.fullSangam)}
//                             </div>
//                         </div>

//                         {/* SP, DP, TP Placeholder Columns */}
//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-yellow-500 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">SP</h3>
//                                 <div className="text-center text-sm">Total: ¥0.00</div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {Array.from({ length: 6 }, (_, i) => (
//                                     <div key={i} className="p-1 border-b border-gray-200 text-gray-400">-</div>
//                                 ))}
//                             </div>
//                         </div>

//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-orange-500 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">DP</h3>
//                                 <div className="text-center text-sm">Total: ¥0.00</div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {Array.from({ length: 6 }, (_, i) => (
//                                     <div key={i} className="p-1 border-b border-gray-200 text-gray-400">-</div>
//                                 ))}
//                             </div>
//                         </div>

//                         <div className="border border-gray-300 rounded-lg">
//                             <div className="bg-red-500 text-white p-3 rounded-t-lg">
//                                 <h3 className="font-semibold text-center">TP</h3>
//                                 <div className="text-center text-sm">Total: ¥0.00</div>
//                             </div>
//                             <div className="max-h-80 overflow-y-auto">
//                                 {Array.from({ length: 6 }, (_, i) => (
//                                     <div key={i} className="p-1 border-b border-gray-200 text-gray-400">-</div>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 ) : (
//                     <div className="text-center py-8 text-gray-500">
//                         No data available for the selected filters
//                     </div>
//                 )}
//             </section>

//             {/* Grand Total */}
//             {apiData && (
//                 <section className="bg-white rounded-xl shadow p-4">
//                     <div className="text-center">
//                         <div className="text-sm text-gray-600">Grand Total Amount</div>
//                         <div className="text-2xl font-bold text-blue-600">
//                             {formatCurrency(apiData.grandTotal || 0)}
//                         </div>
//                     </div>
//                 </section>
//             )}
//         </main>
//     );
// };

// export default Oc_cutting;

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Pagination from "../../components/pagination";
// import { exportDataUtil } from "../../utils/exportButton";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";

// type GameTypeData = {
//     digit: string | number;
//     single_digit: number;
//     jodi_digit: number;
//     single_pana: number;
//     double_pana: number;
//     triple_pana: number;
//     sp: number;
//     dp: number;
//     tp: number;
//     half_sangam: number;
//     full_sangam: number;
//     game: string;
//     session: string;
//     game_type: string;
//     date: string;
//     amount: number;
// };

// const Oc_cutting: React.FC = () => {
//     const navigate = useNavigate();
//     const axiosHandle = new AxiosHandle(navigate);

//     // Applied filters
//     const [filters, setFilters] = useState({
//         date: new Date().toISOString().split("T")[0],
//         game: "",
//         session: "Open",
//         gameType: "All",
//     });

//     // API data state
//     const [apiData, setApiData] = useState<GameTypeData[]>([]);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // Pagination / search
//     const [currentPage_state, setCurrentPage_state] = useState<{ [k: string]: number }>({ oc_cutting: 1 });
//     const [limit, setLimit] = useState<number>(10);
//     const [searchQuery, setSearchQuery] = useState<string>("");

//     // Export dropdown
//     const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//     const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//     // Games list - you can fetch this from your API
//     const games = [
//         "KALYAN",
//         "SRIDEVI",
//         "TIME BAZAR",
//         "MADHUR DAY",
//         "MILAN DAY",
//         "RAJDHANI DAY",
//         "MAIN BAZAR"
//     ];

//     // Fetch data from API
//     const fetchData = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const payload = {
//                 date: filters.date,
//                 game_name: filters.game,
//                 session: filters.session,
//                 length: limit,
//                 start: currentPage_state.oc_cutting,
//                 searchValue: searchQuery
//             };

//             const response = await axiosHandle.post('admin/bookie/oc-cutting-data', payload, 'oc_cutting');

//             if (response.success) {
//                 setApiData(response.data || []);
//             } else {
//                 setError(response.message || "Failed to fetch data");
//             }
//         } catch (err) {
//             console.error("Error fetching data:", err);
//             setError("Error fetching data from server");
//             setApiData([]);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Fetch data when filters change
//     useEffect(() => {
//         if (filters.date && filters.game && filters.session) {
//             fetchData();
//         }
//     }, [filters, currentPage_state.oc_cutting, limit, searchQuery]);

//     // Handle filter submit
//     const handleSubmit = () => {
//         setCurrentPage_state({ oc_cutting: 1 });
//         // The useEffect will trigger the API call
//     };

//     // Process data for display - group by digit
//     const processedData = useMemo(() => {
//         if (!apiData || apiData.length === 0) return [];

//         // Filter out the "Total" row and get only digit rows
//         const digitRows = apiData.filter(item => item.digit !== "Total" && item.digit !== "Total");

//         return digitRows.map(row => ({
//             id: Number(row.digit),
//             digit: String(row.digit),
//             singleDigit: row.single_digit,
//             jodiDigit: row.jodi_digit,
//             singlePana: row.single_pana,
//             doublePana: row.double_pana,
//             triplePana: row.triple_pana,
//             sp: row.sp,
//             dp: row.dp,
//             tp: row.tp,
//             halfSangam: row.half_sangam,
//             fullSangam: row.full_sangam,
//             game: row.game,
//             session: row.session,
//             gameType: row.game_type,
//             date: row.date,
//             amount: row.amount
//         }));
//     }, [apiData]);

//     // Get totals from API response
//     const totals = useMemo(() => {
//         const totalRow = apiData.find(item => item.digit === "Total");
//         if (totalRow) {
//             return {
//                 singleDigit: totalRow.single_digit,
//                 jodiDigit: totalRow.jodi_digit,
//                 singlePana: totalRow.single_pana,
//                 doublePana: totalRow.double_pana,
//                 triplePana: totalRow.triple_pana,
//                 sp: totalRow.sp,
//                 dp: totalRow.dp,
//                 tp: totalRow.tp,
//                 halfSangam: totalRow.half_sangam,
//                 fullSangam: totalRow.full_sangam,
//                 totalAmount: totalRow.amount
//             };
//         }

//         // Fallback to calculating from data
//         return {
//             singleDigit: processedData.reduce((sum, row) => sum + row.singleDigit, 0),
//             jodiDigit: processedData.reduce((sum, row) => sum + row.jodiDigit, 0),
//             singlePana: processedData.reduce((sum, row) => sum + row.singlePana, 0),
//             doublePana: processedData.reduce((sum, row) => sum + row.doublePana, 0),
//             triplePana: processedData.reduce((sum, row) => sum + row.triplePana, 0),
//             sp: processedData.reduce((sum, row) => sum + row.sp, 0),
//             dp: processedData.reduce((sum, row) => sum + row.dp, 0),
//             tp: processedData.reduce((sum, row) => sum + row.tp, 0),
//             halfSangam: processedData.reduce((sum, row) => sum + row.halfSangam, 0),
//             fullSangam: processedData.reduce((sum, row) => sum + row.fullSangam, 0),
//             totalAmount: processedData.reduce((sum, row) => sum + row.amount, 0)
//         };
//     }, [apiData, processedData]);

//     // Pagination
//     const totalPages = Math.max(1, Math.ceil(processedData.length / limit));
//     const startIndex = (currentPage_state.oc_cutting - 1) * limit;
//     const currentRows = processedData.slice(startIndex, startIndex + limit);

//     // Export function
//     const exportData = (type: string) => {
//         const headers = [
//             "Digit",
//             "Single Digit",
//             "Jodi Digit",
//             "Single Pana",
//             "Double Pana",
//             "Triple Pana",
//             "SP",
//             "DP",
//             "TP",
//             "Half Sangam",
//             "Full Sangam",
//             "Game",
//             "Session",
//             "Game Type",
//             "Date",
//             "Amount",
//         ];

//         const rows = processedData.map((r) => [
//             r.digit,
//             String(r.singleDigit),
//             String(r.jodiDigit),
//             String(r.singlePana),
//             String(r.doublePana),
//             String(r.triplePana),
//             String(r.sp),
//             String(r.dp),
//             String(r.tp),
//             String(r.halfSangam),
//             String(r.fullSangam),
//             r.game,
//             r.session,
//             r.gameType,
//             r.date,
//             String(r.amount),
//         ]);

//         try {
//             exportDataUtil(type as any, headers, rows, "oc_cutting");
//         } catch (e) {
//             // fallback CSV
//             const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
//             const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//             const url = URL.createObjectURL(blob);
//             const a = document.createElement("a");
//             a.href = url;
//             a.download = "oc_cutting.csv";
//             document.body.appendChild(a);
//             a.click();
//             a.remove();
//             URL.revokeObjectURL(url);
//         }
//         setExportDropdownOpen(false);
//     };

//     useEffect(() => {
//         function handleClickOutside(e: MouseEvent) {
//             if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
//                 setExportDropdownOpen(false);
//             }
//         }
//         if (exportDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, [exportDropdownOpen]);

//     return (
//         <main className="space-y-4">
//             {/* Filter row */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="grid md:grid-cols-4 grid-cols-1 gap-3 items-end">
//                     <div>
//                         <label className="text-sm font-medium block">Date</label>
//                         <input
//                             type="date"
//                             value={filters.date}
//                             onChange={(e) => setFilters({ ...filters, date: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                             max={new Date().toISOString().split("T")[0]}
//                         />
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Game</label>
//                         <select
//                             value={filters.game}
//                             onChange={(e) => setFilters({ ...filters, game: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             <option value="">Select Game</option>
//                             {games.map((game, i) => (
//                                 <option key={i} value={game}>
//                                     {game}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Session</label>
//                         <select
//                             value={filters.session}
//                             onChange={(e) => setFilters({ ...filters, session: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                         >
//                             <option value="Open">Open</option>
//                             <option value="Close">Close</option>
//                         </select>
//                     </div>

//                     <div className="flex gap-2 justify-end">
//                         <button
//                             onClick={handleSubmit}
//                             disabled={loading}
//                             className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
//                         >
//                             {loading ? "Loading..." : "Submit"}
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             {/* Totals & actions */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
//                     <div className="text-sm text-gray-700">
//                         Date: {filters.date || "—"} , Market: {filters.game || "—"} , Session: {filters.session || "—"}
//                     </div>

//                     <div className="text-right">
//                         <div className="text-sm text-gray-600">Total Amount</div>
//                         <div className="text-xl font-semibold text-blue-600">¥{totals.totalAmount.toLocaleString()}</div>
//                     </div>
//                 </div>
//             </section>

//             {/* Table area */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-4">
//                     <div className="flex items-center gap-2">
//                         <label className="text-sm">Show</label>
//                         <select
//                             value={limit}
//                             onChange={(e) => setLimit(Number(e.target.value))}
//                             className="border rounded px-2 py-1 text-sm"
//                         >
//                             {options.map((value, index) => (
//                                 <option key={index} value={value.option}>
//                                     {value.option}
//                                 </option>
//                             ))}
//                         </select>
//                         <span className="text-sm">entries</span>
//                     </div>

//                     <div className="flex items-center gap-3">
//                         <div className="flex items-center gap-2">
//                             <label className="text-sm">Search:</label>
//                             <input
//                                 type="text"
//                                 placeholder="Search..."
//                                 value={searchQuery}
//                                 onChange={(e) => setSearchQuery(e.target.value)}
//                                 className="border rounded px-2 py-1 text-sm"
//                             />
//                         </div>

//                         {/* Export dropdown */}
//                         <div className="relative" ref={exportDropdownRef}>
//                             <button
//                                 onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//                                 className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//                             >
//                                 Export
//                             </button>
//                             {exportDropdownOpen && (
//                                 <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                                         <button
//                                             key={opt}
//                                             onClick={() => exportData(opt.toLowerCase())}
//                                             className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                                         >
//                                             {opt}
//                                         </button>
//                                     ))}
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {error && (
//                     <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
//                         {error}
//                     </div>
//                 )}

//                 <div className="overflow-x-auto">
//                     <table className="w-full border-collapse text-sm">
//                         <thead>
//                             <tr className="bg-gray-100">
//                                 <th className="border px-3 py-2 text-left">S. No.</th>
//                                 <th className="border px-3 py-2 text-left">Digit</th>

//                                 <th className="border px-3 py-2 text-left">Single Digit</th>
//                                 <th className="border px-3 py-2 text-left">Jodi Digit</th>

//                                 <th className="border px-3 py-2 text-left">Single Pana</th>
//                                 <th className="border px-3 py-2 text-left">Double Pana</th>
//                                 <th className="border px-3 py-2 text-left">Triple Pana</th>

//                                 <th className="border px-3 py-2 text-left">SP</th>
//                                 <th className="border px-3 py-2 text-left">DP</th>
//                                 <th className="border px-3 py-2 text-left">TP</th>

//                                 <th className="border px-3 py-2 text-left">Half Sangam</th>
//                                 <th className="border px-3 py-2 text-left">Full Sangam</th>

//                                 <th className="border px-3 py-2 text-left">Game</th>
//                                 <th className="border px-3 py-2 text-left">Session</th>
//                                 <th className="border px-3 py-2 text-left">Game Type</th>
//                                 <th className="border px-3 py-2 text-left">Date</th>
//                                 <th className="border px-3 py-2 text-left">Amount</th>
//                             </tr>

//                             {/* Totals row */}
//                             <tr className="bg-blue-50 font-semibold">
//                                 <td className="border px-3 py-2 text-left"></td>
//                                 <td className="border px-3 py-2 text-left">Total</td>

//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.singleDigit.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.jodiDigit.toLocaleString()}</td>

//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.singlePana.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.doublePana.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.triplePana.toLocaleString()}</td>

//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.sp.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.dp.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.tp.toLocaleString()}</td>

//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.halfSangam.toLocaleString()}</td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.fullSangam.toLocaleString()}</td>

//                                 <td className="border px-3 py-2 text-left"></td>
//                                 <td className="border px-3 py-2 text-left"></td>
//                                 <td className="border px-3 py-2 text-left"></td>
//                                 <td className="border px-3 py-2 text-left"></td>
//                                 <td className="border px-3 py-2 text-left text-blue-600">¥{totals.totalAmount.toLocaleString()}</td>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {loading ? (
//                                 <tr>
//                                     <td colSpan={17} className="border px-3 py-4 text-center">
//                                         Loading...
//                                     </td>
//                                 </tr>
//                             ) : currentRows.length > 0 ? (
//                                 currentRows.map((row, idx) => (
//                                     <tr key={row.id} className="hover:bg-gray-50">
//                                         <td className="border px-3 py-2">{startIndex + idx + 1}</td>
//                                         <td className="border px-3 py-2 font-medium">{row.digit}</td>

//                                         <td className="border px-3 py-2 text-blue-600">¥{row.singleDigit.toLocaleString()}</td>
//                                         <td className="border px-3 py-2 text-blue-600">¥{row.jodiDigit.toLocaleString()}</td>

//                                         <td className="border px-3 py-2">¥{row.singlePana.toLocaleString()}</td>
//                                         <td className="border px-3 py-2">¥{row.doublePana.toLocaleString()}</td>
//                                         <td className="border px-3 py-2">¥{row.triplePana.toLocaleString()}</td>

//                                         <td className="border px-3 py-2">¥{row.sp.toLocaleString()}</td>
//                                         <td className="border px-3 py-2">¥{row.dp.toLocaleString()}</td>
//                                         <td className="border px-3 py-2">¥{row.tp.toLocaleString()}</td>

//                                         <td className="border px-3 py-2">¥{row.halfSangam.toLocaleString()}</td>
//                                         <td className="border px-3 py-2">¥{row.fullSangam.toLocaleString()}</td>

//                                         <td className="border px-3 py-2">{row.game}</td>
//                                         <td className="border px-3 py-2">{row.session}</td>
//                                         <td className="border px-3 py-2">{row.gameType}</td>
//                                         <td className="border px-3 py-2">{row.date}</td>
//                                         <td className="border px-3 py-2">¥{row.amount.toLocaleString()}</td>
//                                     </tr>
//                                 ))
//                             ) : (
//                                 <tr>
//                                     <td colSpan={17} className="border px-3 py-4 text-center text-gray-500">
//                                         No data found for the selected filters
//                                     </td>
//                                 </tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Pagination */}
//                 {processedData.length > limit && (
//                     <div className="mt-4">
//                         <Pagination
//                             recordsFiltered={processedData.length}
//                             limit={limit}
//                             totalPages={totalPages}
//                             currentPage_state={currentPage_state.oc_cutting}
//                             property_name="oc_cutting"
//                             setCurrentPage_state={setCurrentPage_state}
//                         />
//                     </div>
//                 )}
//             </section>
//         </main>
//     );
// };

// export default Oc_cutting;

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Pagination from "../../components/pagination";
// import { exportDataUtil } from "../../utils/exportButton";
// import { options } from "../../utils/otherFix_values";

// type Row = {
//     id: number;
//     digit: string;
//     date: string; // YYYY-MM-DD

//     // columns
//     singleDigit: number;
//     singleDigitAmt: number;
//     jodiDigit: number;
//     jodiDigitAmt: number;
//     singlePana: number;
//     doublePana: number;
//     triplePana: number;
//     sp: number;
//     dp: number;
//     tp: number;
//     halfSangam: number;
//     fullSangam: number;

//     // extras
//     bids: number;
//     amount: number;
//     winning: number;
//     predicted: number;
//     profit: number;
//     loss: number;
//     game: string;
//     session: "Open" | "Close";
//     gameType: "Single" | "Jodi";
// };

// const Oc_cutting: React.FC = () => {
//     // Applied filters
//     const [filters, setFilters] = useState({
//         date: "",
//         game: "",
//         session: "",
//         gameType: "All",
//         percent: "",
//     });

//     // Form-state (temp)
//     const [tempFilters, setTempFilters] = useState({ ...filters });

//     const [sortConfig, _] = useState<{ key: keyof Row; direction: "asc" | "desc" } | null>(null);

//     // Pagination / search
//     const [currentPage_state, setCurrentPage_state] = useState<{ [k: string]: number }>({ oc_cutting: 1 });
//     const [limit, setLimit] = useState<number>(10);
//     const [searchQuery, setSearchQuery] = useState<string>("");

//     // Export dropdown
//     const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//     const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//     // Options
//     const games = [
//         "HYDERABAD MORNING (12:15 PM - 12:45 PM)",
//         "TIME BAZAR (12:54 PM - 02:54 PM)",
//         "MADHUR DAY (01:20 PM - 02:20 PM)",
//     ];
//     const sessions: Array<Row["session"]> = ["Open", "Close"];

//     // helper: format date YYYY-MM-DD
//     const getDateOffset = (offset: number) => {
//         const d = new Date();
//         d.setDate(d.getDate() - offset);
//         return d.toISOString().split("T")[0];
//     };

//     // Auto-generate rows
//     const ALL_DATA: Row[] = useMemo(() => {
//         const temp: Row[] = [];
//         let idCounter = 1;

//         // 10 दिन के लिए loop
//         for (let day = 0; day < 10; day++) {
//             const date = getDateOffset(day);

//             // हर दिन 30 rows
//             for (let i = 0; i < 30; i++) {
//                 temp.push({
//                     id: idCounter++,
//                     digit: String(i % 10), // 0-9 repeat
//                     date,
//                     singleDigit: Math.floor(Math.random() * 5000) + 1000,
//                     singleDigitAmt: Math.floor(Math.random() * 5000) + 1000,
//                     jodiDigit: Math.floor(Math.random() * 1000),
//                     jodiDigitAmt: Math.floor(Math.random() * 1000),
//                     singlePana: Math.floor(Math.random() * 200),
//                     doublePana: Math.floor(Math.random() * 200),
//                     triplePana: Math.floor(Math.random() * 999),
//                     sp: Math.floor(Math.random() * 500),
//                     dp: Math.floor(Math.random() * 500),
//                     tp: Math.floor(Math.random() * 500),
//                     halfSangam: Math.floor(Math.random() * 500),
//                     fullSangam: Math.floor(Math.random() * 900),
//                     bids: Math.floor(Math.random() * 100),
//                     amount: Math.floor(Math.random() * 15000) + 5000,
//                     winning: 0,
//                     predicted: 0,
//                     profit: 0,
//                     loss: 0,
//                     game: games[Math.floor(Math.random() * games.length)], // random game
//                     session: Math.random() > 0.5 ? "Open" : "Close",
//                     gameType: Math.random() > 0.5 ? "Single" : "Jodi",
//                 });
//             }
//         }

//         return temp;
//     }, []);

//     // set default date to today for both temp and applied filter
//     useEffect(() => {
//         const today = new Date().toISOString().split("T")[0];
//         setFilters((p) => ({ ...p, date: today }));
//         setTempFilters((p) => ({ ...p, date: today }));
//     }, []);

//     const handleSubmit = () => setFilters({ ...tempFilters });

//     // filters (apply only when Submit clicked)
//     const filteredByForm = useMemo(() => {
//         let data = [...ALL_DATA];
//         if (filters.date) data = data.filter((r) => r.date === filters.date);
//         if (filters.game) data = data.filter((r) => r.game === filters.game);
//         if (filters.session) data = data.filter((r) => r.session === filters.session);
//         if (filters.gameType && filters.gameType !== "All") data = data.filter((r) => r.gameType === filters.gameType);
//         if (filters.percent && !Number.isNaN(Number(filters.percent))) {
//             const min = Number(filters.percent);
//             data = data.filter((r) => r.profit >= min);
//         }
//         return data;
//     }, [ALL_DATA, filters]);

//     // search (live) on top of filteredByForm
//     const searchedRows = useMemo(() => {
//         if (!searchQuery.trim()) return filteredByForm;
//         const q = searchQuery.toLowerCase();
//         return filteredByForm.filter((row) =>
//             [
//                 row.digit,
//                 row.singleDigit,
//                 row.singleDigitAmt,
//                 row.jodiDigit,
//                 row.jodiDigitAmt,
//                 row.singlePana,
//                 row.doublePana,
//                 row.triplePana,
//                 row.halfSangam,
//                 row.fullSangam,
//                 row.game,
//                 row.session,
//                 row.gameType,
//             ]
//                 .map(String)
//                 .some((v) => v.toLowerCase().includes(q))
//         );
//     }, [filteredByForm, searchQuery]);

//     // sort
//     const filteredSortedRows = useMemo(() => {
//         if (!sortConfig) return searchedRows;
//         const { key, direction } = sortConfig;
//         const arr = [...searchedRows].sort((a, b) => {
//             const A = a[key];
//             const B = b[key];
//             if (typeof A === "number" && typeof B === "number") {
//                 return direction === "asc" ? A - B : B - A;
//             }
//             return direction === "asc"
//                 ? String(A).localeCompare(String(B), undefined, { numeric: true })
//                 : String(B).localeCompare(String(A), undefined, { numeric: true });
//         });
//         return arr;
//     }, [searchedRows, sortConfig]);

//     // reset page on change
//     useEffect(() => setCurrentPage_state({ oc_cutting: 1 }), [filters, searchQuery, limit]);

//     const totalPages = Math.max(1, Math.ceil(filteredSortedRows.length / limit));
//     useEffect(() => {
//         if (currentPage_state.oc_cutting > totalPages) setCurrentPage_state({ oc_cutting: totalPages });
//     }, [totalPages, currentPage_state.oc_cutting]);

//     const startIndex = (currentPage_state.oc_cutting - 1) * limit;
//     const currentRows = filteredSortedRows.slice(startIndex, startIndex + limit);

//     // export dropdown & function — updated to match visible table columns
//     const exportData = (type: string) => {
//         const headers = [
//             "Digit",
//             "SingleDigit",
//             "JodiDigit",
//             "SinglePana",
//             "DoublePana",
//             "TriplePana",
//             "SP",
//             "DP",
//             "TP",
//             "HalfSangam",
//             "FullSangam",
//             "Game",
//             "Session",
//             "GameType",
//             "Date",
//             "Amount",
//         ];
//         const rows = filteredSortedRows.map((r) => [
//             r.digit,
//             String(r.singleDigit),
//             String(r.jodiDigit),
//             String(r.singlePana),
//             String(r.doublePana),
//             String(r.triplePana),
//             String(r.sp),
//             String(r.dp),
//             String(r.tp),
//             String(r.halfSangam),
//             String(r.fullSangam),
//             r.game,
//             r.session,
//             r.gameType,
//             r.date,
//             String(r.amount),
//         ]);
//         try {
//             exportDataUtil(type as any, headers, rows, "oc_cutting");
//         } catch (e) {

//             // fallback CSV
//             const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
//             const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//             const url = URL.createObjectURL(blob);
//             const a = document.createElement("a");
//             a.href = url;
//             a.download = "oc_cutting.csv";
//             document.body.appendChild(a);
//             a.click();
//             a.remove();
//             URL.revokeObjectURL(url);
//         }
//         setExportDropdownOpen(false);
//     };

//     useEffect(() => {
//         function handleClickOutside(e: MouseEvent) {
//             if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//         }
//         if (exportDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, [exportDropdownOpen]);

//     // totals for header row (sums over ALL_DATA)
//     const totals = useMemo(() => {
//         return {
//             singleDigit: ALL_DATA.reduce((s, r) => s + r.singleDigit, 0),
//             jodiDigit: ALL_DATA.reduce((s, r) => s + r.jodiDigit, 0),
//             singlePana: ALL_DATA.reduce((s, r) => s + r.singlePana, 0),
//             doublePana: ALL_DATA.reduce((s, r) => s + r.doublePana, 0),
//             triplePana: ALL_DATA.reduce((s, r) => s + r.triplePana, 0),
//             sp: ALL_DATA.reduce((s, r) => s + r.sp, 0),
//             dp: ALL_DATA.reduce((s, r) => s + r.dp, 0),
//             tp: ALL_DATA.reduce((s, r) => s + r.tp, 0),
//             halfSangam: ALL_DATA.reduce((s, r) => s + r.halfSangam, 0),
//             fullSangam: ALL_DATA.reduce((s, r) => s + r.fullSangam, 0),
//         };
//     }, [ALL_DATA]);

//     // === totalAmount based on FILTERS (filteredByForm) ===
//     const totalAmount = useMemo(() => filteredByForm.reduce((s, r) => s + (r.amount || 0), 0), [filteredByForm]);

//     return (
//         <main className="space-y-4">
//             {/* Filter row */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="grid md:grid-cols-4 grid-cols-1 gap-3 items-end">
//                     <div>
//                         <label className="text-sm font-medium block">Date</label>
//                         <input
//                             type="date"
//                             value={tempFilters.date}
//                             onChange={(e) => setTempFilters({ ...tempFilters, date: e.target.value })}
//                             className="border rounded w-full px-3 py-2 text-sm"
//                             max={new Date().toISOString().split("T")[0]}
//                         />
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Game</label>
//                         <select value={tempFilters.game} onChange={(e) => setTempFilters({ ...tempFilters, game: e.target.value })} className="border rounded w-full px-3 py-2 text-sm">
//                             <option value="">Select an option</option>
//                             {games.map((g, i) => (
//                                 <option key={i} value={g}>
//                                     {g}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div>
//                         <label className="text-sm font-medium block">Session</label>
//                         <select value={tempFilters.session} onChange={(e) => setTempFilters({ ...tempFilters, session: e.target.value as Row["session"] })} className="border rounded w-full px-3 py-2 text-sm">
//                             <option value="">Select Session</option>
//                             {sessions.map((s) => (
//                                 <option key={s} value={s}>
//                                     {s}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div className="flex gap-2 justify-end">
//                         <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
//                             Submit
//                         </button>
//                         {/* Reset intentionally removed */}
//                     </div>
//                 </div>
//             </section>

//             {/* Totals & actions */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
//                     <div className="text-sm text-gray-700">
//                         Date: {filters.date || "—"} , Market: {filters.game || "—"} , Session: {filters.session || "—"}
//                     </div>

//                     <div className="text-right">
//                         <div className="text-sm text-gray-600">Total Amount (based on applied filters)</div>
//                         <div className="text-xl font-semibold text-blue-600">₹{totalAmount.toLocaleString()}</div>
//                     </div>
//                 </div>
//             </section>

//             {/* Table area */}
//             <section className="bg-white rounded-xl shadow p-4">
//                 <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-4">
//                     <div className="flex items-center gap-2">
//                         <label className="text-sm">Show</label>
//                         <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
//                             {options.map((value, index) => (
//                                 <option key={index} value={value.option}>
//                                     {value.option}
//                                 </option>
//                             ))}
//                         </select>
//                         <span className="text-sm">entries</span>
//                     </div>

//                     <div className="flex items-center gap-3">
//                         <div className="flex items-center gap-2">
//                             <label className="text-sm">Search:</label>
//                             <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="border rounded px-2 py-1 text-sm" />
//                         </div>

//                         {/* Export dropdown */}
//                         <div className="relative" ref={exportDropdownRef}>
//                             <button onClick={() => setExportDropdownOpen(!exportDropdownOpen)} className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition">
//                                 Export
//                             </button>
//                             {exportDropdownOpen && (
//                                 <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                                     {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                                         <button key={opt} onClick={() => exportData(opt.toLowerCase())} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
//                                             {opt}
//                                         </button>
//                                     ))}
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 <div className="overflow-x-auto">
//                     <table className="w-full border-collapse text-sm">
//                         <thead>
//                             <tr className="bg-gray-100">
//                                 <th className="border px-3 py-2 text-left">S. No.</th>
//                                 <th className="border px-3 py-2 text-left">Digit</th>

//                                 <th className="border px-3 py-2 text-left">Single Digit</th>
//                                 <th className="border px-3 py-2 text-left">Jodi Digit</th>

//                                 <th className="border px-3 py-2 text-left">Single Pana</th>
//                                 <th className="border px-3 py-2 text-left">Double Pana</th>
//                                 <th className="border px-3 py-2 text-left">Triple Pana</th>

//                                 <th className="border px-3 py-2 text-left">SP</th>
//                                 <th className="border px-3 py-2 text-left">DP</th>
//                                 <th className="border px-3 py-2 text-left">TP</th>

//                                 <th className="border px-3 py-2 text-left">Half Sangam</th>
//                                 <th className="border px-3 py-2 text-left">Full Sangam</th>

//                                 <th className="border px-3 py-2 text-left">Game</th>
//                                 <th className="border px-3 py-2 text-left">Session</th>
//                                 <th className="border px-3 py-2 text-left">Game Type</th>
//                                 <th className="border px-3 py-2 text-left">Date</th>
//                                 <th className="border px-3 py-2 text-left">Amount</th>
//                             </tr>

//                             {/* Totals row */}
//                             <tr className="bg-white">
//                                 <th className="border px-3 py-2 text-left"></th>
//                                 <th className="border px-3 py-2 text-left">Total -</th>

//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.singleDigit.toLocaleString()}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.jodiDigit.toLocaleString()}</th>

//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.singlePana}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.doublePana}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.triplePana}</th>

//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.sp}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.dp}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.tp}</th>

//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.halfSangam}</th>
//                                 <th className="border px-3 py-2 text-left text-blue-600">{totals.fullSangam}</th>

//                                 <th className="border px-3 py-2 text-left"></th>
//                                 <th className="border px-3 py-2 text-left"></th>
//                                 <th className="border px-3 py-2 text-left"></th>
//                                 <th className="border px-3 py-2 text-left"></th>
//                                 <th className="border px-3 py-2 text-left"></th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {currentRows.map((row, idx) => (
//                                 <tr key={row.id} className="hover:bg-gray-50">
//                                     <td className="border px-3 py-2">{startIndex + idx + 1}</td>
//                                     <td className="border px-3 py-2 font-medium">{row.digit}</td>

//                                     <td className="border px-3 py-2 text-blue-600">{row.singleDigit.toLocaleString()}</td>
//                                     <td className="border px-3 py-2 text-blue-600">{row.jodiDigit.toLocaleString()}</td>

//                                     <td className="border px-3 py-2">{row.singlePana}</td>
//                                     <td className="border px-3 py-2">{row.doublePana}</td>
//                                     <td className="border px-3 py-2">{row.triplePana}</td>

//                                     <td className="border px-3 py-2">{row.sp}</td>
//                                     <td className="border px-3 py-2">{row.dp}</td>
//                                     <td className="border px-3 py-2">{row.tp}</td>

//                                     <td className="border px-3 py-2">{row.halfSangam}</td>
//                                     <td className="border px-3 py-2">{row.fullSangam}</td>

//                                     <td className="border px-3 py-2">{row.game}</td>
//                                     <td className="border px-3 py-2">{row.session}</td>
//                                     <td className="border px-3 py-2">{row.gameType}</td>
//                                     <td className="border px-3 py-2">{row.date}</td>
//                                     <td className="border px-3 py-2">{row.amount.toLocaleString()}</td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Pagination */}
//                 {filteredSortedRows.length > limit && (
//                     <div className="mt-4">
//                         <Pagination
//                             recordsFiltered={filteredSortedRows.length}
//                             limit={limit}
//                             totalPages={totalPages}
//                             currentPage_state={currentPage_state.oc_cutting}
//                             property_name="oc_cutting"
//                             setCurrentPage_state={setCurrentPage_state}
//                         />
//                     </div>
//                 )}
//             </section>

//             {filteredSortedRows.length === 0 && <section className="bg-white rounded-xl shadow p-6 text-center text-sm text-gray-600">No rows match your filters/search.</section>}
//         </main>
//     );
// };

// export default Oc_cutting;
