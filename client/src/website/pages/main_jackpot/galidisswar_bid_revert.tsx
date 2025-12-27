// import { useEffect, useRef, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// // import CustomLoader from "../../components/CustomLoader";
// import Success_top_right_message from "../../utils/success_top_right_message";
// import Fail_top_right_message from "../../utils/fail_top_right_message";

// type ShowEntriesState = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// };

// type CompleteDataState = {
//   data: any[];
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
// };

// const GalidisswarBidRevert = () => {
//   const today = new Date().toISOString().split("T")[0];
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [selectedGame, setSelectedGame] = useState('');
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [bidData, setBidData] = useState<any[]>([]);
//   const [error, setError] = useState<{ game?: string; date?: string }>({});

//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     data: [],
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: []
//   });

//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: '',
//     fieldIndex: 0,
//     order: -1
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   const [customLoader_state, setCustomLoader_state] = useState(false)
//   const [customLoader_for_process_state, setCustomLoader_for_process_state] = useState(false)

//   useEffect(() => {
//     (async () => {
//       try {
//         setCustomLoader_state(false)
//         const response = await axiosHandle.get('admin/get-galidisswar-game-list', 'Galidisswar Bid Revert', '3');
//         setCompleteData(prev => ({
//           ...prev,
//           gamesName: response?.gamesName || []
//         }));
//       } catch (err) {
//         console.error("Failed to fetch games", err);
//       } finally {
//         setCustomLoader_state(true)
//       }
//     })();
//   }, []);

//   const fetchBidHistory = async (page: number) => {
//     let errorMessage = {}
//     if (!selectedGame) {
//       errorMessage = { ...errorMessage, game: 'Please select a game' };
//     }

//     if (!selectedDate) {
//       errorMessage = { ...errorMessage, date: 'Please select a date' };
//     }
//     if (Object.keys(errorMessage).length > 0) {
//       setError(errorMessage);
//       return;
//     } else {
//       setError({});
//     }
//     setCustomLoader_state(false)
//     try {
//       const start = (page - 1) * showEntries.length;

//       const response = await axiosHandle.post(
//         'admin/get-galidisswar-bid-revert-data',
//         {
//           ...showEntries,
//           start,
//           gameDB_id: selectedGame,
//           date: selectedDate,
//           accessing: '6'
//         },
//         'Galidisswar Bid Revert'
//       );

//       setBidData(response?.data || []);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: response?.recordsFiltered || 0
//       }));
//       setCustomLoader_for_process_state(false)
//     } catch (err) {
//       console.error("Failed to fetch bid data", err);
//     } finally {
//       setCustomLoader_state(true)
//     }
//   };

//   const refundAmount = async () => {
//     if (!selectedGame || !selectedDate) return;
//     try {
//       setCustomLoader_for_process_state(true)
//       const response = await axiosHandle.post(
//         'admin/galidisswar-refund-amount',
//         {
//           gameDB_id: selectedGame,
//           bid_revert_date: selectedDate,
//           accessing: '6'
//         },
//         'Bid Revert'
//       );
//       if (response.success) {
//         Success_top_right_message('Bid Reverted Successfully')
//         fetchBidHistory(currentPage.bid_management);
//         setCustomLoader_for_process_state(false)
//       } else {
//         Fail_top_right_message(response?.already_msg || 'Refund is in progress. Please try again in a few seconds.');
//       }
//     } catch (err) {
//       console.error("Failed to fetch bid data", err);
//     }
//   };

//   const isFirstRender = useRef(true);

//   useEffect(() => {
//     if (isFirstRender.current) {
//       isFirstRender.current = false; // skip first render
//       return;
//     }
//     fetchBidHistory(currentPage.bid_management);
//   }, [currentPage.bid_management, showEntries]);

//   useEffect(() => {
//     setCurrentPage(prev => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate]);

//   const handleSubmit = () => {
//     fetchBidHistory(currentPage.bid_management);
//   };

