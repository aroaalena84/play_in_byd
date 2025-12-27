// import { useEffect, useState } from "react";
// import Swal from "sweetalert2";
// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import { ChevronDown, ChevronUp } from "lucide-react";

// type ShowEntries_state = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// };

// const ResultHistory: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const todayDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

//   const [loading, setLoading] = useState(false);
//   const [selectedDate, setSelectedDate] = useState(todayDate);
//   const [results, setResults] = useState<any[]>([]);

//   // Fetch results
//   const fetchResults = async (date: string) => {
//     setLoading(true);
//     try {
//       const response = await axiosHandle.post(
//         "admin/result-history-list-load-data",
//         {
//           result_dec_date: date,
//           accessing: "1",
//         },
//         "Fetch Result History"
//       );

//       setResults(response?.data || []);
//     } catch (err) {
//       console.error("Failed to fetch result history", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Delete a result
//   const deleteResult = async (document_id: string) => {
//     try {
//       const confirm = await Swal.fire({
//         title: "Delete Result?",
//         text: "Are you sure you want to delete this result?",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, delete it!",
//       });

//       if (!confirm.isConfirmed) return;

//       // filter out the deleted item
//       setResults((prev) => prev.filter((item) => item._id !== document_id));

//       Swal.fire("Deleted!", "The result has been deleted from list.", "success");
//     } catch (err) {
//       console.error("Delete result failed", err);
//       Swal.fire("Error!", "Something went wrong", "error");
//     }
//   };

//   const showWinners = async (document_id: string) => {
//     console.log(document_id)
//     const openWinners = [
//       {
//         username: "Ramesh",
//         bid_points: 100,
//         win_amount: 200,
//         type: "Single Digit",
//         bid_tx_id: "BID1234",
//       },
//       {
//         username: "Suresh",
//         bid_points: 150,
//         win_amount: 300,
//         type: "Pana",
//         bid_tx_id: "BID5678",
//       },
//     ];

//     const closeWinners = [
//       {
//         username: "Anita",
//         bid_points: 200,
//         win_amount: 400,
//         type: "Jodi",
//         bid_tx_id: "BID9876",
//       },
//       {
//         username: "Rahul",
//         bid_points: 120,
//         win_amount: 240,
//         type: "Single Digit",
//         bid_tx_id: "BID5432",
//       },
//     ];

//     const createTable = (winners: any[]) => `
//       <div style="max-height:300px; overflow:auto;">
//         <table style="width:100%; border-collapse:collapse; font-size:14px;">
//           <thead>
//             <tr style="background:#f3f4f6; text-align:left;">
//               <th style="border:1px solid #ddd; padding:8px;">User Name</th>
//               <th style="border:1px solid #ddd; padding:8px;">Bid Points</th>
//               <th style="border:1px solid #ddd; padding:8px;">Winning Amount</th>
//               <th style="border:1px solid #ddd; padding:8px;">Type</th>
//               <th style="border:1px solid #ddd; padding:8px;">Bid TX ID</th>
//             </tr>
//           </thead>
//           <tbody>
//             ${winners
//         .map(
//           (w) => `
//                   <tr>
//                     <td style="border:1px solid #ddd; padding:8px;">${w.username}</td>
//                     <td style="border:1px solid #ddd; padding:8px;">${w.bid_points}</td>
//                     <td style="border:1px solid #ddd; padding:8px;">₹${w.win_amount}</td>
//                     <td style="border:1px solid #ddd; padding:8px;">${w.type}</td>
//                     <td style="border:1px solid #ddd; padding:8px;">${w.bid_tx_id}</td>
//                   </tr>
//                 `
//         )
//         .join("")}
//           </tbody>
//         </table>
//       </div>
//     `;

//     await Swal.fire({
//       title: `Winners List`,
//       html: `
//         <div style="margin-bottom:10px; display:flex; gap:10px; justify-content:center;">
//           <button id="openBtn" style="padding:6px 12px; background:#2563eb; color:white; border:none; border-radius:4px; cursor:pointer;">Open Result</button>
//           <button id="closeBtn" style="padding:6px 12px; background:#6b7280; color:white; border:none; border-radius:4px; cursor:pointer;">Close Result</button>
//         </div>
//         <div id="tableContainer">${createTable(openWinners)}</div>
//       `,
//       width: "750px",
//       showConfirmButton: true,
//       confirmButtonText: "Close",
//       didOpen: () => {
//         const openBtn = document.getElementById("openBtn");
//         const closeBtn = document.getElementById("closeBtn");
//         const tableContainer = document.getElementById("tableContainer");

