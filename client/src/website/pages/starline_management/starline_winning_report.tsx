import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";

const Starline_winning_report: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    submit: false,
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: new Date().toISOString().split('T')[0],
    selected_gameDB_id: '',
    data: [],
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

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
    // firstTime_fetch_data: async () => {
    //   try {
    //     const response = await axiosHandle.get('admin/get-starline-game-list', 'starline winning report', '2');
    //     setCompleteData_state((prev: any) => ({
    //       ...prev,
    //       games_name: response?.gamesName || [],
    //     }));
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   }
    // },

    firstTime_fetch_data:async () => {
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

    get_decleare_data: async () => {
      const {
        selected_gameDB_id,
        selected_date,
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

      setCustomLoader_state((prev) => ({
        ...prev,
        submit: true
      }));

      try {
        const response = await axiosHandle.post(
          'admin/get-starline-winning-report',
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: '10-7'
          },
          'starline winning report'
        );

        if (response?.success) {
          setCompleteData_state((prev: any) => ({
            ...prev,
            data: response?.getResultHistory
          }));
        } else {
          console.warn("Save failed:", response?.msg || "Unknown error");
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          submit: false
        }));
      }
    },
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, []);

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, [completeData_state?.select_result_date]);

  return (
    <main className="mx-auto space-y-6 p-4 ">
      {/* Select Game Section */}
      <section className="bg-white rounded-xl p-4 md:p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-semibold text-gray-800">Starline Winning </h2>
        <div className="flex flex-wrap gap-4 items-end mb-2">
          {/* Date */}
          <div className="flex flex-col w-full sm:w-52 relative mt-4">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={completeData_state.selected_date}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_date: e.target.value,
                }))
              }
            />
            {formErrors.selected_date && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">{formErrors.selected_date}</span>
            )}
          </div>

          {/* Game Name */}
          <div className="flex flex-col w-full sm:w-52 relative mt-4">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
            <select
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameDB_id: e.target.value,
                  is_declare_show: false,
                }))
              }
            >
              <option value="">Select Name</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">{formErrors.selected_gameDB_id}</span>
            )}
          </div>

          {/* submit Button */}
          <div className="flex flex-col w-full mt-4 sm:w-auto">
            <button
              onClick={fetchData_obj.get_decleare_data}
              disabled={customLoader_state.submit}
              className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                ${customLoader_state.submit
                  ? 'bg-blue-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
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
                'Submit'
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Game Result History Section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-lg">Winning History List</h3>

        <div className="overflow-x-auto mt-4">
          <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 w-8">#</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">User Name</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Game Name</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Game Type</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Pana</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Digit</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Points</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[120px]">Amount</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[150px]">Tx Req Number</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[80px]">Bid Tx Id</th>
              </tr>
            </thead>
            <tbody>
              {completeData_state?.data?.length > 0 ? (
                completeData_state.data.map((item: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{index + 1}</td>
                    <td className="px-3 py-2 border-gray-200 border text-blue-500">
                      <a href={`/dashboard/view-user/${item.userDB_id}`} className="hover:underline">
                        {item?.user_name || '-'}
                      </a>
                    </td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.game_name || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.pana || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.digits || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.digit || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.points || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.winning_points || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.tx_request_number || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.bid_tx_id || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="px-3 py-4 text-center text-gray-500">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>
    </main >
  );
}

export default Starline_winning_report;