//   const orderDirHandler = (index: number) => {
//     setShowEntries(prev => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index - 1
//     }));
//   };

//   const totalPages = Math.ceil(completeData.recordsFiltered / showEntries.length);

//   return (
//     <main className="mx-auto space-y-6 p-4">
//       {/* Filter section */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center space-y-5 md:space-y-0 md:space-x-10">
//           <div className="flex w-full flex-col">
//             <h3 className="text-sm font-medium text-gray-700 mb-1">Date</h3>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           <div className="flex w-full flex-col">
//             <h3 className="text-sm font-medium text-gray-700 mb-1">Game Name</h3>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="" disabled>Select Game</option>
//               {completeData.gamesName.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//             {error.game && <p className="text-red-500 text-sm">{error?.game}</p>}
//           </div>

//           <button
//             onClick={handleSubmit}
//             className="border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
//           >
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table Section */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h3 className="font-semibold text-gray-800 text-sm">Bid History List</h3>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries dropdown */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select
//               id="entries"
//               className="border border-gray-300 rounded px-2 py-1"
//               onChange={(e) =>
//                 setShowEntries(prev => ({
//                   ...prev,
//                   length: Number(e.target.value)
//                 }))
//               }
//             >
//               {options.map((value, index) => (
//                 <option key={index} value={value.option}>
//                   {value.option}
//                 </option>
//               ))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex flex-col gap-2">
//             {/* Clear & Refund All Button */}
//             {bidData.length > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={!!customLoader_for_process_state}
//                 aria-disabled={!!customLoader_for_process_state}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium w-full sm:w-auto transition-all duration-150 ease-in-out ${customLoader_for_process_state ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
//                   }`}
//               >
//                 {customLoader_for_process_state && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Clear & Refund All
//               </button>
//             )}

//             {/* Search input */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input
//                 id="search"
//                 type="text"
//                 placeholder="Search here..."
//                 className="border border-gray-300 rounded px-2 py-1"
//                 onChange={(e) =>
//                   setShowEntries(prev => ({
//                     ...prev,
//                     searchValue: e.target.value
//                   }))
//                 }
//               />
//             </div>
//           </div>
//         </div>

//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 {[
//                   { label: "#", sortable: false },
//                   { label: "User Name", sortable: true },
//                   { label: "Bid Points", sortable: true },
//                   { label: "Type", sortable: true }
//                 ].map((col, i) => (
//                   <th
//                     key={i}
//                     className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? 'cursor-pointer min-w-[100px]' : ''
//                       }`}
//                     onClick={col.sortable ? () => orderDirHandler(i) : undefined}
//                   >
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable &&
//                         (showEntries.fieldIndex === i - 1 ? (
//                           showEntries.order === 1 ? (
//                             <ChevronUp size={16} />
//                           ) : (
//                             <ChevronDown size={16} />
//                           )
//                         ) : (
//                           <ChevronDown size={16} className="opacity-30" />
//                         ))}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.map((item, i) => (
//                   <tr key={i} className="hover:bg-gray-50">
//                     <td className="border-r border-gray-200 px-3 py-2">{i + 1}</td>
//                     <td className="border-r border-gray-200 px-3 py-2">
//                       <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">
//                         {item.user_name}
//                       </Link>
//                     </td>
//                     <td className="border-r border-gray-200 px-3 py-2">{item.points}</td>
//                     <td className="border-r border-gray-200 px-3 py-2">{item.bid_date}</td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={4} className="text-center py-6">
//                     {/* <CustomLoader height="300px" /> */}
//                                       <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                   </div>
//                   </td>
//                 </tr>
//               )}
//             </tbody>

//           </table>
//         </div>

//         {/* Pagination */}
//         {completeData.recordsFiltered > showEntries.length && (
//           <Pagination
//             recordsFiltered={completeData.recordsFiltered}
//             limit={showEntries.length}
//             totalPages={totalPages}
//             currentPage_state={currentPage.bid_management}
//             property_name="bid_management"
//             setCurrentPage_state={setCurrentPage}
//           />
//         )}
//       </section>
//     </main>
//   );
// };