//         if (openBtn && closeBtn && tableContainer) {
//           openBtn.addEventListener("click", () => {
//             tableContainer.innerHTML = createTable(openWinners);
//             openBtn.style.background = "#2563eb";
//             closeBtn.style.background = "#6b7280";
//           });

//           closeBtn.addEventListener("click", () => {
//             tableContainer.innerHTML = createTable(closeWinners);
//             closeBtn.style.background = "#2563eb";
//             openBtn.style.background = "#6b7280";
//           });
//         }
//       },
//     });
//   };

//   const bidRevert = async (document_id: string) => {
//     console.log(document_id)
//     const confirm = await Swal.fire({
//       title: "Revert Bid?",
//       text: `Are you sure you want to revert bids for this row?`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonText: "Yes, Revert",
//     });

//     if (!confirm.isConfirmed) return;
//     Swal.fire("Reverted!", "Bids have been reverted successfully.", "success");
//   };

//   const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: 0,
//     order: -1,
//   });

//   const orderDir_handler = (index: number) => {
//     setShowEntries_state((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index - 1,
//     }));
//   };

//   useEffect(() => {
//     fetchResults(selectedDate);
//   }, [selectedDate]);

//   return (
//     <main className="mx-auto">
//       <h3 className="text-lg font-bold text-gray-800 mb-4">
//         GAME RESULT HISTORY
//       </h3>

//       {/* Game Result History Section */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         {/* Date Selector */}
//         <div>
//           <label
//             htmlFor="history-date"
//             className="text-gray-800 text-sm font-normal block mb-2"
//           >
//             Select Result Date
//           </label>
//           <input
//             type="date"
//             id="history-date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
//           />
//         </div>

//         {/* Results Table */}
//         <div className="overflow-x-auto mt-4">
//           <table className="w-full border border-gray-200 text-left text-sm text-gray-700">
//             <thead className="bg-gray-100 border-b border-gray-200">
//               <tr>
//                 {[
//                   "S.no",
//                   "Game Name",
//                   "Result Date",
//                   "Open Declare Date",
//                   "Close Declare Date",
//                   "Open Pana",
//                   "Close Pana",
//                   "Action",
//                 ].map((label, i) => (
//                   <th
//                     key={i}
//                     className={`border border-gray-300 px-3 py-3 font-medium text-gray-700 ${["S.no", "Action"].includes(label)
//                       ? ""
//                       : "cursor-pointer min-w-[130px]"
//                       }`}
//                     onClick={
//                       !["S.no", "Action"].includes(label)
//                         ? () => orderDir_handler(i)
//                         : undefined
//                     }
//                   >
//                     <div className="flex items-center gap-1">
//                       {label}
//                       {!["S.no", "Action"].includes(label) &&
//                         (showEntries_state?.order === 1 ? (
//                           <ChevronUp size={16} />
//                         ) : (
//                           <ChevronDown size={16} />
//                         ))}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td
//                     colSpan={8}
//                     className="px-3 py-4 text-center text-gray-500"
//                   >
//                     {/* Loading... */}
//                     <div className="flex items-center justify-center h-64">
//                         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
//                   </td>
//                 </tr>
//               ) : results.length > 0 ? (
//                 results.map((item: any, index: number) => (
//                   <tr key={index} className="hover:bg-gray-50">
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {index + 1}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.game_name || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.result_date || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.open_date || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.close_date || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.open_result || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 border-gray-200">
//                       {item?.close_result || "-"}
//                     </td>
//                     <td className="px-3 py-2 border text-gray-800 text-center border-gray-200">
//                       <div className="flex flex-wrap justify-center gap-2">
//                         <button
//                           className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 cursor-pointer"
//                           onClick={() => showWinners(item?._id)}
//                         >
//                           Show Winners
//                         </button>
//                         <button
//                           className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 cursor-pointer"
//                           onClick={() => deleteResult(item?._id)}
//                         >
//                           Delete Result
//                         </button>
//                         <button
//                           className="px-2 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 cursor-pointer"
//                           onClick={() => bidRevert(item?._id)}
//                         >
//                           Bid Revert
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td
//                     colSpan={8}
//                     className="px-3 py-4 text-center text-gray-500"
//                   >
//                     No results found.
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </section>
//     </main>
//   );
// };

// export default ResultHistory;


















import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { ChevronDown, ChevronUp } from "lucide-react";

type ShowEntries_state = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
};

