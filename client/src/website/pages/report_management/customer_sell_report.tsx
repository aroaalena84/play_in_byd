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

const Customer_sell_report: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(false);
  const [gameNames, setGameNames] = useState<any[]>([]);
  const [apiData, setApiData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState("");

  const [completeData_state, setCompleteData_state] = useState<any>({
    selected_date: new Date().toISOString().split("T")[0],
    selected_gameDB_id: "",
    selected_gameType: "all",
    session: "Open",
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const parseTime = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    if (period === 'PM' && hour !== 12) {
      hour += 12;
    } else if (period === 'AM' && hour === 12) {
      hour = 0;
    }
    return hour * 60 + minute;
  };

  // Fetch game list
  const gameList = async () => {
    try {
      const response = await axiosHandle.post(
        'admin/game-name-list-grid-data', 
        {accessing:"4-1"}, 
        'game names'
      );

      if (response && response.success) {
        const sortedData = [...response.data].sort((a: Game, b: Game) => {
          const timeA = parseTime(a.open_time);
          const timeB = parseTime(b.open_time);
          if (timeA === timeB) {
            return a.game_name.localeCompare(b.game_name);
          }
          return timeA - timeB;
        });
        setGameNames(sortedData || []);
      }
    } catch (err) {
      console.log("error in getGameList", err);
    }
  };

  // Fetch data from OC Cutting API
  const get_sell_report_data = async () => {
    const {
      selected_gameDB_id,
      selected_date,
      session,
    } = completeData_state;

    const errors: { [key: string]: string } = {};
    if (!selected_date) errors.selected_date = "Date is required";
    if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    } else {
      setFormErrors({});
    }

    setCustomLoader_state(true);
    setError("");

    try {
      const payload = {
        date: selected_date,
        gameDB_id: selected_gameDB_id,
        session: session,
      };

      const response = await axiosHandle.post(
        "admin/bookie/oc-cutting-data",
        payload,
        "Customer Sell Report"
      );

      if (response.success) {
        setApiData(response.data);
      } else {
        setError(response.message || "Failed to fetch data");
        setApiData(null);
      }
    } catch (err: any) {
      console.error("Error fetching data:", err);
      setError("Error fetching data from server");
      setApiData(null);
    } finally {
      setCustomLoader_state(false);
    }
  };

  // Helper functions for digit generation (same as before)
  const Single_digit_number = () => {
    return Array.from({ length: 10 }, (_, i) => String(i));
  };

  const Jodi_digit_number = () => {
    const arr: string[] = [];
    for (let i = 0; i < 100; i++) {
      arr.push(i.toString().padStart(2, "0"));
    }
    return arr;
  };

  const Tripple_pana_number = () => {
    const arr: string[] = [];
    for (let i = 0; i <= 9; i++) {
      arr.push(i.toString().repeat(3));
    }
    return arr;
  };

  const Single_pana_number: { [key: string]: string[] } = {
    "A": ["012", "123", "234", "345", "456", "567", "678", "789", "890", "901"],
    "B": ["013", "124", "235", "346", "457", "568", "679", "780", "891", "902"],
    "C": ["014", "125", "236", "347", "458", "569", "670", "781", "892", "903"],
  };

  const Double_pana_numbers: { [key: string]: string[] } = {
    "X": ["112", "113", "114", "115", "116", "117", "118", "119"],
    "Y": ["221", "223", "224", "225", "226", "227", "228", "229"],
    "Z": ["331", "332", "334", "335", "336", "337", "338", "339"],
  };

  // Helper to get points from API data
type ValidGameKeys = Exclude<keyof ApiResponse, "grandTotal">;

const getPoints = (digit: string, gameType: ValidGameKeys) => {
    if (!apiData || !apiData[gameType]) return 0;
    const found = apiData[gameType].digits.find((d: DigitData) => d.digit === digit);
    return found ? found.amount : 0;
  };

  // Jodi Digit table chunks
  const JodiDigitTable = () => {
    const jodiDigits = Jodi_digit_number();
    const chunked: string[][] = [];
    for (let i = 0; i < jodiDigits.length; i += 10) {
      chunked.push(jodiDigits.slice(i, i + 10));
    }
    return chunked;
  };

  useEffect(() => {
    gameList();
  }, []);

  // Get current game name for display
  const getCurrentGameName = () => {
    if (!completeData_state.selected_gameDB_id) return "-";
    const game = gameNames.find((g) => g._id === completeData_state.selected_gameDB_id);
    return game ? game.game_name : "-";
  };

  return (
    <main className="mx-auto space-y-6">
      {/* Filter Section - Keep original Customer Sell Report UI */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report</h2>
        <div className="flex flex-wrap items-start space-y-5">
          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              className="border rounded px-2 py-1 text-sm"
              value={completeData_state.selected_date}
              max={new Date().toISOString().split("T")[0]}
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
            />
            {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
          </div>

          {/* Game Name */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}
              value={completeData_state.selected_gameDB_id}
            >
              <option value="">Select Name</option>
              {gameNames.map((game: any) => (
                <option key={game._id} value={game._id}>{game.game_name}</option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</span>}
          </div>

          {/* Game Type - Keep but use OC Cutting data */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Type</label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}
              value={completeData_state.selected_gameType}
            >
              <option value="all">All Type</option>
              <option value="Single Digit">Single Digit</option>
              <option value="Jodi Digit">Jodi Digit</option>
              <option value="Single Pana">Single Pana</option>
              <option value="Double Pana">Double Pana</option>
              <option value="Triple Pana">Triple Pana</option>
              <option value="Half Sangam">Half Sangam</option>
              <option value="Full Sangam">Full Sangam</option>
            </select>
          </div>

          {/* Session */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Session</label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, session: e.target.value }))}
              value={completeData_state.session}
            >
              <option value="Open">Open Market</option>
              <option value="Close">Close Market</option>
            </select>
          </div>

          <button
            onClick={get_sell_report_data}
            disabled={customLoader_state}
            className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-4 py-1.5 transition
              ${customLoader_state ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'}`}
          >
            {customLoader_state ? (
              <span className="flex items-center gap-1">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                Loading...
              </span>
            ) : (
              'Submit'
            )}
          </button>
        </div>
      </section>

      {/* Error Display */}
      {error && (
        <section className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </section>
      )}

      {/* Applied Filters Display */}
      {apiData && (
        <section className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="text-sm text-gray-700">
              Date: {completeData_state.selected_date || "—"} , 
              Market: {getCurrentGameName()} , 
              Session: {completeData_state.session || "—"}
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Grand Total Amount</div>
              <div className="text-xl font-bold text-blue-600">
                {apiData.grandTotal?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) || '0'}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Report Tables - Keep original Customer Sell Report UI but use OC Cutting data */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        {customLoader_state ? (
          <div className="text-center py-8">
            <div className="text-lg text-gray-600">Loading data...</div>
          </div>
        ) : apiData ? (
          <>
            {/* Single Digit */}
            {apiData.singleDigit.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Single Digit - Total: {apiData.singleDigit.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                <div className="overflow-x-auto">
                  <table className="w-full border border-black border-collapse text-center">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-black px-2 py-1">Digit</th>
                        {Single_digit_number().map((digit, i) => (
                          <th key={i} className="border border-black px-2 py-1">{digit}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-black px-2 py-1 font-medium">Amount</td>
                        {Single_digit_number().map((digit, i) => {
                          const amount = getPoints(String(digit), 'singleDigit');
                          const badgeColor = amount === 0 ? 'bg-pink-500' : 'bg-blue-500';

                          return (
                            <td key={i} className="border border-black px-2 py-1">
                              <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                                {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Jodi Digit */}
            {apiData.jodiDigit.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Jodi Digit - Total: {apiData.jodiDigit.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                {JodiDigitTable().map((row, rowIndex) => (
                  <div key={rowIndex} className="overflow-x-auto">
                    <table className="w-full border border-black border-collapse text-center mb-4">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black px-2 py-1">Digit</th>
                          {row.map((digit, i) => (
                            <th key={i} className="border border-black px-2 py-1">{digit}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-black px-2 py-1 font-medium">Amount</td>
                          {row.map((digit, i) => {
                            const amount = getPoints(String(digit), 'jodiDigit');
                            const badgeColor = amount === 0 ? 'bg-pink-500' : 'bg-blue-500';

                            return (
                              <td key={i} className="border border-black px-2 py-1">
                                <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                                  {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}
              </section>
            )}

            {/* Single Pana */}
            {apiData.singlePana.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Single Pana - Total: {apiData.singlePana.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                {Object.entries(Single_pana_number).map(([_, digits], rowIndex) => (
                  <div key={rowIndex} className="overflow-x-auto">
                    <table className="w-full border border-black border-collapse text-center mb-4">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black px-2 py-1">Digit</th>
                          {digits.map((digit, i) => (
                            <th key={i} className="border border-black px-2 py-1">{digit}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-black px-2 py-1 font-medium">Amount</td>
                          {digits.map((digit, i) => {
                            const amount = getPoints(String(digit), 'singlePana');
                            const badgeColor = amount === 0 ? 'bg-pink-500' : 'bg-blue-500';

                            return (
                              <td key={i} className="border border-black px-2 py-1">
                                <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                                  {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}
              </section>
            )}

            {/* Double Pana */}
            {apiData.doublePana.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Double Pana - Total: {apiData.doublePana.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                {Object.entries(Double_pana_numbers).map(([_, digits], rowIndex) => (
                  <div key={rowIndex} className="overflow-x-auto">
                    <table className="w-full border border-black border-collapse text-center mb-4">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black px-2 py-1">Digit</th>
                          {digits.map((digit, i) => (
                            <th key={i} className="border border-black px-2 py-1">{digit}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-black px-2 py-1 font-medium">Amount</td>
                          {digits.map((digit, i) => {
                            const amount = getPoints(String(digit), 'doublePana');
                            const badgeColor = amount === 0 ? 'bg-pink-500' : 'bg-blue-500';

                            return (
                              <td key={i} className="border border-black px-2 py-1">
                                <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                                  {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}
              </section>
            )}

            {/* Triple Pana */}
            {apiData.triplePana.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Triple Pana - Total: {apiData.triplePana.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                <div className="overflow-x-auto">
                  <table className="w-full border border-black border-collapse text-center">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-black px-2 py-1">Digit</th>
                        {Tripple_pana_number().map((digit, i) => (
                          <th key={i} className="border border-black px-2 py-1">{digit}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-black px-2 py-1 font-medium">Amount</td>
                        {Tripple_pana_number().map((digit, i) => {
                          const amount = getPoints(String(digit), 'triplePana');
                          const badgeColor = amount === 0 ? 'bg-pink-500' : 'bg-blue-500';

                          return (
                            <td key={i} className="border border-black px-2 py-1">
                              <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                                {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Half Sangam */}
            {apiData.halfSangam.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Half Sangam - Total: {apiData.halfSangam.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                <div className="overflow-x-auto space-y-4">
                  {apiData.halfSangam.digits.map((digitData: DigitData, i: number) => (
                    <table key={i} className="min-w-[400px] w-full border border-black border-collapse text-center">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black px-2 py-1">Digit</th>
                          <th className="border border-black px-2 py-1">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-black px-2 py-1">{digitData.digit}</td>
                          <td className="border border-black px-2 py-1">
                            <span className="bg-blue-500 text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center">
                              {digitData.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ))}
                </div>
              </section>
            )}

            {/* Full Sangam */}
            {apiData.fullSangam.digits.length > 0 && (
              <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
                <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">
                  Full Sangam - Total: {apiData.fullSangam.total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </h1>
                <div className="overflow-x-auto space-y-4">
                  {apiData.fullSangam.digits.map((digitData: DigitData, i: number) => (
                    <table key={i} className="min-w-[400px] w-full border border-black border-collapse text-center">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black px-2 py-1">Digit</th>
                          <th className="border border-black px-2 py-1">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-black px-2 py-1">{digitData.digit}</td>
                          <td className="border border-black px-2 py-1">
                            <span className="bg-blue-500 text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center">
                              {digitData.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {completeData_state.selected_gameDB_id
              ? "No data available for the selected filters"
              : "Please select a game to view data"}
          </div>
        )}
      </section>
    </main>
  );
};

export default Customer_sell_report;

















// import React, { useEffect, useState } from "react";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
// // Static version of Customer_sell_report
// // - No network requests
// // - Data changes according to selected date (from the `STATIC_DATASET` object)
// // - Self-contained helper utilities are included below so you can drop this file into a React app

// // type Game = { _id: string; game_name: string };

// // --- Helper utilities (lightweight versions of your original utils) ---
// const getTodayStr = () => new Date().toISOString().split("T")[0];

// const Single_digit_number = () => {
//   return Array.from({ length: 10 }, (_, i) => String(i)); // ['0'..'9']
// };

// const Jodi_digit_number = () => {
//   const arr: string[] = [];
//   for (let i = 0; i < 100; i++) {
//     arr.push(i.toString().padStart(2, "0"));
//   }
//   return arr;
// };

// const Tripple_pana_number = () => {
//   // For practicality in demo, we return only a subset (000..029)
//   const arr: string[] = [];
//   for (let i = 0; i < 30; i++) arr.push(i.toString().padStart(3, "0"));
//   return arr;
// };

// const Single_pana_number: { [key: string]: string[] } = {
//   "A": ["012", "123", "234"],
//   "B": ["345", "456", "567"],
// };

// const Double_pana_numbers: { [key: string]: string[] } = {
//   "X": ["12", "23", "34"],
//   "Y": ["45", "56", "67"],
// };

// // Prepare two example dates: today and yesterday
// const TODAY = getTodayStr();
// const YESTERDAY = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split("T")[0];

// const STATIC_DATASET: { [date: string]: any } = {
//   [TODAY]: {
//     single_digit: Single_digit_number().map((d, i) => ({ digit: d, points: i % 3 === 0 ? 0 : (i + 1) * 10 })),
//     jodi_digit: Jodi_digit_number().slice(0, 20).map((d, i) => ({ digit: d, points: i % 4 === 0 ? 0 : (i + 1) * 5 })),
//     group_jodi: Jodi_digit_number().slice(0, 20).map((d, i) => ({ digit: d, points: (i + 1) * 2 })),
//     red_bracket: Jodi_digit_number().slice(20, 40).map((d, i) => ({ digit: d, points: (i + 1) * 3 })),
//     single_pana: Object.values(Single_pana_number).flat().map((d, i) => ({ digit: d, points: (i + 1) * 7 })),
//     double_pana: Object.values(Double_pana_numbers).flat().map((d, i) => ({ digit: d, points: (i + 1) * 6 })),
//     triple_pana: Tripple_pana_number().map((d, i) => ({ digit: d, points: (i + 1) * 4 })),
//     half_sangam: [
//       { open_digit: "1", open_pana: "012", points: 50 },
//       { close_digit: "9", close_pana: "567", points: 20 },
//     ],
//     full_sangam: [
//       { open_pana: "123", close_pana: "456", points: 120 },
//     ],
//   },

//   [YESTERDAY]: {
//     single_digit: Single_digit_number().map((d, i) => ({ digit: d, points: i % 2 === 0 ? (i + 2) * 3 : 0 })),
//     jodi_digit: Jodi_digit_number().slice(0, 10).map((d, i) => ({ digit: d, points: (i + 1) * 2 })),
//     group_jodi: Jodi_digit_number().slice(10, 20).map((d, i) => ({ digit: d, points: (i + 1) * 3 })),
//     red_bracket: [],
//     single_pana: Object.values(Single_pana_number).flat().map((d) => ({ digit: d, points: 0 })),
//     double_pana: [],
//     triple_pana: Tripple_pana_number().slice(0, 10).map((d, i) => ({ digit: d, points: (i + 1) * 10 })),
//     half_sangam: [],
//     full_sangam: [],
//   },
// };

// interface Game {
//   _id: string;
//   game_name: string;
//   open_time: string;
//   close_time: string;
//   status: number;
//   gameDB_id: string;
//   market_status: number;
// }


// // --- Component ---
// const Customer_sell_report: React.FC = () => {

//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   // const [gameNames, setgameNames] = useState<any[]>([]);

//   const [customLoader_state, setCustomLoader_state] = useState(false);

//   const [completeData_state, setCompleteData_state] = useState<any>({
//     games_name: [],
//     selected_date: getTodayStr(),
//     selected_gameDB_id: "",
//     selected_gameType: "",
//     session: "",
//     data: {},
//   });


//     const parseTime = (timeStr: string): number => {
//     const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
//     if (!match) return 0;
//     let hour = parseInt(match[1]);
//     const minute = parseInt(match[2]);
//     const period = match[3];
//     if (period === 'PM' && hour !== 12) {
//       hour += 12;
//     } else if (period === 'AM' && hour === 12) {
//       hour = 0;
//     }
//     return hour * 60 + minute;
//   };

//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

//   // Mimics firstTime_fetch_data: load available games from static list
//   // const firstTime_fetch_data = () => {
//   //   setCompleteData_state((prev: any) => ({ ...prev, games_name: STATIC_GAMES }));
//   // };

//   const gameList = async () => {

//  try {
//       // const resp = await axiosHandle.get(
//       //   "admin/get-game-list",
//       //   "Winning Prediction",
//       //   "5"
//       // );
//       // setgameNames(resp.gamesName);
//       // console.log("resp from getGameList", resp.gamesName);
//       const response = await axiosHandle.post('admin/game-name-list-grid-data', { },
//         'game names');
 
//       if (response && response.success) {
//         // Frontend sorting by open_time (ascending), then by game_name (ascending)
//         const sortedData = [...response.data].sort((a: Game, b: Game) => {
//           const timeA = parseTime(a.open_time);
//           const timeB = parseTime(b.open_time);
//           if (timeA === timeB) {
//             return a.game_name.localeCompare(b.game_name); // Secondary sort by name asc
//           }
//           const dir = 1; // Ascending
//           return dir * (timeA - timeB);
//         });
//         console.log("🚀 ~ getGamesNames ~ sortedData:", sortedData)
        
//               setCompleteData_state((prev: any) => ({
//               ...prev,
//               games_name: sortedData,
//             }));
//             // setgameNames(resp.gamesName);
//           }
//     } catch (err) {
//       console.log("error in getGameList", err);
//     }
//   }


//   // Mimics get_sell_report_data: validate and load data from STATIC_DATASET according to selected_date
//   const get_sell_report_data = async () => {
//     const {
//       selected_gameDB_id,
//       selected_date,
//       // selected_gameType,
//       // session,
//     } = completeData_state;


//     const errors: { [key: string]: string } = {};
//     if (!selected_date) errors.selected_date = "Date is required";
//     if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
//     // if (!selected_gameType) errors.selected_gameType = "game type is required";
//     // if (!session && selected_gameType !== 'Full Sangam' && selected_gameType !== 'Jodi Digit' && selected_gameType !== 'Group Jodi' && selected_gameType !== 'Red Bracket') {
//     //   errors.session = "session is required";
//     // }
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     } else setFormErrors({});

//     setCustomLoader_state(true);

//     // Simulate small delay
//     await new Promise((res) => setTimeout(res, 300));

//     // Pull from STATIC_DATASET; fallback to empty structured data
//     const data = STATIC_DATASET[selected_date] || {};

//     setCompleteData_state((prev: any) => ({ ...prev, data }));

//     setCustomLoader_state(false);
//   };

//   // useEffect(() => {
//   //   firstTime_fetch_data();
//   // }, []);

//   const getPoints = (digit: string, type: string) => {
//     const finded = completeData_state?.data?.[type]?.find((v: any) => String(v.digit) === String(digit))?.points || 0;
//     return finded;
//   };

//   const JodiDigitTable = () => {
//     const jodiDigits = Jodi_digit_number();
//     const chunked: string[][] = [];
//     for (let i = 0; i < jodiDigits.length; i += 10) chunked.push(jodiDigits.slice(i, i + 10));
//     return chunked;
//   };


//   useEffect(() => {
//     gameList()
//   }, [])

//   return (
//     <main className="mx-auto space-y-6">
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report (Static)</h2>
//         <div className="flex flex-wrap items-start space-y-5">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
//             <input
//               type="date"
//               className="border rounded px-2 py-1 text-sm"
//               value={completeData_state.selected_date}
//               max={getTodayStr()}
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
//             />
//             {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
//           </div>

//           {/* Game Name */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
//             <select
//               className="border rounded px-3 py-1 text-sm"
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}
//               value={completeData_state.selected_gameDB_id}
//             >
//               <option value="">Select Name</option>
//               {completeData_state.games_name.map((game: any) => (
//                 <option key={game._id} value={game._id}>{game.game_name}</option>
//               ))}
//             </select>
//             {formErrors.selected_gameDB_id && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</span>}
//           </div>

//           {/* Game Type */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Game Type</label>
//             <select
//               className="border rounded px-3 py-1 text-sm"
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}
//               value={completeData_state.selected_gameType}
//             >
//               <option value="">Select Game Type</option>
//               <option value="all">All Type</option>
//               <option value="Single Digit">Single Digit</option>
//               <option value="Jodi Digit">Jodi Digit</option>
//               <option value="Group Jodi">Group Jodi</option>
//               <option value="Red Bracket">Red Bracket</option>
//               <option value="Full Sangam">Full Sangam</option>
//               <option value="Close">Close Market</option>
//             </select>
//             {formErrors.selected_gameType && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</span>}
//           </div>

//           {/* Session */}
//           {completeData_state.selected_gameType !== 'Full Sangam' && completeData_state.selected_gameType !== 'Jodi Digit' && completeData_state.selected_gameType !== 'Group Jodi' && completeData_state.selected_gameType !== 'Red Bracket' && (
//             <div className="flex w-full flex-col">
//               <label className="text-sm font-medium text-gray-700 mb-1">Session</label>
//               <select
//                 className="border rounded px-3 py-1 text-sm"
//                 onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, session: e.target.value }))}
//                 value={completeData_state.session}
//               >
//                 <option value="">Select Market</option>
//                 <option value="Open">Open Market</option>
//                 <option value="Close">Close Market</option>
//               </select>
//               {formErrors.session && <span className="text-red-500 text-xs mt-1">{formErrors.session}</span>}
//             </div>
//           )}

//           <button
//             onClick={get_sell_report_data}
//             disabled={customLoader_state}
//             className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-4 py-1.5 transition
//               ${customLoader_state ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'}`}
//           >
//             {customLoader_state ? (
//               <span className="flex items-center gap-1">
//                 <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
//                 </svg>
//                 Loading...
//               </span>
//             ) : (
//               'Submit'
//             )}
//           </button>
//         </div>
//       </section>

//       {/* Report Table (same rendering logic, data comes from completeData_state.data) */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         {completeData_state?.data?.single_digit?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Single Digit</h1>
//             <div className="overflow-x-auto">
//               <table className="w-full border border-black border-collapse text-center">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     <th className="border border-black px-2 py-1">Digit</th>
//                     {Single_digit_number().map((digit, i) => (
//                       <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <tr>
//                     <td className="border border-black px-2 py-1 font-medium">Point</td>
//                     {Single_digit_number().map((digit, i) => {
//                       const points = getPoints(String(digit), 'single_digit');
//                       const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                       return (
//                         <td key={i} className="border border-black px-2 py-1">
//                           <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                             {points}
//                           </span>
//                         </td>
//                       );
//                     })}
//                   </tr>
//                 </tbody>
//               </table>
//             </div>
//           </section>
//         )}

//         {completeData_state?.data?.jodi_digit?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Jodi Digit</h1>
//             {JodiDigitTable().map((row, rowIndex) => (
//               <div key={rowIndex} className="overflow-x-auto">
//                 <table className="w-full border border-black border-collapse text-center mb-4">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Digit</th>
//                       {row.map((digit, i) => (
//                         <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1 font-medium">Point</td>
//                       {row.map((digit, i) => {
//                         const points = getPoints(String(digit), 'jodi_digit');
//                         const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                         return (
//                           <td key={i} className="border border-black px-2 py-1">
//                             <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                               {points}
//                             </span>
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             ))}
//           </section>
//         )}

//         {completeData_state?.data?.group_jodi?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Group Jodi</h1>
//             {JodiDigitTable().map((row, rowIndex) => (
//               <div key={rowIndex} className="overflow-x-auto">
//                 <table className="w-full border border-black border-collapse text-center mb-4">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Digit</th>
//                       {row.map((digit, i) => (
//                         <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1 font-medium">Point</td>
//                       {row.map((digit, i) => {
//                         const points = getPoints(String(digit), 'group_jodi');
//                         const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                         return (
//                           <td key={i} className="border border-black px-2 py-1">
//                             <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                               {points}
//                             </span>
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             ))}
//           </section>
//         )}

//         {completeData_state?.data?.red_bracket?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Red Bracket</h1>
//             {JodiDigitTable().map((row, rowIndex) => (
//               <div key={rowIndex} className="overflow-x-auto">
//                 <table className="w-full border border-black border-collapse text-center mb-4">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Digit</th>
//                       {row.map((digit, i) => (
//                         <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1 font-medium">Point</td>
//                       {row.map((digit, i) => {
//                         const points = getPoints(String(digit), 'red_bracket');
//                         const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                         return (
//                           <td key={i} className="border border-black px-2 py-1">
//                             <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                               {points}
//                             </span>
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             ))}
//           </section>
//         )}

//         {completeData_state?.data?.single_pana?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Single Pana</h1>
//             {Object.entries(Single_pana_number).map((row, rowIndex) => (
//               <div key={rowIndex} className="overflow-x-auto">
//                 <table className="w-full border border-black border-collapse text-center mb-4">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Digit</th>
//                       {row[1].map((digit, i) => (
//                         <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1 font-medium">Point</td>
//                       {row[1].map((digit, i) => {
//                         const points = getPoints(String(digit), 'single_pana');
//                         const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                         return (
//                           <td key={i} className="border border-black px-2 py-1">
//                             <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                               {points}
//                             </span>
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             ))}
//           </section>
//         )}

//         {completeData_state?.data?.double_pana?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Double Pana</h1>
//             {Object.entries(Double_pana_numbers).map((row, rowIndex) => (
//               <div key={rowIndex} className="overflow-x-auto">
//                 <table className="w-full border border-black border-collapse text-center mb-4">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Digit</th>
//                       {row[1].map((digit, i) => (
//                         <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1 font-medium">Point</td>
//                       {row[1].map((digit, i) => {
//                         const points = getPoints(String(digit), 'double_pana');
//                         const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                         return (
//                           <td key={i} className="border border-black px-2 py-1">
//                             <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                               {points}
//                             </span>
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             ))}
//           </section>
//         )}

//         {completeData_state?.data?.triple_pana?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Triple Pana</h1>
//             <div className="overflow-x-auto">
//               <table className="w-full border border-black border-collapse text-center">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     <th className="border border-black px-2 py-1">Digit</th>
//                     {Tripple_pana_number().map((digit, i) => (
//                       <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <tr>
//                     <td className="border border-black px-2 py-1 font-medium">Point</td>
//                     {Tripple_pana_number().map((digit, i) => {
//                       const points = getPoints(String(digit), 'triple_pana');
//                       const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                       return (
//                         <td key={i} className="border border-black px-2 py-1">
//                           <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                             {points}
//                           </span>
//                         </td>
//                       );
//                     })}
//                   </tr>
//                 </tbody>
//               </table>
//             </div>
//           </section>
//         )}

//         {completeData_state?.data?.half_sangam?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Half Sangam</h1>
//             <div className="overflow-x-auto space-y-4">
//               {completeData_state?.data?.half_sangam?.map((v: any, i: number) => (
//                 <table key={i} className="min-w-[400px] w-full border border-black border-collapse text-center">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">{v.open_digit ? 'Open Digit' : 'Close Digit'}</th>
//                       <th className="border border-black px-2 py-1">{v.open_pana ? 'Open Pana' : 'Close Pana'}</th>
//                       <th className="border border-black px-2 py-1">Points</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1">{v.open_digit ? v.open_digit : v.close_digit}</td>
//                       <td className="border border-black px-2 py-1">{v.open_pana ? v.open_pana : v.close_pana}</td>
//                       <td className="border border-black px-2 py-1">
//                         <span className="bg-blue-500 text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center">{v.points}</span>
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>
//               ))}
//             </div>
//           </section>
//         )}

//         {completeData_state?.data?.full_sangam?.length > 0 && (
//           <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//             <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Full Sangam</h1>
//             <div className="overflow-x-auto space-y-4">
//               {completeData_state?.data?.full_sangam?.map((v: any, i: number) => (
//                 <table key={i} className="min-w-[400px] w-full border border-black border-collapse text-center">
//                   <thead>
//                     <tr className="bg-gray-100">
//                       <th className="border border-black px-2 py-1">Open Pana</th>
//                       <th className="border border-black px-2 py-1">Close Pana</th>
//                       <th className="border border-black px-2 py-1">Points</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td className="border border-black px-2 py-1">{v.open_pana}</td>
//                       <td className="border border-black px-2 py-1">{v.close_pana}</td>
//                       <td className="border border-black px-2 py-1"><span className="bg-blue-500 text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center">{v.points}</span></td>
//                     </tr>
//                   </tbody>
//                 </table>
//               ))}
//             </div>
//           </section>
//         )}
//       </section>
//     </main>
//   );
// };

// export default Customer_sell_report;
