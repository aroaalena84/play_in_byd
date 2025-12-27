import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { useEffect, useRef, useState } from "react";
import Select from "react-select";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { PencilLine } from "lucide-react";
// import CustomLoader from "../../components/CustomLoader";
import Swal from "sweetalert2";
import Single_digit_number from "../../utils/single_digit_number";
import Single_pana_number from "../../utils/single_pana_number";
import Double_pana_numbers from "../../utils/double_pana_number";
import Tripple_pana_number from "../../utils/tripple_pana_number";

const Starline_winning_prediction: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(true);

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: new Date().toISOString().split('T')[0],
    selected_gameDB_id: '',
    selected_number: '',
    data: [],
    digits: '',
    total_bid_amount: 0,
    total_winning_points: 0,
    recordsFiltered: 0,
    limit: 10,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [digits_arr_state, setDigits_arr_state] = useState<string[]>([]);

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: '',
    fieldIndex: 0,
    order: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
    winning_prediction: 1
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
    // firstTime_fetch_data: async () => {
    //   try {
    //     const response = await axiosHandle.get('admin/get-starline-game-list', 'Starline Winning Prediction', '2');
    //     setCompleteData_state((prev: any) => ({
    //       ...prev,
    //       games_name: response?.gamesName || []
    //     }));
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   }
    // },


    firstTime_fetch_data : async () => {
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
        selected_date,
        selected_number,
      } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      if (!selected_number) errors.selected_number = "Number is required";
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }

      try {
        setCustomLoader_state(false);
        const response = await axiosHandle.post(
          'admin/get-starline-winner-list',
          {
            ...showEntries_state,
            start,
            gameDB_id: selected_gameDB_id,
            predictionDate: selected_date,
            selected_number,
            accessing: '2'
          },
          'Starline Winning Prediction'
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: response?.data || [],
          total_bid_amount: response?.total_bid_amount,
          total_winning_points: response?.total_winning_points,
          recordsFiltered: response?.recordsFiltered || 0,
          limit: response?.limit || showEntries_state.length
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state(true);
      }
    },

    update_bid_digit: async (bidDB_id: string, currentDigit: string, panaName: string) => {
      let optionsList: string[] = [];

      // Get the digit list based on panaName
      if (panaName === 'Single Digit') {
        optionsList = Single_digit_number().map(String); // ['0', '1', ..., '9']
      } else if (panaName === 'Single Pana') {
        optionsList = Object.values(Single_pana_number).flat();
      } else if (panaName === 'Double Pana') {
        optionsList = Object.values(Double_pana_numbers).flat();
      } else if (panaName === 'Triple Pana') {
        optionsList = Tripple_pana_number(); // ['000', '111', ...]
      } else {
        Swal.fire('Error', `Unknown pana type: ${panaName}`, 'error');
        return;
      }

      // Convert to Swal's required format: { value: label }
      const inputOptions = optionsList.reduce((acc, item) => {
        acc[item] = item;
        return acc;
      }, {} as Record<string, string>);

      // Show dropdown
      const { value: digit } = await Swal.fire({
        title: 'Update Bid Digit',
        input: 'select',
        inputOptions,
        inputValue: currentDigit,
        inputLabel: `Select new digit for ${panaName}`,
        showCancelButton: true,
        confirmButtonText: 'Update',
        cancelButtonText: 'Cancel',
        inputValidator: (value) => {
          if (!value) {
            return 'Please select a digit';
          }
          return null;
        }
      });

      if (digit) {
        try {
          const res = await axiosHandle.post(
            'admin/update-bid-digit',
            { bidDB_id, digit, accessing: '2', collectionName: 'starline_bid_history' },
            'Starline Winning Prediction'
          );

          if (res?.success) {
            Swal.fire('Success', 'Bid digit updated successfully!', 'success');
            fetchData_obj.get_winning_prediction_list_data(currentPage_state.winning_prediction)
          } else {
            Swal.fire('Error', res?.msg || 'Update failed', 'error');
          }
        } catch (err) {
          Swal.fire('Error', 'Server error while updating bid digit.', 'error');
        }
      }
    }
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
    const arr = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, '0'));
    setDigits_arr_state(arr);
  }, []);

  const optionsforPana = digits_arr_state.map((v: string) => ({ value: v, label: v }));

  const orderDir_handler = (index: number) => {
    setShowEntries_state(prev => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1
    }));
  };

  const hasMounted_showEntries = useRef(false);
  const hasMounted_pageChange = useRef(false);

  useEffect(() => {
    if (hasMounted_showEntries.current) {
      fetchData_obj.get_winning_prediction_list_data(currentPage_state.winning_prediction);
    } else {
      hasMounted_showEntries.current = true;
    }
  }, [showEntries_state]);

  useEffect(() => {
    if (hasMounted_pageChange.current) {
      fetchData_obj.get_winning_prediction_list_data(currentPage_state.winning_prediction);
    } else {
      hasMounted_pageChange.current = true;
    }
  }, [currentPage_state]);

  return (
    <main className="mx-auto space-y-6 p-4">
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Startline Winning prediction </h2>
        <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">

          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              className="border rounded px-2 py-1 text-sm"
              value={completeData_state?.selected_date}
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
              <option value="">Select Name</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>{game.game_name}</option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</span>}
          </div>

          {/* Number Fields */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Number</label>
            <Select
              options={optionsforPana}
              placeholder="Select Open Pana..."
              className="text-sm"
              onChange={(e: any) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_number: e.value,
                }))
              }
            />
            {formErrors.selected_number && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_number}
              </span>
            )}
          </div>

          <button
            onClick={() => fetchData_obj.get_winning_prediction_list_data(currentPage_state?.winning_prediction)}
            className="self-end border-2 border-blue-600 bg-blue-600 text-white cursor-pointer text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>
      </section>

      {/* Winning Prediction Table */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-sm">Winning Prediction List</h3>

        <div className="flex flex-wrap space-x-4">
          <div className="bg-gray-100 mt-2  rounded-sm flex items-center px-4 py-2">
            <span className="text-sm">⚡ Total Bid Amount: {completeData_state?.total_bid_amount || 0}</span>
          </div>
          <div className="bg-gray-100 mt-2 rounded-sm flex items-center px-4 py-2">
            <span className="text-sm">💰 Total Winning Amount: {completeData_state?.total_winning_points || 0}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap space-y-2 justify-between items-center">
          <div className="flex items-center text-sm text-gray-600 mt-4">
            <label htmlFor="entries" className="mr-2">Show</label>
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
          <div className="flex items-center text-sm mt-4">
            <label htmlFor="search" className="text-sm mr-2 text-gray-600">Search:</label>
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
                  "Digits",
                  "Bid Amount",
                  "Winning Amount",
                  "Type",
                  "Bid TX ID",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["#", 'Action'].includes(label) ? '' : 'cursor-pointer min-w-[120px]'
                      }`}
                    onClick={
                      ["Bid Amount", "Winning Amount"].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between">
                      {/* {label} */}
                      <span>{label}</span>


                      {/* Sort indicator for sortable columns */}
                      {[3,4].includes(i) && (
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
                      {[1, 3, 4, 5, 6].includes(i) && (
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
                    {/* <div className="flex items-center gap-1 ">
                      {label}
                      {["Bid Amount", "Winning Amount"].includes(label) && (
                        showEntries_state?.order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )
                      )}
                      {[1, 3, 4, 5, 6].includes(i) && (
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
                      </div> */}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customLoader_state ? (
                completeData_state.data.map((bid: any, index: number) => (
                  <tr key={bid._id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">{index + 1}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{bid.user_name}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{bid.digits}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{bid.points}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{bid.winning_points}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">{bid.pana}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">{bid.bid_tx_id}</td>
                    <td className="border border-gray-200 px-2.5 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <button
                          className="p-1 rounded hover:bg-gray-200 transition cursor-pointer"
                          onClick={() => fetchData_obj.update_bid_digit(String(bid._id), bid?.digits, bid?.pana)}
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
                  <td colSpan={7} className="py-6 text-center">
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
        {completeData_state?.recordsFiltered > completeData_state?.limit && <Pagination recordsFiltered={completeData_state?.recordsFiltered} limit={completeData_state?.limit} totalPages={(function () {
          let length = completeData_state?.limit
          let totalRecords = completeData_state?.recordsFiltered
          let totalPages = Math.ceil(totalRecords / length)
          return totalPages
        })()} currentPage_state={currentPage_state.winning_prediction} property_name="winning_prediction" setCurrentPage_state={setCurrentPage_state} />}
      </section>
    </main>
  );
};

export default Starline_winning_prediction;