// export default GalidisswarBidRevert;

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AxiosHandle from "../../utils/axiosHandle";
import Pagination from "../../components/pagination";
import { ChevronDown, ChevronUp } from "lucide-react";
import { options } from "../../utils/otherFix_values";
// import Success_top_right_message from "../../utils/success_top_right_message";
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
  users: any[];
};

const GalidisswarBidRevert = () => {
  const today = new Date().toISOString().split("T")[0];
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [selectedGame, setSelectedGame] = useState("all");
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [appliedFilters, setAppliedFilters] = useState({
    game: "all",
    date: today,
    user: null as any | null,
  });

  const [bidData, setBidData] = useState<any[]>([]);
  const [allIds, setAllIds] = useState<any[]>([]);
  const [error, setError] = useState<{ game?: string; date?: string }>({});

  const [completeData, setCompleteData] = useState<CompleteDataState>({
    data: [],
    recordsFiltered: 0,
    limit: 10,
    gamesName: [],
    users: [],
  });

  const [showEntries, setShowEntries] = useState<ShowEntriesState>({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
    bid_management: 1,
  });

  const [customLoader_state, setCustomLoader_state] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selection states
  const [selectedBids, setSelectedBids] = useState<string[]>([]);
  const [isMultipleReverting, setIsMultipleReverting] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  // User dropdown states
  const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
  const [searchText_state, setSearchText_state] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Fetch games list
  useEffect(() => {
    // (async () => {
    //   try {
    //     setCustomLoader_state(false);
    //     const response = await axiosHandle.get(
    //       "admin/get-galidisswar-game-list",
    //       "Galidisswar Bid Revert",
    //       "11-7"
    //     );
    //     setCompleteData((prev) => ({
    //       ...prev,
    //       gamesName: response?.gamesName || [],
    //     }));
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   } finally {
    //     setCustomLoader_state(true);
    //   }
    // })();

    (async () => {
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
        
        setCompleteData((prev) => ({
          ...prev,
          gamesName: sortedData || [],
        }));
      }
      setCustomLoader_state(true);
    })();
  }, []);

  // Fetch bid history
  const fetchBidHistory = async (page: number, filters = appliedFilters) => {
    console.log("🔄 fetchBidHistory called with:", { page, filters });

    if (!filters.date) {
      setError({ date: "Please select a date and Submit" });
      return;
    }

    // if (!filters.game) {
    //   setError({ game: "Please select a game and Submit" });
    //   return;
    // }

    setError({});

    setCustomLoader_state(false);
    try {
      const start = (page - 1) * showEntries.length;

      const payload: any = {
        ...showEntries,
        start: start,
        length: showEntries.length,
        gameDB_id: filters.game,
        date: filters.date,
        accessing: "11-7",
      };

      if (filters.user && filters.user._id) {
        payload.userDB_id = filters.user._id;
      }

      const response = await axiosHandle.post(
        "admin/get-galidisswar-bid-revert-data",
        payload,
        "Galidisswar Bid Revert"
      );

      if (response?.data) {
        setAllIds(response.data.map((item: any) => item._id) || []);

        const transformedData = response.data.map(
          (item: any, index: number) => ({
            id: item._id,
            index: start + index + 1,
            date: item.bid_date,
            userDB_id: item.userDB_id,
            user_name: item.user_name,
            mobile: item.mobile || "N/A",
            points: item.points,
            bid_date: item.bid_date,
            game_name: item.game_name,
            type: item.pana || "N/A",
            digits: item.digits || "N/A",
            session: item.session || "N/A",
            originalData: item,
          })
        );

        setBidData(transformedData);
        setCompleteData((prev) => ({
          ...prev,
          recordsFiltered: response?.recordsFiltered || 0,
        }));
      } else {
        setBidData([]);
        setAllIds([]);
        setCompleteData((prev) => ({
          ...prev,
          recordsFiltered: 0,
        }));
      }
    } catch (err: any) {
      console.error("❌ Error fetching bid history:", err);
      Fail_top_right_message("Failed to load bid history");
      setBidData([]);
      setAllIds([]);
      setCompleteData((prev) => ({
        ...prev,
        recordsFiltered: 0,
      }));
    } finally {
      setCustomLoader_state(true);
    }
  };

  const handleSubmit = async () => {
    console.log("🎯 Submit clicked with selections:", {
      selectedGame,
      selectedDate,
      selectedUser: selectedUser
        ? `${selectedUser.user_name} (${selectedUser._id})`
        : "None",
    });

    setIsSubmitting(true);

    if (!selectedDate) {
      setError({ date: "Please select a date" });
      setIsSubmitting(false);
      return;
    }

    if (!selectedGame) {
      setError({ game: "Please select a game" });
      setIsSubmitting(false);
      return;
    }

    setError({});

    const newFilters = {
      game: selectedGame,
      date: selectedDate,
      user: selectedUser,
    };

    setAppliedFilters(newFilters);
    setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
    setSelectedBids([]); // Clear selections on new filter

    await fetchBidHistory(1, newFilters);
    setIsSubmitting(false);
  };

  // Individual bid revert function
  const revertSingleBid = async (bidId: string, bidDataItem: any) => {
    try {
      const result = await Swal.fire({
        title: "Revert This Bid?",
        html: `
          <div style="text-align: left;">
            <p><strong>Bid Details:</strong></p>
            <p>• User: ${bidDataItem.user_name}</p>
            <p>• Amount: ₹${Number(bidDataItem.points).toFixed(2)}</p>
            <p>• Date: ${bidDataItem.date}</p>
            <p>• Type: ${bidDataItem.type}</p>
            <p>• This action cannot be undone!</p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Revert It!",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        Swal.fire({
          title: "Processing...",
          text: "Reverting bid and refunding amount",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        const payload = {
          bid_id: bidId,
          user_id: bidDataItem.userDB_id,
          amount: bidDataItem.points,
          bid_date: bidDataItem.date,
          gameDB_id: appliedFilters.game,
          accessing: "11-7",
        };

        const response = await axiosHandle.post(
          "admin/galidisswar-revert-single-bid",
          payload,
          "Revert Galidisswar Bid"
        );

        if (response?.success) {
          setBidData((prev) => prev.filter((bid) => bid.id !== bidId));
          setSelectedBids((prev) => prev.filter((id) => id !== bidId));

          Swal.fire({
            icon: "success",
            title: "Bid Reverted!",
            html: `
              <div style="text-align: left;">
                <p><strong>Successfully reverted bid:</strong></p>
                <p>• Refunded: ₹${Number(bidDataItem.points).toFixed(2)}</p>
                <p>• Amount added to user's wallet</p>
              </div>
            `,
            timer: 3000,
            showConfirmButton: true,
          });

          fetchBidHistory(currentPage.bid_management);
        } else {
          Swal.fire({
            icon: "error",
            title: "Error!",
            text: response?.msg || "Failed to revert bid",
          });
        }
      }
    } catch (error) {
      console.error("Error reverting bid:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to revert bid. Please try again.",
      });
    }
  };

  // Multiple bids revert function
  const revertMultipleBids = async () => {
    if (selectedBids.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "No Bids Selected",
        text: "Please select at least one bid to revert.",
      });
      return;
    }

    const isSelectAll =
      selectedBids.length === allIds.length && allIds.length > 0;
    let selectedBidsData = [];
    let totalAmount = 0;

    try {
      if (isSelectAll) {
        console.log("🔄 Fetching all bid data for Refund All...");

        Swal.fire({
          title: "Preparing Data...",
          text: "Collecting all bid information",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        const payload = {
          ...showEntries,
          start: 0,
          length: 10000,
          gameDB_id: appliedFilters.game,
          date: appliedFilters.date,
          accessing: "11-7",
          get_all_data: true,
          userDB_id: "",
        };

        if (appliedFilters?.user && appliedFilters?.user?._id) {
          payload.userDB_id = appliedFilters.user._id;
        }

        const response = await axiosHandle.post(
          "admin/get-galidisswar-bid-revert-data",
          payload,
          "Galidisswar Bid Revert All"
        );

        if (response?.data) {
          selectedBidsData = response.data.map((item: any) => ({
            // id: item._id,
            // userDB_id: item.userDB_id,
            // amount: item.points,
            // date: item.bid_date,
            // user_name: item.user_name,
            //
            id: item._id,
            userDB_id: item.userDB_id,
            amount: item.points,
            game: item.game_name,
            date: item.bid_date,
            bid_tx_id: item.bid_tx_id,
            user_name: item.user_name,
          }));

          totalAmount = selectedBidsData.reduce(
            (sum: number, bid: any) => sum + Number(bid.amount),
            0
          );
          console.log(
            `📊 Prepared ${selectedBidsData.length} bids for Refund All`
          );
        } else {
          throw new Error("Failed to fetch all bid data");
        }

        Swal.close();
      } else {
        selectedBidsData = bidData.filter((bid) =>
          selectedBids.includes(bid.id)
        );
        totalAmount = selectedBidsData.reduce(
          (sum, bid) => sum + Number(bid.points),
          0
        );
      }

      // Show confirmation dialog
      const result = await Swal.fire({
        title: `Revert ${isSelectAll ? "All Filtered" : "Selected"} Bids?`,
        html: `
          <div style="text-align: left;">
            <p><strong>Revert ${selectedBids.length} bids?</strong></p>
            <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
            <p>• Number of Users: ${
              isSelectAll
                ? "Multiple"
                : [
                    ...new Set(
                      selectedBidsData.map((bid: any) => bid.user_name)
                    ),
                  ].length
            }</p>
            <p>• This action cannot be undone!</p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: `Revert ${selectedBids.length} Bids`,
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
      });

      if (result.isConfirmed) {
        setIsMultipleReverting(true);
        Swal.fire({
          title: "Processing...",
          text: `Reverting ${selectedBids.length} bids`,
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        console.log("selectedBidsData-", selectedBidsData);

        // Create payload for galidisswar
        const payload = {
          bid_ids: selectedBids,
          bids_data: selectedBidsData.map((bid: any) => ({
            id: bid.id,
            userDB_id: bid.userDB_id,
            amount: bid.amount,
            game: bid.game,
            date: bid.date,
            bid_tx_id: bid.bid_tx_id,
          })),
          gameDB_id: appliedFilters.game,
          bid_revert_date: appliedFilters.date,
          accessing: "11-7",
        };

        console.log("📡 Sending galidisswar revert payload:", {
          bid_ids_count: payload.bid_ids.length,
          bids_data_count: payload.bids_data.length,
          total_amount: totalAmount,
        });

        const response = await axiosHandle.post(
          "admin/galidisswar-revert-multiple-bids",
          payload,
          "Revert Multiple Galidisswar Bids"
        );

        if (response?.success) {
          if (isSelectAll) {
            setBidData([]);
          } else {
            setBidData((prev) =>
              prev.filter((bid) => !selectedBids.includes(bid.id))
            );
          }

          setSelectedBids([]);

          Swal.fire({
            icon: "success",
            title: "Bids Reverted!",
            html: `
              <div style="text-align: left;">
                <p><strong>Successfully reverted ${
                  response.data.revertedCount
                } bids:</strong></p>
                <p>• Total refunded: ₹${
                  response.data.totalRefunded?.toFixed(2) ||
                  totalAmount.toFixed(2)
                }</p>
                <p>• Amounts added to users' wallets</p>
              </div>
            `,
            timer: 4000,
            showConfirmButton: true,
          });

          fetchBidHistory(currentPage.bid_management);
        } else {
          Swal.fire({
            icon: "error",
            title: "Error!",
            text: response?.msg || "Failed to revert some bids",
          });
        }
      }
    } catch (error) {
      console.error("Error reverting multiple bids:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to revert bids. Please try again.",
      });
    } finally {
      setIsMultipleReverting(false);
    }
  };

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedBids(allIds);
    } else {
      setSelectedBids([]);
    }
  };

  const handleSelectBid = (bidId: string) => {
    setSelectedBids((prev) =>
      prev.includes(bidId)
        ? prev.filter((id) => id !== bidId)
        : [...prev, bidId]
    );
  };

  const isBidSelected = (bidId: string) => {
    return selectedBids.includes(bidId);
  };

  // Handle indeterminate state for select all checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      const allSelected =
        selectedBids.length === allIds.length && allIds.length > 0;
      const noneSelected = selectedBids.length === 0;
      selectAllRef.current.indeterminate = !allSelected && !noneSelected;
      selectAllRef.current.checked = allSelected;
    }
  }, [selectedBids.length, allIds.length]);

  // Clear selections when filters change or data refreshes
  useEffect(() => {
    setSelectedBids([]);
  }, [appliedFilters, currentPage.bid_management]);

  // Fetch user list for dropdown
  const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
    try {
      const payload = {
        start: page,
        length: pageSize,
        searchValue: searchValue,
        fieldIndex: 0,
        order: -1,
        accessing: "11-7",
      };

      const resp = await axiosHandle.post(
        "admin/user-list-grid-data",
        payload,
        "User List"
      );

      if (resp && resp.data) {
        setCompleteData((prev) => ({
          ...prev,
          users: resp.data || [],
        }));
      } else {
        setCompleteData((prev) => ({
          ...prev,
          users: [],
        }));
      }
    } catch (err: any) {
      console.error("❌ Error fetching users:", err);
      Fail_top_right_message("Failed to load users");
      setCompleteData((prev) => ({
        ...prev,
        users: [],
      }));
    }
  };

  const filteredUsers = completeData.users.filter(
    (user: any) =>
      (user.user_name?.toLowerCase() || "").includes(
        searchText_state.toLowerCase()
      ) ||
      (user.mobile?.toString() || "")
        .toLowerCase()
        .includes(searchText_state.toLowerCase())
  );

  const handleUserSearch = (searchText: string) => {
    setSearchText_state(searchText);
    fetchUserList(searchText, 1, 50);
  };

  const orderDirHandler = (index: number) => {
    setShowEntries((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen_state(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchUserList();
  }, []);

  useEffect(()=>{
    console.log("search param-",showEntries.searchValue)
    fetchBidHistory(1);
  }, [showEntries]);

  const totalPages = Math.ceil(
    completeData.recordsFiltered / (showEntries.length || 10)
  );

  return (
    <main className="mx-auto space-y-4">
      {/* Filters section */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Jackpot Bid Revert
        </h2>
        <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
          {/* Date */}
          <div className="flex w-full flex-col">
            <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
            />
            {error.date && (
              <p className="text-red-500 text-sm">{error?.date}</p>
            )}
          </div>

          {/* Game */}
          <div className="flex w-full flex-col">
            <h2 className="text-sm font-medium text-gray-700 mb-1">
              Game Name
            </h2>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
            >
              <option value="all">All Games</option>
              {completeData.gamesName.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
            {error.game && (
              <p className="text-red-500 text-sm">{error?.game}</p>
            )}
          </div>

          {/* User Dropdown */}
          <div className="flex w-full flex-col" ref={dropdownRef}>
            <h2 className="text-sm font-medium text-gray-700 mb-1">
              User List
            </h2>
            <div className="relative w-full">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
                >
                  <span>
                    {selectedUser
                      ? `${selectedUser.user_name} (${selectedUser.mobile})`
                      : "Select User"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      isDropdownOpen_state ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {selectedUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(null);
                    }}
                    className="px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
                    title="Clear user filter"
                  >
                    Clear
                  </button>
                )}
              </div>

              {isDropdownOpen_state && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
                  <div className="p-2">
                    <input
                      type="text"
                      placeholder="Search user..."
                      value={searchText_state}
                      onChange={(e) => handleUserSearch(e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
                    />
                  </div>

                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user: any) => (
                      <button
                        key={user._id}
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setIsDropdownOpen_state(false);
                          setSearchText_state("");
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
                      >
                        {user.user_name} ({user.mobile})
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-gray-500">
                      {searchText_state ? "No users found" : "Loading users..."}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${
              isSubmitting ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting && (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            )}
            Submit
          </button>
        </div>
      </section>

      {/* Table section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Jackpot Bid History List
        </h2>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {/* Refund All - Show when ALL bids across all pages are selected */}
          {selectedBids.length === allIds.length && allIds.length > 0 && (
            <button
              onClick={revertMultipleBids}
              disabled={isMultipleReverting}
              className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${
                isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {isMultipleReverting && (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              )}
              Refund All ({selectedBids.length})
            </button>
          )}

          {/* Multiple Revert - Show when some but not all bids are selected */}
          {selectedBids.length > 0 && selectedBids.length < allIds.length && (
            <button
              onClick={revertMultipleBids}
              disabled={isMultipleReverting}
              className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${
                isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {isMultipleReverting && (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              )}
              Revert Selected ({selectedBids.length})
            </button>
          )}
        </div>

        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          {/* Entries */}
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">
              Show
            </label>
            <select
              id="entries"
              className="border border-gray-300 rounded px-2 py-1"
              value={showEntries.length}
              onChange={(e) =>
                setShowEntries((prev) => ({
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

          <div className="flex gap-2">
            {/* Search */}
            <div className="flex items-center text-sm">
              <label htmlFor="search" className="mr-2 text-gray-600">
                Search:
              </label>
              <input
                id="search"
                type="text"
                placeholder="Search here..."
                className="border border-gray-300 rounded px-2 py-1"
                onChange={(e) =>
                  setShowEntries((prev) => ({
                    ...prev,
                    searchValue: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
            <thead className="bg-gray-100">
              <tr>
                <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    onChange={handleSelectAll}
                    className="h-4 w-4"
                  />
                </th>
                {[
                  { label: "#", sortable: false },
                  { label: "User Name", sortable: true },
                  { label: "Mobile", sortable: true },
                  { label: "Game", sortable: true },
                  { label: "Session", sortable: true },
                  { label: "Digits", sortable: true },
                  { label: "Type", sortable: true },
                  { label: "Amount", sortable: true },
                  { label: "Date", sortable: true },
                  { label: "Actions", sortable: false },
                ].map((col, i) => (
                  <th
                    key={i}
                    className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${
                      col.sortable ? "cursor-pointer min-w-[100px]" : ""
                    }`}
                    onClick={() => col.sortable && orderDirHandler(i)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.sortable && showEntries.fieldIndex === i ? (
                        showEntries.order === 1 ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )
                      ) : (
                        col.sortable && (
                          <ChevronDown size={14} className="opacity-30" />
                        )
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state ? (
                bidData.length > 0 ? (
                  bidData.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="border-r border-gray-200 px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={isBidSelected(item.id)}
                          onChange={() => handleSelectBid(item.id)}
                          className="h-4 w-4"
                        />
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {index + 1}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        <Link
                          to={`/dashboard/view-user/${item.userDB_id}`}
                          className="text-blue-600 hover:underline"
                        >
                          {item.user_name}
                        </Link>
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.mobile}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.game_name}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.session}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.digits}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.type}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        ₹{Number(item.points).toFixed(2)}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.date}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        <button
                          onClick={() => revertSingleBid(item.id, item)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                        >
                          Revert
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="text-center py-6 text-gray-500">
                      No data available
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={10} className="text-center py-6">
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

export default GalidisswarBidRevert;
