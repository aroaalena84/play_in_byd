import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import React, { useEffect, useState } from "react";
import { gameTypes_for_starline } from "../../utils/otherFix_values";
import Single_digit_number from "../../utils/single_digit_number";
import Single_pana_number from "../../utils/single_pana_number";
import Double_pana_numbers from "../../utils/double_pana_number";
import Tripple_pana_number from "../../utils/tripple_pana_number";

const Starline_sell_report: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(false);

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: new Date().toISOString().split('T')[0],
    selected_gameDB_id: '',
    selected_gameType: 'all',
    data: {},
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
    //     const response = await axiosHandle.get('admin/get-starline-game-list', 'starline sell report', '10-6');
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

    get_sell_report_data: async () => {
      const {
        selected_gameDB_id,
        selected_date,
        selected_gameType,
      } = completeData_state;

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
        setCustomLoader_state(true)
        const response = await axiosHandle.post(
          'admin/get-starline-sell-report',
          {
            gameDB_id: selected_gameDB_id,
            predictionDate: selected_date,
            gameType: selected_gameType,
            accessing: '10-6'
          },
          'starline sell report'
        );
        console.log("API Response:", response?.data); // Debug log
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

  // Create a map of digit to points for easy lookup
  const createDigitPointsMap = (data: any[]) => {
    const map = new Map();
    if (data && Array.isArray(data)) {
      data.forEach(item => {
        if (item.digit && item.points !== undefined) {
          map.set(item.digit, item.points);
        }
      });
    }
    return map;
  };

  // Get unique digits from Single_pana_number (remove duplicates)
  const getUniqueSinglePanaDigits = () => {
    const allDigits = Object.values(Single_pana_number).flat();
    const uniqueDigits = [...new Set(allDigits)];
    
    // Group into rows of 12 digits each
    const rows = [];
    for (let i = 0; i < uniqueDigits.length; i += 12) {
      rows.push(uniqueDigits.slice(i, i + 12));
    }
    return rows;
  };

  // Get unique digits from Double_pana_numbers (remove duplicates)
  const getUniqueDoublePanaDigits = () => {
    const allDigits = Object.values(Double_pana_numbers).flat();
    const uniqueDigits = [...new Set(allDigits)];
    
    // Group into rows of 12 digits each
    const rows = [];
    for (let i = 0; i < uniqueDigits.length; i += 12) {
      rows.push(uniqueDigits.slice(i, i + 12));
    }
    return rows;
  };

  // Render Single Digit table
  const renderSingleDigitTable = () => {
    // alert("single digit called")
    const allDigits = Single_digit_number();
    const digitPointsMap = createDigitPointsMap(completeData_state?.data?.single_digit || []);
    // console.log(digitPointsMap)
    
    return (
      <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
        <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Single Digit</h1>
        <div className="overflow-x-auto">
          <table className="w-full border border-black border-collapse text-center">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-3 py-2 font-semibold">Digit</th>
                {allDigits.map((digit, index) => (
                  <th key={index} className="border border-black px-3 py-2 font-semibold">
                    {digit}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
                {allDigits.map((digit, index) => {
                  const points = digitPointsMap.get(`${digit}`) || 0;
                  const hasPoints = points > 0;
                  const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

                  return (
                    <td key={index} className="border border-black px-3 py-2">
                      <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
                        {points}
                      </span>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  // Render Single Pana table
  const renderSinglePanaTable = () => {
    const digitRows = getUniqueSinglePanaDigits();
    const digitPointsMap = createDigitPointsMap(completeData_state?.data?.single_pana || []);
    
    return (
      <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
        <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Single Pana</h1>
        
        {digitRows.map((rowDigits, rowIndex) => (
          <div key={rowIndex} className="overflow-x-auto mb-4">
            <table className="w-full border border-black border-collapse text-center">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black px-3 py-2 font-semibold">Digit</th>
                  {rowDigits.map((digit, colIndex) => (
                    <th key={colIndex} className="border border-black px-3 py-2 font-semibold">
                      {digit}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
                  {rowDigits.map((digit, colIndex) => {
                    const points = digitPointsMap.get(digit) || 0;
                    const hasPoints = points > 0;
                    const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

                    return (
                      <td key={colIndex} className="border border-black px-3 py-2">
                        <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[50px]`}>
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
      </section>
    );
  };

  // Render Double Pana table
  const renderDoublePanaTable = () => {
    const digitRows = getUniqueDoublePanaDigits();
    const digitPointsMap = createDigitPointsMap(completeData_state?.data?.double_pana || []);
    
    return (
      <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
        <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Double Pana</h1>
        
        {digitRows.map((rowDigits, rowIndex) => (
          <div key={rowIndex} className="overflow-x-auto mb-4">
            <table className="w-full border border-black border-collapse text-center">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black px-3 py-2 font-semibold">Digit</th>
                  {rowDigits.map((digit, colIndex) => (
                    <th key={colIndex} className="border border-black px-3 py-2 font-semibold">
                      {digit}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
                  {rowDigits.map((digit, colIndex) => {
                    const points = digitPointsMap.get(digit) || 0;
                    const hasPoints = points > 0;
                    const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

                    return (
                      <td key={colIndex} className="border border-black px-3 py-2">
                        <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[50px]`}>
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
      </section>
    );
  };

  // Render Triple Pana table
  const renderTriplePanaTable = () => {
    const allDigits = Tripple_pana_number();
    const digitPointsMap = createDigitPointsMap(completeData_state?.data?.triple_pana || []);
    
    return (
      <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
        <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Triple Pana</h1>
        <div className="overflow-x-auto">
          <table className="w-full border border-black border-collapse text-center">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-3 py-2 font-semibold">Digit</th>
                {allDigits.map((digit, index) => (
                  <th key={index} className="border border-black px-3 py-2 font-semibold">
                    {digit}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
                {allDigits.map((digit, index) => {
                  const points = digitPointsMap.get(digit) || 0;
                  const hasPoints = points > 0;
                  const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

                  return (
                    <td key={index} className="border border-black px-3 py-2">
                      <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
                        {points}
                      </span>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  // Check if any data exists
  const hasData = () => {
    const data = completeData_state?.data;
    return (
      (data?.single_digit && data.single_digit.length > 0) ||
      (data?.single_pana && data.single_pana.length > 0) ||
      (data?.double_pana && data.double_pana.length > 0) ||
      (data?.triple_pana && data.triple_pana.length > 0)
    );
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, []);

  return (
    <main className="mx-auto space-y-6 p-4">
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report(SL)</h2>
        <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">

          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              className="border rounded px-3 py-2 text-sm"
              value={completeData_state?.selected_date}
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
            />
            {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
          </div>

          {/* Game Name */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
            <select
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}>
              <option value="">Select Name</option>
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
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}>
              <option value="all">Select Game Type</option>
              <option value="all">All Type</option>
              {gameTypes_for_starline.map((v, i) => (
                <option key={i} value={v}>{v}</option>
              ))}
            </select>
            {formErrors.selected_gameType && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</span>}
          </div>

          <button
            onClick={fetchData_obj.get_sell_report_data}
            disabled={customLoader_state}
            className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-6 py-2 transition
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

      {/* Report Tables */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        {/* Single Digit */}
        {completeData_state?.data?.single_digit?.length > 0 && renderSingleDigitTable()}

        {/* Single Pana */}
        {completeData_state?.data?.single_pana?.length > 0 && renderSinglePanaTable()}

        {/* Double Pana */}
        {completeData_state?.data?.double_pana?.length > 0 && renderDoublePanaTable()}

        {/* Triple Pana */}
        {completeData_state?.data?.triple_pana?.length > 0 && renderTriplePanaTable()}

        {/* Show message when no data */}
        {!hasData() && (
          <div className="text-center py-8 text-gray-500">
            No sell report data found for the selected criteria
          </div>
        )}
      </section>
    </main>
  );
};

export default Starline_sell_report;











// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import React, { useEffect, useState } from "react";
// import { gameTypes_for_starline } from "../../utils/otherFix_values";
// import Single_digit_number from "../../utils/single_digit_number";
// import Single_pana_number from "../../utils/single_pana_number";
// import Double_pana_numbers from "../../utils/double_pana_number";
// import Tripple_pana_number from "../../utils/tripple_pana_number";

// const Starline_sell_report: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [customLoader_state, setCustomLoader_state] = useState(false);

//   const [completeData_state, setCompleteData_state] = useState<any>({
//     games_name: [],
//     selected_date: new Date().toISOString().split('T')[0],
//     selected_gameDB_id: '',
//     selected_gameType: 'all',
//     data: {},
//   });

//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

//   const fetchData_obj = {
//     firstTime_fetch_data: async () => {
//       try {
//         const response = await axiosHandle.get('admin/get-starline-game-list', 'starline sell report', '2');
//         setCompleteData_state((prev: any) => ({
//           ...prev,
//           games_name: response?.gamesName || []
//         }));
//       } catch (err) {
//         console.error("Failed to fetch games", err);
//       }
//     },

//     get_sell_report_data: async () => {
//       const {
//         selected_gameDB_id,
//         selected_date,
//         selected_gameType,
//       } = completeData_state;

//       const errors: { [key: string]: string } = {};
//       if (!selected_date) errors.selected_date = "Date is required";
//       if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
//       if (!selected_gameType) {
//         errors.selected_gameType = "game type is required";
//       }

//       if (Object.keys(errors).length > 0) {
//         setFormErrors(errors);
//         return;
//       } else {
//         setFormErrors({});
//       }
//       try {
//         setCustomLoader_state(true)
//         const response = await axiosHandle.post(
//           'admin/get-starline-sell-report',
//           {
//             gameDB_id: selected_gameDB_id,
//             predictionDate: selected_date,
//             gameType: selected_gameType,
//             accessing: '2'
//           },
//           'starline sell report'
//         );
//         setCompleteData_state((prev: any) => ({
//           ...prev,
//           data: response?.data || {},
//         }));
//       } catch (err) {
//         console.error("Failed to fetch", err);
//       } finally {
//         setCustomLoader_state(false)
//       }
//     },
//   };

//   // Create a map of digit to points for easy lookup
//   const createDigitPointsMap = (data: any[], type: string) => {
//     const map = new Map();
//     if (data && Array.isArray(data)) {
//       data.forEach(item => {
//         map.set(item.digit, item.points || 0);
//       });
//     }
//     return map;
//   };

//   // Get points for a digit - returns 0 if no points found
//   const getPoints = (digit: string, type: string) => {
//     const data = completeData_state?.data[type];
//     if (!data || !Array.isArray(data)) return 0;
    
//     const found = data.find((v: any) => v.digit === digit);
//     return found ? found.points : 0;
//   };

//   // Generate all sections data with proper mapping
//   const generateSectionData = (allDigits: string[], apiData: any[], sectionType: string) => {
//     const digitPointsMap = createDigitPointsMap(apiData, sectionType);
    
//     return allDigits.map(digit => ({
//       digit,
//       points: digitPointsMap.get(digit) || 0
//     }));
//   };

//   // Render table for a section
//   const renderSectionTable = (title: string, allDigits: string[][], dataKey: string) => {
//     const sectionData = completeData_state?.data[dataKey] || [];
    
//     return (
//       <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
//         <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">{title}</h1>
        
//         {allDigits.map((rowDigits, rowIndex) => (
//           <div key={rowIndex} className="overflow-x-auto mb-4">
//             <table className="w-full border border-black border-collapse text-center">
//               <thead>
//                 <tr className="bg-gray-100">
//                   <th className="border border-black px-3 py-2 font-semibold">Digit</th>
//                   {rowDigits.map((digit, colIndex) => (
//                     <th key={colIndex} className="border border-black px-3 py-2 font-semibold">
//                       {digit}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 <tr>
//                   <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
//                   {rowDigits.map((digit, colIndex) => {
//                     const points = getPoints(digit, dataKey);
//                     const hasPoints = points > 0;
//                     const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

//                     return (
//                       <td key={colIndex} className="border border-black px-3 py-2">
//                         {hasPoints ? (
//                           <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[50px]`}>
//                             {points}
//                           </span>
//                         ) : (
//                           <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[50px]`}>
//                             0
//                           </span>
//                         )}
//                       </td>
//                     );
//                   })}
//                 </tr>
//               </tbody>
//             </table>
//           </div>
//         ))}
//       </section>
//     );
//   };

//   // Render Single Digit in a single row (0-9)
//   const renderSingleDigitTable = () => {
//     const allDigits = Single_digit_number();
//     const sectionData = completeData_state?.data?.single_digit || [];
    
//     if (sectionData.length === 0) return null;

//     return (
//       <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
//         <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Single Digit</h1>
//         <div className="overflow-x-auto">
//           <table className="w-full border border-black border-collapse text-center">
//             <thead>
//               <tr className="bg-gray-100">
//                 <th className="border border-black px-3 py-2 font-semibold">Digit</th>
//                 {allDigits.map((digit, index) => (
//                   <th key={index} className="border border-black px-3 py-2 font-semibold">
//                     {digit}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               <tr>
//                 <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
//                 {allDigits.map((digit, index) => {
//                   const points = getPoints(digit, 'single_digit');
//                   const hasPoints = points > 0;
//                   const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

//                   return (
//                     <td key={index} className="border border-black px-3 py-2">
//                       {hasPoints ? (
//                         <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
//                           {points}
//                         </span>
//                       ) : (
//                         <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
//                           0
//                         </span>
//                       )}
//                     </td>
//                   );
//                 })}
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </section>
//     );
//   };

//   // Render Triple Pana in a single row
//   const renderTriplePanaTable = () => {
//     const allDigits = Tripple_pana_number();
//     const sectionData = completeData_state?.data?.triple_pana || [];
    
//     if (sectionData.length === 0) return null;

//     return (
//       <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto mb-6">
//         <h1 className="text-center text-pink-600 font-semibold text-lg mb-4">Triple Pana</h1>
//         <div className="overflow-x-auto">
//           <table className="w-full border border-black border-collapse text-center">
//             <thead>
//               <tr className="bg-gray-100">
//                 <th className="border border-black px-3 py-2 font-semibold">Digit</th>
//                 {allDigits.map((digit, index) => (
//                   <th key={index} className="border border-black px-3 py-2 font-semibold">
//                     {digit}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               <tr>
//                 <td className="border border-black px-3 py-2 font-medium bg-gray-50">Point</td>
//                 {allDigits.map((digit, index) => {
//                   const points = getPoints(digit, 'triple_pana');
//                   const hasPoints = points > 0;
//                   const badgeColor = hasPoints ? 'bg-blue-500' : 'bg-pink-500';

//                   return (
//                     <td key={index} className="border border-black px-3 py-2">
//                       {hasPoints ? (
//                         <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
//                           {points}
//                         </span>
//                       ) : (
//                         <span className={`${badgeColor} text-white rounded-md px-3 py-1 text-sm font-bold inline-flex items-center justify-center min-w-[40px]`}>
//                           0
//                         </span>
//                       )}
//                     </td>
//                   );
//                 })}
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </section>
//     );
//   };

//   useEffect(() => {
//     fetchData_obj.firstTime_fetch_data();
//   }, []);

//   return (
//     <main className="mx-auto space-y-6 p-4">
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report(SL)</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">

//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
//             <input
//               type="date"
//               className="border rounded px-3 py-2 text-sm"
//               value={completeData_state?.selected_date}
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
//             />
//             {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
//           </div>

//           {/* Game Name */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
//             <select
//               className="border rounded px-3 py-2 text-sm"
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}>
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
//               className="border rounded px-3 py-2 text-sm"
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}>
//               <option value="all">Select Game Type</option>
//               <option value="all">All Type</option>
//               {gameTypes_for_starline.map((v, i) => (
//                 <option key={i} value={v}>{v}</option>
//               ))}
//             </select>
//             {formErrors.selected_gameType && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</span>}
//           </div>

//           <button
//             onClick={fetchData_obj.get_sell_report_data}
//             disabled={customLoader_state}
//             className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-6 py-2 transition
//               ${customLoader_state ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'}
//             `}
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

//       {/* Report Tables */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         {/* Single Digit */}
//         {completeData_state?.data?.single_digit?.length > 0 && renderSingleDigitTable()}

//         {/* Single Pana */}
//         {completeData_state?.data?.single_pana?.length > 0 && 
//           renderSectionTable("Single Pana", Object.values(Single_pana_number), "single_pana")}

//         {/* Double Pana */}
//         {completeData_state?.data?.double_pana?.length > 0 && 
//           renderSectionTable("Double Pana", Object.values(Double_pana_numbers), "double_pana")}

//         {/* Triple Pana */}
//         {completeData_state?.data?.triple_pana?.length > 0 && renderTriplePanaTable()}

//         {/* Show message when no data */}
//         {!completeData_state?.data?.single_digit?.length && 
//          !completeData_state?.data?.single_pana?.length && 
//          !completeData_state?.data?.double_pana?.length && 
//          !completeData_state?.data?.triple_pana?.length && (
//           <div className="text-center py-8 text-gray-500">
//             No sell report data found for the selected criteria
//           </div>
//         )}
//       </section>
//     </main>
//   );
// };

// export default Starline_sell_report;













// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import React, { useEffect, useState } from "react";
// import { gameTypes_for_starline } from "../../utils/otherFix_values";
// import Single_digit_number from "../../utils/single_digit_number";
// import Single_pana_number from "../../utils/single_pana_number";
// import Double_pana_numbers from "../../utils/double_pana_number";
// import Tripple_pana_number from "../../utils/tripple_pana_number";

// const Starline_sell_report: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [customLoader_state, setCustomLoader_state] = useState(false);

//   const [completeData_state, setCompleteData_state] = useState<any>({
//     games_name: [],
//     selected_date: new Date().toISOString().split('T')[0],
//     selected_gameDB_id: '',
//     selected_gameType: 'all',
//     data: {},
//   });

//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

//   const fetchData_obj = {
//     firstTime_fetch_data: async () => {
//       try {
//         const response = await axiosHandle.get('admin/get-starline-game-list', 'starline sell report', '2');
//         setCompleteData_state((prev: any) => ({
//           ...prev,
//           games_name: response?.gamesName || []
//         }));
//       } catch (err) {
//         console.error("Failed to fetch games", err);
//       }
//     },

//     get_sell_report_data: async () => {
//       const {
//         selected_gameDB_id,
//         selected_date,
//         selected_gameType,
//       } = completeData_state;

//       const errors: { [key: string]: string } = {};
//       if (!selected_date) errors.selected_date = "Date is required";
//       if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
//       if (!selected_gameType) {
//         errors.selected_gameType = "game type is required";
//       }

//       if (Object.keys(errors).length > 0) {
//         setFormErrors(errors);
//         return;
//       } else {
//         setFormErrors({});
//       }
//       try {
//         setCustomLoader_state(true)
//         const response = await axiosHandle.post(
//           'admin/get-starline-sell-report',
//           {
//             gameDB_id: selected_gameDB_id,
//             predictionDate: selected_date,
//             gameType: selected_gameType,
//             accessing: '2'
//           },
//           'starline sell report'
//         );
//         setCompleteData_state((prev: any) => ({
//           ...prev,
//           data: response?.data || {},
//         }));
//       } catch (err) {
//         console.error("Failed to fetch", err);
//       } finally {
//         setCustomLoader_state(false)
//       }
//     },
//   };

//   const getPoints = (digit: string, type: string) => {
//     let finded = completeData_state?.data[type]?.find((v: any) => v.digit === digit)?.points || 0
//     return finded
//   }

//   useEffect(() => {
//     fetchData_obj.firstTime_fetch_data();
//   }, []);

//   return (
//     <main className="mx-auto space-y-6 p-4">
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Sell Report(SL)</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-start space-y-5 md:space-y-0 md:space-x-10">

//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
//             <input
//               type="date"
//               className="border rounded px-2 py-1 text-sm"
//               value={completeData_state?.selected_date}
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value }))}
//             />
//             {formErrors.selected_date && <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>}
//           </div>

//           {/* Game Name */}
//           <div className="flex w-full flex-col">
//             <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
//             <select
//               className="border rounded px-3 py-1 text-sm"
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameDB_id: e.target.value }))}>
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
//               onChange={(e) => setCompleteData_state((prev: any) => ({ ...prev, selected_gameType: e.target.value }))}>
//               <option value="all">Select Game Type</option>
//               <option value="all">All Type</option>
//               {gameTypes_for_starline.map((v, i) => (
//                 <option key={i} value={v}>{v}</option>
//               ))}
//             </select>
//             {formErrors.selected_gameType && <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameType}</span>}
//           </div>

//           <button
//             onClick={fetchData_obj.get_sell_report_data}
//             disabled={customLoader_state}
//             className={`self-end border-2 border-blue-600 text-sm font-semibold rounded px-4 py-1.5 transition
//               ${customLoader_state ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'}
//             `}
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

//       {/* Report Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         {completeData_state?.data?.single_digit?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//           <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Single Digit</h1>
//           <div className="overflow-x-auto">
//             <table className="w-full border border-black border-collapse text-center">
//               <thead>
//                 <tr className="bg-gray-100">
//                   <th className="border border-black px-2 py-1">Digit</th>
//                   {Single_digit_number()?.map((digit, i) => (
//                     <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 <tr>
//                   <td className="border border-black px-2 py-1 font-medium">Point</td>
//                   {Single_digit_number()?.map((digit, i) => {
//                     const points = getPoints(String(digit), 'single_digit');
//                     const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                     return (
//                       <td key={i} className="border border-black px-2 py-1">
//                         <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                           {points}
//                         </span>
//                       </td>
//                     );
//                   })}
//                 </tr>
//               </tbody>
//             </table>
//           </div>
//         </section>}

//         {completeData_state?.data?.single_pana?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//           <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Single Pana</h1>
//           {Object.entries(Single_pana_number).map((row, rowIndex) => (
//             <div key={rowIndex} className="overflow-x-auto">
//               <table className="w-full border border-black border-collapse text-center mb-4">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     <th className="border border-black px-2 py-1">Digit</th>
//                     {row[1].map((digit, i) => (
//                       <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <tr>
//                     <td className="border border-black px-2 py-1 font-medium">Point</td>
//                     {row[1].map((digit, i) => {
//                       const points = getPoints(String(digit), 'single_pana');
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
//           ))}
//         </section>}

//         {completeData_state?.data?.double_pana?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//           <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Double Pana</h1>
//           {Object.entries(Double_pana_numbers).map((row, rowIndex) => (
//             <div key={rowIndex} className="overflow-x-auto">
//               <table className="w-full border border-black border-collapse text-center mb-4">
//                 <thead>
//                   <tr className="bg-gray-100">
//                     <th className="border border-black px-2 py-1">Digit</th>
//                     {row[1].map((digit, i) => (
//                       <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <tr>
//                     <td className="border border-black px-2 py-1 font-medium">Point</td>
//                     {row[1].map((digit, i) => {
//                       const points = getPoints(String(digit), 'double_pana');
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
//           ))}
//         </section>}

//         {completeData_state?.data?.triple_pana?.length > 0 && <section className="p-4 rounded-md border border-dashed border-gray-400 bg-white max-w-full mx-auto">
//           <h1 className="text-center text-pink-600 font-semibold text-lg mb-2">Triple Pana</h1>
//           <div className="overflow-x-auto">
//             <table className="w-full border border-black border-collapse text-center">
//               <thead>
//                 <tr className="bg-gray-100">
//                   <th className="border border-black px-2 py-1">Digit</th>
//                   {Tripple_pana_number()?.map((digit, i) => (
//                     <th key={i} className="border border-black px-2 py-1">{digit}</th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 <tr>
//                   <td className="border border-black px-2 py-1 font-medium">Point</td>
//                   {Tripple_pana_number()?.map((digit, i) => {
//                     const points = getPoints(String(digit), 'triple_pana');
//                     const badgeColor = points === 0 ? 'bg-pink-500' : 'bg-blue-500';

//                     return (
//                       <td key={i} className="border border-black px-2 py-1">
//                         <span className={`${badgeColor} text-white rounded-md px-2 text-center text-sm font-bold inline-flex items-center justify-center`}>
//                           {points}
//                         </span>
//                       </td>
//                     );
//                   })}
//                 </tr>
//               </tbody>
//             </table>
//           </div>
//         </section>}
//       </section>
//     </main >
//   );
// };

// export default Starline_sell_report;
