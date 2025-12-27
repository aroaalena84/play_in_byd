import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import React, { useEffect, useState } from "react";
import { gameTypes_for_galidisswar } from "../../utils/otherFix_values";
import Jodi_digit_number from "../../utils/jodi_digit_number";

const Galidisswar_sell_report: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(false);


  //  const today = new Date().toISOString().split("T")[0];
  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: new Date().toISOString().split('T')[0],
    selected_gameDB_id: 'all',
    selected_gameType: 'all',
    data: {},
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const fetchData_obj = {
    firstTime_fetch_data: async () => {
      try {
        const response = await axiosHandle.get('admin/get-galidisswar-game-list', 'galidisswar sell report', '3');
        setCompleteData_state((prev: any) => ({
          ...prev,
          games_name: response?.gamesName || []
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      }
    },

    get_sell_report_data: async () => {
      const {
        selected_gameDB_id,
        selected_date,
        selected_gameType,
      } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      // if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      // if (!selected_gameType) {
      //   errors.selected_gameType = "game type is required";
      // }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }
      try {
        setCustomLoader_state(true)
        const response = await axiosHandle.post(
          'admin/get-galidisswar-sell-report',
          {
            gameDB_id: selected_gameDB_id,
            predictionDate: selected_date,
            gameType: selected_gameType,
            accessing: '3'
          },
          'galidisswar sell report'
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: response?.data || {},
        }));
      } catch (err) {
        console.error("Failed to fetch", err);
      } finally {
        setCustomLoader_state(false)
      }
    },
  };

  const getPoints = (digit: string, type: string) => {
    let finded = completeData_state?.data[type]?.find((v: any) => v.digit === digit)?.points || 0
    return finded
  }

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, []);

  const JodiDigitTable = () => {
    const jodiDigits = Jodi_digit_number(); // ['00', '01', ..., '99']

    const chunked = [];
    for (let i = 0; i < jodiDigits.length; i += 10) {
      chunked.push(jodiDigits.slice(i, i + 10));
    }
    return chunked
  }
  return (
    <main className="mx-auto space-y-6 p-4">
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report(JP)</h2>
        <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">

          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={completeData_state?.selected_date}
              className="border rounded px-2 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
            />
            {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
          </div>

          {/* Game Name */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}>
              <option value="all">All Games</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>{game.game_name}</option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</span>}
          </div>

          {/* Game Type */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Type</label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}>
              <option value="all">All Type</option>
              {gameTypes_for_galidisswar.map((v, i) => (
                <option key={i} value={v}>{v}</option>
              ))}
            </select>
            {formErrors.selected_gameType && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</span>}
          </div>

          <button
            onClick={fetchData_obj.get_sell_report_data}
            disabled={customLoader_state}
            className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-4 py-1.5 transition
              ${customLoader_state ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'}
            `}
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

      {/* Report Table */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        {completeData_state?.data?.group_jodi?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
          <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Group Jodi</h1>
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
                    <td className="border border-black px-2 py-1 font-medium">Point</td>
                    {row.map((digit, i) => {
                      const points = getPoints(String(digit), 'group_jodi');
                      const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

                      return (
                        <td key={i} className="border border-black px-2 py-1">
                          <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                            {points}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </section>}

        {completeData_state?.data?.red_bracket?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
          <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Red Bracket</h1>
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
                    <td className="border border-black px-2 py-1 font-medium">Point</td>
                    {row.map((digit, i) => {
                      const points = getPoints(String(digit), 'red_bracket');
                      const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

                      return (
                        <td key={i} className="border border-black px-2 py-1">
                          <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                            {points}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </section>}

        {completeData_state?.data?.jodi_digit?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
          <h1 className="text-center text-pink-600 font-semibold text-lg mb-2"> {completeData_state.selected_gameType} Report</h1>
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
                    <td className="border border-black px-2 py-1 font-medium">Point</td>
                    {row.map((digit, i) => {
                      const points = getPoints(String(digit), 'jodi_digit');
                      const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

                      return (
                        <td key={i} className="border border-black px-2 py-1">
                          <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
                            {points}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </section>}
      </section>
    </main >
  );
};

export default Galidisswar_sell_report;