const ResultHistory: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const todayDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [results, setResults] = useState<any[]>([]);
  const [showWinnerTypeOpen, setShowWinnerTypeOpen] = useState(true);
  const [customLoader_state, setCustomLoader_state] = useState({
    winner_btn: false
  });

  // Fetch results
  const fetchResults = async (date: string) => {
    setLoading(true);
    try {
      const response = await axiosHandle.post(
        "admin/result-history-list-load-data",
        {
          result_dec_date: date,
          accessing: "1",
        },
        "Fetch Result History"
      );

      setResults(response?.data || []);
    } catch (err) {
      console.error("Failed to fetch result history", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete a result
  const deleteResult = async (document_id: string) => {
    try {
      const confirm = await Swal.fire({
        title: "Delete Result?",
        text: "Are you sure you want to delete this result?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
      });

      if (!confirm.isConfirmed) return;

      // filter out the deleted item
      setResults((prev) => prev.filter((item) => item._id !== document_id));

      Swal.fire("Deleted!", "The result has been deleted from list.", "success");
    } catch (err) {
      console.error("Delete result failed", err);
      Swal.fire("Error!", "Something went wrong", "error");
    }
  };

  // Show winners list data function
  const show_winners_list_data = async (item: any) => {
    console.log("Fetching winners list for:", item);

    setCustomLoader_state((prev) => ({
      ...prev,
      winner_btn: true
    }));

    // Store the current item in a variable to avoid closure issues
    const currentItem = item;
    const bidDate = selectedDate;
    const formattedDate = bidDate ? bidDate + "T00:00:00.000Z" : new Date().toISOString().split('T')[0] + "T00:00:00.000Z";

    // Extract just the digits without the suffix (remove anything after -)
    const getCleanDigit = (digit: string) => {
      if (!digit) return null;
      // Remove any suffix after hyphen and trim
      return digit.split('-')[0].trim();
    };

    // Function to fetch winner data
    const fetchWinnerData = async (isOpenSession: boolean) => {
      const openDigitValue = isOpenSession ? getCleanDigit(currentItem?.open_result || currentItem?.open_number) : null;
      const closeDigitValue = !isOpenSession ? getCleanDigit(currentItem?.close_result || currentItem?.close_number) : null;

      const payload = {
        gameDb_id: currentItem?.gameDB_id || currentItem?.game_id,
        bid_date: formattedDate,
        openDigit: openDigitValue,
        closeDigit: closeDigitValue
      };

      console.log("Fetching with payload:", payload);

      try {
        const response = await axiosHandle.post(
          'admin/fetch-open-close-game-result-history',
          payload,
          'Declare result'
        );

        if (response?.success) {
          return {
            success: true,
            data: response.data || [],
            payload: payload
          };
        } else {
          return {
            success: false,
            error: response?.msg || 'Failed to fetch winner data'
          };
        }
      } catch (error) {
        console.error("Error fetching winner data:", error);
        return {
          success: false,
          error: 'Failed to fetch winner data'
        };
      }
    };

    // Use a local variable to track session type within this function
    let currentSessionType = showWinnerTypeOpen;

    // Initial fetch for current session type
    const initialResult = await fetchWinnerData(currentSessionType);

    if (!initialResult.success) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: initialResult.error,
      });
      setCustomLoader_state((prev) => ({ ...prev, winner_btn: false }));
      return;
    }

    const initialWinnerData = initialResult.data;

    // Create table HTML function
    const createTable = (winners: any[]) => {
      if (winners.length === 0) {
        return '<div style="text-align:center; padding:20px; color:#666;">No winners found for this session and digit</div>';
      }

      return `
        <div style="max-height:400px; overflow:auto;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <thead>
              <tr style="background:#f3f4f6; text-align:left;">
                <th style="border:1px solid #ddd; padding:8px;">#</th>
                <th style="border:1px solid #ddd; padding:8px;">User Name</th>
                <th style="border:1px solid #ddd; padding:8px;">Bid Points</th>
                <th style="border:1px solid #ddd; padding:8px;">Winning Points</th>
                <th style="border:1px solid #ddd; padding:8px;">Pana Type</th>
                <th style="border:1px solid #ddd; padding:8px;">Digits</th>
                <th style="border:1px solid #ddd; padding:8px;">Session</th>
                <th style="border:1px solid #ddd; padding:8px;">Bid TX ID</th>
              </tr>
            </thead>
            <tbody>
              ${winners.map((w, index) => `
                <tr>
                  <td style="border:1px solid #ddd; padding:8px;">${index + 1}</td>
                  <td style="border:1px solid #ddd; padding:8px;">
                    ${w.userData?.user_name || 'N/A'}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px; text-align:right;">
                    ${w.points || 0}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px; text-align:right;">
                    ${w.winning_points || 0}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px;">
                    ${w.pana || 'N/A'}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px;">
                    ${w.digits || 'N/A'}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px;">
                    ${w.session || 'N/A'}
                  </td>
                  <td style="border:1px solid #ddd; padding:8px; font-size:12px;">
                    ${w.bid_tx_id || 'N/A'}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    };

    // Calculate totals function
    const calculateTotals = (winners: any[]) => {
      const totalBidPoints = winners.reduce((sum: number, item: any) => sum + (item.points || 0), 0);
      const totalWinningPoints = winners.reduce((sum: number, item: any) => sum + (item.winning_points || 0), 0);
      const totalWinners = winners.length;
      return { totalBidPoints, totalWinningPoints, totalWinners };
    };

    // Get clean digits for display
    const getDisplayDigit = (digit: string) => {
      return getCleanDigit(digit) || 'N/A';
    };

    // Function to update the entire popup content
    const updatePopupContent = (isOpenSession: boolean, winnerData: any[], digit: string) => {
      const totals = calculateTotals(winnerData);
      const session = isOpenSession ? 'Open' : 'Close';

      // Update title
      Swal.getTitle()!.textContent = `Winners List - ${session} Session`;

      // Update table
      const tableContainer = document.getElementById("tableContainer");
      if (tableContainer) {
        tableContainer.innerHTML = createTable(winnerData);
      }

      // Update buttons
      const openBtn = document.getElementById("openBtn");
      const closeBtn = document.getElementById("closeBtn");
      if (openBtn && closeBtn) {
        openBtn.style.background = isOpenSession ? "#2563eb" : "#6b7280";
        closeBtn.style.background = !isOpenSession ? "#2563eb" : "#6b7280";
      }

      // Update summary info
      const summaryDiv = document.querySelector('div[style*="background:#f8f9fa"]');
      if (summaryDiv) {
        summaryDiv.innerHTML = `
          <div style="margin-bottom:5px;"><strong>Total Winners:</strong> ${totals.totalWinners}</div>
          <div style="margin-bottom:5px;"><strong>Total Bid Points:</strong> ${totals.totalBidPoints}</div>
          <div style="margin-bottom:5px;"><strong>Total Winning Points:</strong> ${totals.totalWinningPoints}</div>
        `;
      }

      // Update digit info
      const infoDiv = document.querySelector('div[style*="justify-content:space-between"]');
      if (infoDiv) {
        const children = infoDiv.children;
        if (children[2]) {
          children[2].innerHTML = `<strong>Digit:</strong> ${digit}`;
        }
      }
    };

    // Initial totals
    const initialTotals = calculateTotals(initialWinnerData);
    const currentDigit = currentSessionType ?
      getDisplayDigit(currentItem?.open_result || currentItem?.open_number) :
      getDisplayDigit(currentItem?.close_result || currentItem?.close_number);
    const currentSession = currentSessionType ? 'Open' : 'Close';

    // Check if both open and close results exist
    const hasOpenResult = currentItem?.open_result && currentItem?.open_result !== '-';
    const hasCloseResult = currentItem?.close_result && currentItem?.close_result !== '-';
    const showSessionButtons = hasOpenResult && hasCloseResult;

    // Create the SweetAlert
    await Swal.fire({
      title: `Winners List - ${currentSession} Session`,
      html: `
        <div style="margin-bottom:15px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap;">
            <div style="margin-bottom:5px;"><strong>Game:</strong> ${currentItem?.game_name || 'N/A'}</div>
            <div style="margin-bottom:5px;"><strong>Date:</strong> ${bidDate || 'N/A'}</div>
            <div style="margin-bottom:5px;"><strong>Digit:</strong> ${currentDigit}</div>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap; background:#f8f9fa; padding:8px; border-radius:4px;">
            <div style="margin-bottom:5px;"><strong>Total Winners:</strong> ${initialTotals.totalWinners}</div>
            <div style="margin-bottom:5px;"><strong>Total Bid Points:</strong> ${initialTotals.totalBidPoints}</div>
            <div style="margin-bottom:5px;"><strong>Total Winning Points:</strong> ${initialTotals.totalWinningPoints}</div>
          </div>
          ${showSessionButtons ? `
          <div style="margin-bottom:10px; display:flex; gap:10px; justify-content:center;">
            <button id="openBtn" type="button" style="padding:6px 12px; background:${currentSessionType ? '#2563eb' : '#6b7280'}; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px;">Open Result (${getDisplayDigit(currentItem.open_result)})</button>
            <button id="closeBtn" type="button" style="padding:6px 12px; background:${!currentSessionType ? '#2563eb' : '#6b7280'}; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px;">Close Result (${getDisplayDigit(currentItem.close_result)})</button>
          </div>
          ` : ''}
        </div>
        <div id="tableContainer">${createTable(initialWinnerData)}</div>
      `,
      width: "1000px",
      showConfirmButton: true,
      confirmButtonText: "Close",
      didOpen: () => {
        const openBtn = document.getElementById("openBtn");
        const closeBtn = document.getElementById("closeBtn");

        if (openBtn && closeBtn) {
          // Open button click handler
          openBtn.addEventListener("click", async () => {
            if (currentSessionType) return; // Already on open

            const originalText = openBtn.innerHTML;
            openBtn.innerHTML = 'Loading...';

            const result = await fetchWinnerData(true);

            if (result.success) {
              // Update local variable and React state
              currentSessionType = true;
              setShowWinnerTypeOpen(true);

              const newWinnerData = result.data;
              const newDigit = getDisplayDigit(currentItem?.open_result || currentItem?.open_number);

              // Update the entire popup content
              updatePopupContent(true, newWinnerData, newDigit);
            } else {
              await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: result.error,
                timer: 3000,
                showConfirmButton: false
              });
            }

            openBtn.innerHTML = originalText;
          });

          // Close button click handler
          closeBtn.addEventListener("click", async () => {
            if (!currentSessionType) return; // Already on close

            const originalText = closeBtn.innerHTML;
            closeBtn.innerHTML = 'Loading...';

            const result = await fetchWinnerData(false);

            if (result.success) {
              // Update local variable and React state
              currentSessionType = false;
              setShowWinnerTypeOpen(false);

              const newWinnerData = result.data;
              const newDigit = getDisplayDigit(currentItem?.close_result || currentItem?.close_number);

              // Update the entire popup content
              updatePopupContent(false, newWinnerData, newDigit);
            } else {
              await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: result.error,
                timer: 3000,
                showConfirmButton: false
              });
            }

            closeBtn.innerHTML = originalText;
          });
        }
      },
    });

    setCustomLoader_state((prev) => ({
      ...prev,
      winner_btn: false
    }));
  };

  const bidRevert = async (document_id: string) => {
    console.log(document_id)
    const confirm = await Swal.fire({
      title: "Revert Bid?",
      text: `Are you sure you want to revert bids for this row?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Revert",
    });

    if (!confirm.isConfirmed) return;
    Swal.fire("Reverted!", "Bids have been reverted successfully.", "success");
  };

  const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1,
    }));
  };

  useEffect(() => {
    fetchResults(selectedDate);
  }, [selectedDate]);

  return (
    <main className="mx-auto">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        GAME RESULT HISTORY
      </h3>

      {/* Game Result History Section */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
        {/* Date Selector */}
        <div>
          <label
            htmlFor="history-date"
            className="text-gray-800 text-sm font-normal block mb-2"
          >
            Select Result Date
          </label>
          <input
            type="date"
            id="history-date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full border border-gray-200 text-left text-sm text-gray-700">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                {[
                  "S.no",
                  "Game Name",
                  "Result Date",
                  "Open Declare Date",
                  "Close Declare Date",
                  "Open Pana",
                  "Close Pana",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-3 py-3 font-medium text-gray-700 ${["S.no", "Action"].includes(label)
                      ? ""
                      : "cursor-pointer min-w-[130px]"
                      }`}
                    onClick={
                      [""].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {[""].includes(label) &&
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
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-4 text-center text-gray-500"
                  >
                    {/* Loading... */}
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : results.length > 0 ? (
                results.map((item: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.game_name || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.result_date || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.open_date || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.close_date || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.open_result || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 border-gray-200">
                      {item?.close_result || "-"}
                    </td>
                    <td className="px-3 py-2 border text-gray-800 text-center border-gray-200">
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 cursor-pointer"
                          onClick={() => show_winners_list_data(item)}
                          disabled={customLoader_state.winner_btn}
                        >
                          {customLoader_state.winner_btn ? "Loading..." : "Show Winners"}
                        </button>
                        <button
                          className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 cursor-pointer"
                          onClick={() => deleteResult(item?._id)}
                        >
                          Delete Result
                        </button>
                        <button
                          className="px-2 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 cursor-pointer"
                          onClick={() => bidRevert(item?._id)}
                        >
                          Bid Revert
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-4 text-center text-gray-500"
                  >
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};

export default ResultHistory;
