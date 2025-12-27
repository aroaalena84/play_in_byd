import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import Pagination from "../../components/pagination";
import { ChevronDown, ChevronUp } from "lucide-react";
import { options } from "../../utils/otherFix_values";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import Fail_top_right_message from "../../utils/fail_top_right_message";

type ShowEntriesState = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
};

type CompleteDataState = {
  recordsFiltered: number;
  limit: number;
  gamesName: any[];
  users: any[];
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

const BidRevert = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);
  const [gameNames, setgameNames] = useState<any[]>([]);

  const today = new Date().toISOString().split("T")[0];

  const [selectedGame, setSelectedGame] = useState("all");
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [appliedFilters, setAppliedFilters] = useState({
    game: "all",
    date: today,
    user: null as any | null,
  });

  const [showEntries, setShowEntries] = useState<ShowEntriesState>({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: -1,
    order: -1,
  });

  const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
    bid_management: 1,
  });

  const [completeData, setCompleteData] = useState<CompleteDataState>({
    recordsFiltered: 0,
    limit: 10,
    gamesName: [],
    users: [],
  });

  const [bidData, setBidData] = useState<any[]>([]);
  const [allIds, setAllIds] = useState<any[]>([]);

  const [customLoader_state, setCustomLoader_state] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<{ date?: string }>({});

  const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
  const [searchText_state, setSearchText_state] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement | null>(null);

  const [selectedBids, setSelectedBids] = useState<string[]>([]);
  const [isMultipleReverting, setIsMultipleReverting] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  // NEW: Track current page bids for proper selection display
  // const [currentPageBidIds, setCurrentPageBidIds] = useState<string[]>([]);

  // Helper function to format bid number based on pana type
  const getBidNumber = (item: any) => {
    return item.digit;
    // switch (item.pana) {
    //   case 'Single Digit':
    //     return item.session === 'Open' ? item.open_digit : item.close_digit;
    //   case 'Jodi Digit':
    //   case 'Group Jodi':
    //   case 'Red Bracket':
    //     return `${item.open_digit}-${item.close_digit}`;
    //   case 'Single Pana':
    //   case 'Double Pana':
    //   case 'Triple Pana':
    //     return item.session === 'Open' ? item.open_digit : item.close_digit;
    //   case 'Full Sangam':
    //     return `${item.open_digit}-${item.close_digit}`;
    //   case 'Half Sangam':
    //     return `${item.open_digit}-${item.close_digit}`;
    //   default:
    //     return 'N/A';
    // }
  };

  // Fetch bid history from API
  const fetchBidHistory = async (page: number, filters = appliedFilters) => {
    console.log("🔄 fetchBidHistory called with:", { page, filters });

    if (!filters.date) {
      setError({ date: "Please select a date and Submit" });
      return;
    } else {
      setError({});
    }

    setCustomLoader_state(false);
    try {
      const payload: any = {
        start_date: filters.date,
        end_date: filters.date,
        selected_gameDB_id: filters.game !== "all" ? filters.game : "",
        selected_gameType: "",
        min_amount: "",
        start: page,
        length: showEntries.length,
        fieldIndex: showEntries.fieldIndex !== -1 ? showEntries.fieldIndex : 0,
        order: showEntries.order !== -1 ? showEntries.order : -1,
        searchValue: showEntries.searchValue,
        accessing: "6-2"
      };

      if (filters.user && filters.user._id) {
        payload.userDB_id = filters.user._id;
      }

      const resp = await axiosHandle.post(
        "admin/get-bid-history-data",
        payload,
        "get bid history"
      );

      if (resp?.success && resp?.data) {
        setAllIds(resp.all_ids || []);

        const transformedData = resp.data.map((item: any) => ({
          id: item._id,
          date: new Date(item.bid_date).toISOString().split('T')[0],
          userDB_id: item.userDB_id,
          user_name: item.user_name,
          mobile: item.mobile || "N/A",
          market: item.pana,
          session: item.session,
          game: item.game_name,
          number: getBidNumber(item),
          amount: item.points,
          bid_tx_id: item.bid_tx_id,
          originalData: item
        }));
        console.log("🚀 ~ fetchBidHistory ~ transformedData:", transformedData)

        // NEW: Update current page bid IDs
        // const currentPageIds = transformedData.map((item: any) => item.id);
        // setCurrentPageBidIds(currentPageIds);

        setBidData(transformedData);
        setCompleteData(prev => ({
          ...prev,
          recordsFiltered: resp.recordsFiltered || 0,
          limit: resp.limit || 10
        }));
      } else {
        setBidData([]);
        // setCurrentPageBidIds([]);
        setCompleteData(prev => ({
          ...prev,
          recordsFiltered: 0
        }));
      }
    } catch (err: any) {
      console.error("❌ Error fetching bid history:", err);
      Fail_top_right_message("Failed to load bid history");
      setBidData([]);
      // setCurrentPageBidIds([]);
      setCompleteData(prev => ({
        ...prev,
        recordsFiltered: 0
      }));
    } finally {
      setCustomLoader_state(true);
    }
  };

  const handleSubmit = async () => {
    console.log("🎯 Submit clicked with selections:", {
      selectedGame,
      selectedDate,
      selectedUser: selectedUser ? `${selectedUser.user_name} (${selectedUser._id})` : 'None'
    });

    setIsSubmitting(true);

    if (!selectedDate) {
      setError({ date: "Please select a date" });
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
            <p>• Game: ${bidDataItem.game}</p>
            <p>• Number: ${bidDataItem.number}</p>
            <p>• Amount: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
            <p>• This action cannot be undone!</p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Revert It!",
        cancelButtonText: "Cancel"
      });

      if (result.isConfirmed) {
        Swal.fire({
          title: 'Processing...',
          text: 'Reverting bid and refunding amount',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const payload = {
          bid_id: bidId,
          user_id: bidDataItem.userDB_id,
          amount: bidDataItem.amount,
          game_name: bidDataItem.game,
          bid_date: bidDataItem.date,
          bid_tx_id: bidDataItem.bid_tx_id
        };

        const response = await axiosHandle.post(
          'admin/revert-single-bid',
          payload,
          'Revert Bid'
        );

        if (response?.success) {
          setBidData(prev => prev.filter(bid => bid.id !== bidId));
          setSelectedBids(prev => prev.filter(id => id !== bidId));
          Swal.fire({
            icon: 'success',
            title: 'Bid Reverted!',
            html: `
              <div style="text-align: left;">
                <p><strong>Successfully reverted bid:</strong></p>
                <p>• Refunded: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
                <p>• Amount added to user's wallet</p>
              </div>
            `,
            timer: 3000,
            showConfirmButton: true
          });

          fetchBidHistory(currentPage.bid_management);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: response?.msg || 'Failed to revert bid',
          });
        }
      }
    } catch (error) {
      console.error("Error reverting bid:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to revert bid. Please try again.',
      });
    }
  };

  // FIXED: Multiple bids revert function with correct payload
  // FIXED: Multiple bids revert function with proper bids_data handling
  // FIXED: Multiple bids revert function with proper payload for Refund All
// FIXED: Multiple bids revert function with proper loading states
const revertMultipleBids = async () => {
  if (selectedBids.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'No Bids Selected',
      text: 'Please select at least one bid to revert.',
    });
    return;
  }

  const isSelectAll = selectedBids.length === allIds.length && allIds.length > 0;
  let selectedBidsData = [];
  let totalAmount = 0;
  // let affectedUsersText = '';

  try {
    // Only show loading for "Refund All" where we need to fetch data
    if (isSelectAll) {
      // For "Refund All" - we need to fetch ALL bid data from the server
      console.log("🔄 Fetching all bid data for Refund All...");
      
      Swal.fire({
        title: 'Preparing Data...',
        text: 'Collecting all bid information',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const payload = {
        start_date: appliedFilters.date,
        end_date: appliedFilters.date,
        selected_gameDB_id: appliedFilters.game !== "all" ? appliedFilters.game : "",
        selected_gameType: "",
        min_amount: "",
        start: 1,
        length: 10000, // Large number to get all records
        fieldIndex: 0,
        order: -1,
        searchValue: "",
        get_all_data: true,
        userDB_id:''
      };

      // Add user filter if selected
      if (appliedFilters?.user && appliedFilters?.user?._id) {
        payload.userDB_id = appliedFilters.user._id;
      }

      const resp = await axiosHandle.post(
        "admin/get-bid-history-data",
        payload,
        "get all bid history for refund"
      );

      if (resp?.success && resp?.data) {
        // Transform all bid data to match our structure
        selectedBidsData = resp.data.map((item: any) => ({
          id: item._id,
          userDB_id: item.userDB_id,
          amount: item.points,
          date: new Date(item.bid_date).toISOString().split('T')[0],
          game: item.game_name,
          bid_tx_id: item.bid_tx_id,
          user_name: item.user_name
        }));

        totalAmount = selectedBidsData.reduce((sum: number, bid: any) => sum + Number(bid.amount), 0);
        // affectedUsersText = 'All filtered users';
        
        console.log(`📊 Prepared ${selectedBidsData.length} bids for Refund All`);
      } else {
        throw new Error('Failed to fetch all bid data');
      }

      Swal.close();
    } else {
      // For manual selection - use current page data (no loading needed)
      selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
      totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);
      // affectedUsersText = [...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ');
    }

    // Show confirmation dialog
    const result = await Swal.fire({
      title: `Revert ${isSelectAll ? 'All Filtered' : 'Selected'} Bids?`,
      html: `
        <div style="text-align: left;">
          <p><strong>Revert ${selectedBids.length} bids?</strong></p>
          <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
          <p>• Number of Users: ${isSelectAll ? 'Multiple' : [...new Set(selectedBidsData.map((bid:any) => bid.user_name))].length}</p>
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
        title: 'Processing...',
        text: `Reverting ${selectedBids.length} bids`,
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Create proper payload with ALL required data
      const payload = {
        bid_ids: selectedBids,
        bids_data: selectedBidsData.map((bid:any) => ({
          id: bid.id,
          userDB_id: bid.userDB_id,
          amount: bid.amount,
          game: bid.game,
          date: bid.date,
          bid_tx_id: bid.bid_tx_id
        }))
      };

      console.log("📡 Sending revert payload:", {
        bid_ids_count: payload.bid_ids.length,
        bids_data_count: payload.bids_data.length,
        total_amount: totalAmount
      });

      const response = await axiosHandle.post(
        'admin/revert-multiple-bids',
        payload,
        'Revert Multiple Bids'
      );

      if (response?.success) {
        // Remove reverted bids from UI
        if (isSelectAll) {
          // For Refund All, clear all data
          setBidData([]);
        } else {
          // For manual selection, remove only selected bids
          setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
        }
        
        setSelectedBids([]);

        Swal.fire({
          icon: 'success',
          title: 'Bids Reverted!',
          html: `
            <div style="text-align: left;">
              <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
              <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
              <p>• Amounts added to users' wallets</p>
            </div>
          `,
          timer: 4000,
          showConfirmButton: true
        });

        // Refresh the data
        fetchBidHistory(currentPage.bid_management);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: response?.msg || 'Failed to revert some bids',
        });
      }
    }
  } catch (error) {
    console.error("Error reverting multiple bids:", error);
    Swal.fire({
      icon: 'error',
      title: 'Error!',
      text: 'Failed to revert bids. Please try again.',
    });
  } finally {
    setIsMultipleReverting(false);
  }
};

  // FIXED: Selection handlers with current page awareness
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      // Select all IDs from all pages (for "Refund All")
      setSelectedBids(allIds);
    } else {
      // Deselect all (clear everything)
      setSelectedBids([]);
    }
  };

  const handleSelectBid = (bidId: string) => {
    setSelectedBids(prev =>
      prev.includes(bidId)
        ? prev.filter(id => id !== bidId)
        : [...prev, bidId]
    );
  };

  // NEW: Check if a bid is selected (for current page display)
  const isBidSelected = (bidId: string) => {
    return selectedBids.includes(bidId);
  };

  // NEW: Check if all current page bids are selected
  // const areAllCurrentPageBidsSelected = () => {
  //   if (currentPageBidIds.length === 0) return false;
  //   return currentPageBidIds.every(id => selectedBids.includes(id));
  // };

  // Handle indeterminate state for select all checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      const allSelected = selectedBids.length === allIds.length && allIds.length > 0;
      const noneSelected = selectedBids.length === 0;
      selectAllRef.current.indeterminate = !allSelected && !noneSelected;
      selectAllRef.current.checked = allSelected;
    }
  }, [selectedBids.length, allIds.length]);

  // Clear selections when filters change or data refreshes
  useEffect(() => {
    setSelectedBids([]);
  }, [appliedFilters, currentPage.bid_management]);

  // Rest of your existing code (orderDirHandler, fetchUserList, parseTime, gameList, etc.)
  const orderDirHandler = (index: number) => {
    setShowEntries((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  useEffect(() => {
    if (appliedFilters.date) {
      fetchBidHistory(currentPage.bid_management);
    }
  }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

  useEffect(() => {
    fetchBidHistory(1);
  }, []);

  useEffect(() => {
    setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
  }, [selectedGame, selectedDate, selectedUser]);

  const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
    try {
      const payload = {
        start: page,
        length: pageSize,
        searchValue: searchValue,
        fieldIndex: 0,
        order: -1,
        accessing: "2"
      };

      const resp = await axiosHandle.post(
        "admin/user-list-grid-data",
        payload,
        "User List",
        "2"
      );

      if (resp && resp.data) {
        setCompleteData(prev => ({
          ...prev,
          users: resp.data || [],
          totalUsers: resp.recordsFiltered || resp.data.length
        }));
      } else {
        setCompleteData(prev => ({
          ...prev,
          users: [],
          totalUsers: 0
        }));
      }
    } catch (err: any) {
      console.error("❌ Error fetching users:", err);
      Fail_top_right_message("Failed to load users");
      setCompleteData(prev => ({
        ...prev,
        users: [],
        totalUsers: 0
      }));
    }
  };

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

  const gameList = async () => {
    try {
      const response = await axiosHandle.post('admin/game-name-list-grid-data', {},
        'game names');

      if (response && response.success) {
        const sortedData = [...response.data].sort((a: Game, b: Game) => {
          const timeA = parseTime(a.open_time);
          const timeB = parseTime(b.open_time);
          if (timeA === timeB) {
            return a.game_name.localeCompare(b.game_name);
          }
          const dir = 1;
          return dir * (timeA - timeB);
        });
        setgameNames(sortedData || []);
      }
    } catch (error) {
      console.error("Error loading games:", error);
    }
  }

  const filteredUsers = completeData.users.filter(
    (user: any) =>
      (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
      (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
  );

  const handleUserSearch = (searchText: string) => {
    setSearchText_state(searchText);
    fetchUserList(searchText, 1, 50);
  };

  const exportData = (type: string) => {
    console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
    setExportDropdownOpen(false);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    gameList();
    fetchUserList();
  }, []);

  const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

  return (
    <main className="mx-auto space-y-4">
      {/* Filters section (unchanged) */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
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
            {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
          </div>

          {/* Game */}
          <div className="flex w-full flex-col">
            <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
            >
              <option value="all">All Games</option>
              {gameNames.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
          </div>

          {/* User Dropdown */}
          <div className="flex w-full flex-col" ref={dropdownRef}>
            <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
            <div className="relative w-full">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
                >
                  <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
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
            className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
            Submit
          </button>
        </div>
      </section>

      {/* Table section with FIXED selection logic */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid placed List</h2>
        <div className="flex justify-between items-center w-full">
          {/* Action Buttons */}
          <div className="flex gap-2">
            {/* Refund All - Show when ALL bids across all pages are selected */}
            {selectedBids.length === allIds.length && allIds.length > 0 && (
              <button
                onClick={revertMultipleBids}
                disabled={isMultipleReverting}
                className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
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
                className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                {isMultipleReverting && (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                )}
                Revert Selected ({selectedBids.length})
              </button>
            )}
          </div>

          {/* Export Button */}
          <div className="relative" ref={exportDropdownRef}>
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
            >
              Export
            </button>

            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
                {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => exportData(opt.toLowerCase())}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          {/* Entries */}
          <div className="flex items-center text-sm text-gray-600">
            <label htmlFor="entries" className="mr-2">Show</label>
            <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
              {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
            </select>
            <span className="ml-2">entries</span>
          </div>

          <div className="flex  gap-2">
            {/* Search */}
            <div className="flex items-center text-sm">
              <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
              <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Table with FIXED selection display */}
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
                  { label: "User Name", sortable: false },
                  { label: "Mobile", sortable: true },
                  { label: "Game", sortable: false },
                  { label: "Game Type", sortable: false },
                  { label: "Session", sortable: false },
                  { label: "Digits", sortable: true },
                  { label: "Amount", sortable: true },
                  { label: "Bid_Txn_Id", sortable: false },
                  { label: "Date", sortable: true },
                  { label: "Actions", sortable: false },
                ].map((col, i) => (
                  <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
                    onClick={() => col.sortable && orderDirHandler(i)}>
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.sortable && showEntries.fieldIndex === i ?
                        (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
                        col.sortable && <ChevronDown size={14} className="opacity-30" />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state ? (
                bidData.length > 0 ? (
                  bidData.map((item) => (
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
                        <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
                      <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.bid_tx_id}</td>
                      <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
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
                    <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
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

export default BidRevert;














// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Swal from "sweetalert2";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
// import Fail_top_right_message from "../../utils/fail_top_right_message";

// type ShowEntriesState = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// };

// type CompleteDataState = {
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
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

// const BidRevert = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);

//   const today = new Date().toISOString().split("T")[0];

//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]);
//   const [allIds, setAllIds] = useState<any[]>([]);

//   const [customLoader_state, setCustomLoader_state] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   const [selectedBids, setSelectedBids] = useState<string[]>([]);
//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);
//   const selectAllRef = useRef<HTMLInputElement>(null);

//   // NEW: Track current page bids for proper selection display
//   const [currentPageBidIds, setCurrentPageBidIds] = useState<string[]>([]);

//   // Helper function to format bid number based on pana type
//   const getBidNumber = (item: any) => {
//     switch (item.pana) {
//       case 'Single Digit':
//         return item.session === 'Open' ? item.open_digit : item.close_digit;
//       case 'Jodi Digit':
//       case 'Group Jodi':
//       case 'Red Bracket':
//         return `${item.open_digit}-${item.close_digit}`;
//       case 'Single Pana':
//       case 'Double Pana':
//       case 'Triple Pana':
//         return item.session === 'Open' ? item.open_pana : item.close_pana;
//       case 'Full Sangam':
//         return `Open: ${item.open_pana}, Close: ${item.close_pana}`;
//       case 'Half Sangam':
//         return `Digit: ${item.open_digit}, Pana: ${item.close_pana}`;
//       default:
//         return 'N/A';
//     }
//   };

//   // Fetch bid history from API
//   const fetchBidHistory = async (page: number, filters = appliedFilters) => {
//     console.log("🔄 fetchBidHistory called with:", { page, filters });

//     if (!filters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     try {
//       const payload: any = {
//         start_date: filters.date,
//         end_date: filters.date,
//         selected_gameDB_id: filters.game !== "all" ? filters.game : "",
//         selected_gameType: "",
//         min_amount: "",
//         start: page,
//         length: showEntries.length,
//         fieldIndex: showEntries.fieldIndex !== -1 ? showEntries.fieldIndex : 0,
//         order: showEntries.order !== -1 ? showEntries.order : -1,
//         searchValue: showEntries.searchValue
//       };

//       if (filters.user && filters.user._id) {
//         payload.userDB_id = filters.user._id;
//       }

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get bid history"
//       );

//       if (resp?.success && resp?.data) {
//         setAllIds(resp.all_ids || []);

//         const transformedData = resp.data.map((item: any) => ({
//           id: item._id,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           userDB_id: item.userDB_id,
//           user_name: item.user_name,
//           mobile: item.mobile || "N/A",
//           market: item.pana,
//           session: item.session,
//           game: item.game_name,
//           number: getBidNumber(item),
//           amount: item.points,
//           bid_tx_id: item.bid_tx_id,
//           originalData: item
//         }));

//         // NEW: Update current page bid IDs
//         const currentPageIds = transformedData.map((item: any) => item.id);
//         setCurrentPageBidIds(currentPageIds);

//         setBidData(transformedData);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: resp.recordsFiltered || 0,
//           limit: resp.limit || 10
//         }));
//       } else {
//         setBidData([]);
//         setCurrentPageBidIds([]);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching bid history:", err);
//       Fail_top_right_message("Failed to load bid history");
//       setBidData([]);
//       setCurrentPageBidIds([]);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: 0
//       }));
//     } finally {
//       setCustomLoader_state(true);
//     }
//   };

//   const handleSubmit = async () => {
//     console.log("🎯 Submit clicked with selections:", {
//       selectedGame,
//       selectedDate,
//       selectedUser: selectedUser ? `${selectedUser.user_name} (${selectedUser._id})` : 'None'
//     });

//     setIsSubmitting(true);

//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});

//     const newFilters = {
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     };

//     setAppliedFilters(newFilters);
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     setSelectedBids([]); // Clear selections on new filter

//     await fetchBidHistory(1, newFilters);
//     setIsSubmitting(false);
//   };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidDataItem: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Bid Details:</strong></p>
//             <p>• User: ${bidDataItem.user_name}</p>
//             <p>• Game: ${bidDataItem.game}</p>
//             <p>• Number: ${bidDataItem.number}</p>
//             <p>• Amount: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidDataItem.userDB_id,
//           amount: bidDataItem.amount,
//           game_name: bidDataItem.game,
//           bid_date: bidDataItem.date,
//           bid_tx_id: bidDataItem.bid_tx_id
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted bid:</strong></p>
//                 <p>• Refunded: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//                 <p>• Amount added to user's wallet</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // FIXED: Multiple bids revert function with correct payload
//   // FIXED: Multiple bids revert function with proper bids_data handling
//   // FIXED: Multiple bids revert function with proper payload for Refund All
// // FIXED: Multiple bids revert function with proper loading states
// const revertMultipleBids = async () => {
//   if (selectedBids.length === 0) {
//     Swal.fire({
//       icon: 'warning',
//       title: 'No Bids Selected',
//       text: 'Please select at least one bid to revert.',
//     });
//     return;
//   }

//   const isSelectAll = selectedBids.length === allIds.length && allIds.length > 0;
//   let selectedBidsData = [];
//   let totalAmount = 0;
//   let affectedUsersText = '';

//   try {
//     // Only show loading for "Refund All" where we need to fetch data
//     if (isSelectAll) {
//       // For "Refund All" - we need to fetch ALL bid data from the server
//       console.log("🔄 Fetching all bid data for Refund All...");
      
//       Swal.fire({
//         title: 'Preparing Data...',
//         text: 'Collecting all bid information',
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         }
//       });

//       const payload = {
//         start_date: appliedFilters.date,
//         end_date: appliedFilters.date,
//         selected_gameDB_id: appliedFilters.game !== "all" ? appliedFilters.game : "",
//         selected_gameType: "",
//         min_amount: "",
//         start: 1,
//         length: 10000, // Large number to get all records
//         fieldIndex: 0,
//         order: -1,
//         searchValue: "",
//         get_all_data: true,
//         userDB_id:''
//       };

//       // Add user filter if selected
//       if (appliedFilters?.user && appliedFilters?.user?._id) {
//         payload?.userDB_id = appliedFilters?.user._id;
//       }

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get all bid history for refund"
//       );

//       if (resp?.success && resp?.data) {
//         // Transform all bid data to match our structure
//         selectedBidsData = resp.data.map((item: any) => ({
//           id: item._id,
//           userDB_id: item.userDB_id,
//           amount: item.points,
//           game: item.game_name,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           bid_tx_id: item.bid_tx_id,
//           user_name: item.user_name
//         }));

//         totalAmount = selectedBidsData.reduce((sum: number, bid: any) => sum + Number(bid.amount), 0);
//         affectedUsersText = 'All filtered users';
        
//         console.log(`📊 Prepared ${selectedBidsData.length} bids for Refund All`);
//       } else {
//         throw new Error('Failed to fetch all bid data');
//       }

//       Swal.close();
//     } else {
//       // For manual selection - use current page data (no loading needed)
//       selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
//       totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);
//       affectedUsersText = [...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ');
//     }

//     // Show confirmation dialog
//     const result = await Swal.fire({
//       title: `Revert ${isSelectAll ? 'All Filtered' : 'Selected'} Bids?`,
//       html: `
//         <div style="text-align: left;">
//           <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//           <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
//           <p>• Number of Users: ${isSelectAll ? 'Multiple' : [...new Set(selectedBidsData.map(bid => bid.user_name))].length}</p>
//           <p>• This action cannot be undone!</p>
//         </div>
//       `,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonText: `Revert ${selectedBids.length} Bids`,
//       cancelButtonText: "Cancel",
//       confirmButtonColor: "#d33",
//     });

//     if (result.isConfirmed) {
//       setIsMultipleReverting(true);
//       Swal.fire({
//         title: 'Processing...',
//         text: `Reverting ${selectedBids.length} bids`,
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         }
//       });

//       // Create proper payload with ALL required data
//       const payload = {
//         bid_ids: selectedBids,
//         bids_data: selectedBidsData.map(bid => ({
//           id: bid.id,
//           userDB_id: bid.userDB_id,
//           amount: bid.amount,
//           game: bid.game,
//           date: bid.date,
//           bid_tx_id: bid.bid_tx_id
//         }))
//       };

//       console.log("📡 Sending revert payload:", {
//         bid_ids_count: payload.bid_ids.length,
//         bids_data_count: payload.bids_data.length,
//         total_amount: totalAmount
//       });

//       const response = await axiosHandle.post(
//         'admin/revert-multiple-bids',
//         payload,
//         'Revert Multiple Bids'
//       );

//       if (response?.success) {
//         // Remove reverted bids from UI
//         if (isSelectAll) {
//           // For Refund All, clear all data
//           setBidData([]);
//         } else {
//           // For manual selection, remove only selected bids
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//         }
        
//         setSelectedBids([]);

//         Swal.fire({
//           icon: 'success',
//           title: 'Bids Reverted!',
//           html: `
//             <div style="text-align: left;">
//               <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//               <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
//               <p>• Amounts added to users' wallets</p>
//             </div>
//           `,
//           timer: 4000,
//           showConfirmButton: true
//         });

//         // Refresh the data
//         fetchBidHistory(currentPage.bid_management);
//       } else {
//         Swal.fire({
//           icon: 'error',
//           title: 'Error!',
//           text: response?.msg || 'Failed to revert some bids',
//         });
//       }
//     }
//   } catch (error) {
//     console.error("Error reverting multiple bids:", error);
//     Swal.fire({
//       icon: 'error',
//       title: 'Error!',
//       text: 'Failed to revert bids. Please try again.',
//     });
//   } finally {
//     setIsMultipleReverting(false);
//   }
// };

//   // FIXED: Selection handlers with current page awareness
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       // Select all IDs from all pages (for "Refund All")
//       setSelectedBids(allIds);
//     } else {
//       // Deselect all (clear everything)
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // NEW: Check if a bid is selected (for current page display)
//   const isBidSelected = (bidId: string) => {
//     return selectedBids.includes(bidId);
//   };

//   // NEW: Check if all current page bids are selected
//   const areAllCurrentPageBidsSelected = () => {
//     if (currentPageBidIds.length === 0) return false;
//     return currentPageBidIds.every(id => selectedBids.includes(id));
//   };

//   // Handle indeterminate state for select all checkbox
//   useEffect(() => {
//     if (selectAllRef.current) {
//       const allSelected = selectedBids.length === allIds.length && allIds.length > 0;
//       const noneSelected = selectedBids.length === 0;
//       selectAllRef.current.indeterminate = !allSelected && !noneSelected;
//       selectAllRef.current.checked = allSelected;
//     }
//   }, [selectedBids.length, allIds.length]);

//   // Clear selections when filters change or data refreshes
//   useEffect(() => {
//     setSelectedBids([]);
//   }, [appliedFilters, currentPage.bid_management]);

//   // Rest of your existing code (orderDirHandler, fetchUserList, parseTime, gameList, etc.)
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };

//   useEffect(() => {
//     if (appliedFilters.date) {
//       fetchBidHistory(currentPage.bid_management);
//     }
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   useEffect(() => {
//     fetchBidHistory(1);
//   }, []);

//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data || [],
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       } else {
//         setCompleteData(prev => ({
//           ...prev,
//           users: [],
//           totalUsers: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching users:", err);
//       Fail_top_right_message("Failed to load users");
//       setCompleteData(prev => ({
//         ...prev,
//         users: [],
//         totalUsers: 0
//       }));
//     }
//   };

//   const parseTime = (timeStr: string): number => {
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

//   const gameList = async () => {
//     try {
//       const response = await axiosHandle.post('admin/game-name-list-grid-data', {},
//         'game names');

//       if (response && response.success) {
//         const sortedData = [...response.data].sort((a: Game, b: Game) => {
//           const timeA = parseTime(a.open_time);
//           const timeB = parseTime(b.open_time);
//           if (timeA === timeB) {
//             return a.game_name.localeCompare(b.game_name);
//           }
//           const dir = 1;
//           return dir * (timeA - timeB);
//         });
//         setgameNames(sortedData || []);
//       }
//     } catch (error) {
//       console.error("Error loading games:", error);
//     }
//   }

//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
//       (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50);
//   };

//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   useEffect(() => {
//     gameList();
//     fetchUserList();
//   }, []);

//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters section (unchanged) */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                   className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//                 >
//                   <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                   <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//                 </button>
//                 {selectedUser && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setSelectedUser(null);
//                     }}
//                     className="px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
//                     title="Clear user filter"
//                   >
//                     Clear
//                   </button>
//                 )}
//               </div>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table section with FIXED selection logic */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid placed List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Action Buttons */}
//           <div className="flex gap-2">
//             {/* Refund All - Show when ALL bids across all pages are selected */}
//             {selectedBids.length === allIds.length && allIds.length > 0 && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All ({selectedBids.length})
//               </button>
//             )}

//             {/* Multiple Revert - Show when some but not all bids are selected */}
//             {selectedBids.length > 0 && selectedBids.length < allIds.length && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table with FIXED selection display */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//                   <input
//                     ref={selectAllRef}
//                     type="checkbox"
//                     onChange={handleSelectAll}
//                     className="h-4 w-4"
//                   />
//                 </th>
//                 {[
//                   { label: "Date", sortable: true },
//                   { label: "User Name", sortable: true },
//                   { label: "Mobile", sortable: true },
//                   { label: "Market", sortable: true },
//                   { label: "Session", sortable: true },
//                   { label: "Game", sortable: true },
//                   { label: "Number", sortable: true },
//                   { label: "Amount", sortable: true },
//                   { label: "Actions", sortable: false },
//                 ].map((col, i) => (
//                   <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//                     onClick={() => col.sortable && orderDirHandler(i)}>
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable && showEntries.fieldIndex === i ?
//                         (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//                         col.sortable && <ChevronDown size={14} className="opacity-30" />}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.length > 0 ? (
//                   bidData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="border-r border-gray-200 px-3 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           checked={isBidSelected(item.id)}
//                           onChange={() => handleSelectBid(item.id)}
//                           className="h-4 w-4"
//                         />
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <button
//                           onClick={() => revertSingleBid(item.id, item)}
//                           className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//                         >
//                           Revert
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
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

// export default BidRevert;





// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Swal from "sweetalert2";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
// // import Success_top_right_message from "../../utils/success_top_right_message";
// import Fail_top_right_message from "../../utils/fail_top_right_message";

// type ShowEntriesState = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// };

// type CompleteDataState = {
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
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
// const BidRevert = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);

//   // Default today date (YYYY-MM-DD)
//   const today = new Date().toISOString().split("T")[0];

//   // UI states (these are the controls the user edits)
//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   // "Applied" filters — only updated when Submit is clicked (or on first load)
//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   // table / paging / sorting / search states
//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   // UI data / lookups
//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]); // visible (paginated) rows
//   const [allIds, setAllIds] = useState<any[]>([]); // api response all ids

//   const [customLoader_state, setCustomLoader_state] = useState(true); // true = data shown
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   // const [isRefunding, setIsRefunding] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   // user dropdown controls
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Export dropdown state
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // Selection states for bid revert
//   const [selectedBids, setSelectedBids] = useState<string[]>([]);

//   useEffect(() => {
//     console.log("Selected Bids changed:", selectedBids);
//   }, [selectedBids])


//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);

//   const selectAllRef = useRef<HTMLInputElement>(null);

//   // Helper function to format bid number based on pana type
//   const getBidNumber = (item: any) => {
//     switch (item.pana) {
//       case 'Single Digit':
//         return item.session === 'Open' ? item.open_digit : item.close_digit;

//       case 'Jodi Digit':
//       case 'Group Jodi':
//       case 'Red Bracket':
//         return `${item.open_digit}-${item.close_digit}`;

//       case 'Single Pana':
//       case 'Double Pana':
//       case 'Triple Pana':
//         return item.session === 'Open' ? item.open_pana : item.close_pana;

//       case 'Full Sangam':
//         return `Open: ${item.open_pana}, Close: ${item.close_pana}`;

//       case 'Half Sangam':
//         return `Digit: ${item.open_digit}, Pana: ${item.close_pana}`;

//       default:
//         return 'N/A';
//     }
//   };

//   // Fetch bid history from API - FIXED: Proper filtering logic
//   // Fetch bid history from API - FIXED: Proper user filtering
//   const fetchBidHistory = async (page: number, filters = appliedFilters) => {
//     console.log("🔄 fetchBidHistory called with:", { page, filters });

//     // validate applied date exists
//     if (!filters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     try {
//       const payload: any = {
//         start_date: filters.date,
//         end_date: filters.date,
//         selected_gameDB_id: filters.game !== "all" ? filters.game : "",
//         selected_gameType: "",
//         min_amount: "",
//         start: page,
//         length: showEntries.length,
//         fieldIndex: showEntries.fieldIndex !== -1 ? showEntries.fieldIndex : 0,
//         order: showEntries.order !== -1 ? showEntries.order : -1,
//         searchValue: showEntries.searchValue
//       };

//       // FIXED: Add user filter if selected - using the correct field name
//       if (filters.user && filters.user._id) {
//         // The API expects userDB_id in the payload for filtering
//         payload.userDB_id = filters.user._id;
//         console.log("👤 Filtering by user:", filters.user._id, filters.user.user_name);
//       }

//       console.log("📡 Sending payload to API:", payload);

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get bid history"
//       );

//       console.log("📡 API Response:", resp);

//       if (resp?.success && resp?.data) {

//         // set all ids from response

//         setAllIds(resp.all_ids || []);


//         // Transform API data to match our table structure
//         const transformedData = resp.data.map((item: any) => ({
//           id: item._id,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           userDB_id: item.userDB_id,
//           user_name: item.user_name,
//           mobile: item.mobile || "N/A",
//           market: item.pana,
//           session: item.session,
//           game: item.game_name,
//           number: getBidNumber(item),
//           amount: item.points,
//           bid_tx_id: item.bid_tx_id,
//           originalData: item
//         }));

//         console.log("🔄 Transformed data:", transformedData);
//         console.log("📊 Total records found:", resp.recordsFiltered);

//         setBidData(transformedData);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: resp.recordsFiltered || 0,
//           limit: resp.limit || 10
//         }));
//       } else {
//         console.log("❌ No data found in response");
//         setBidData([]);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching bid history:", err);
//       console.error("❌ Error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load bid history");
//       setBidData([]);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: 0
//       }));
//     } finally {
//       setCustomLoader_state(true);
//     }
//   };

//   // Submit handler: set applied filters and fetch page 1 - FIXED: Immediate API call
//   // const handleSubmit = async () => {
//   //   console.log("🎯 Submit clicked with selections:", {
//   //     selectedGame,
//   //     selectedDate,
//   //     selectedUser
//   //   });

//   //   setIsSubmitting(true);

//   //   // validate selectedDate before applying
//   //   if (!selectedDate) {
//   //     setError({ date: "Please select a date" });
//   //     setIsSubmitting(false);
//   //     return;
//   //   }
//   //   setError({});

//   //   // Create the new filters object
//   //   const newFilters = {
//   //     game: selectedGame,
//   //     date: selectedDate,
//   //     user: selectedUser,
//   //   };

//   //   console.log("🎯 Setting new filters:", newFilters);

//   //   // Set applied filters and immediately use them for API call
//   //   setAppliedFilters(newFilters);

//   //   // Reset page to 1 and clear selections
//   //   setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   //   setSelectedBids([]);

//   //   // Call API immediately with the new filters (don't wait for state update)
//   //   await fetchBidHistory(1, newFilters);

//   //   setIsSubmitting(false);
//   // };

//   // Submit handler - Enhanced with better logging


//   const handleSubmit = async () => {
//     console.log("🎯 Submit clicked with selections:", {
//       selectedGame,
//       selectedDate,
//       selectedUser: selectedUser ? `${selectedUser.user_name} (${selectedUser._id})` : 'None'
//     });

//     setIsSubmitting(true);

//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});

//     const newFilters = {
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     };

//     console.log("🎯 Setting new filters:", newFilters);

//     setAppliedFilters(newFilters);
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     setSelectedBids([]);

//     // Call API immediately with the new filters
//     await fetchBidHistory(1, newFilters);

//     setIsSubmitting(false);
//   };

//   // Refund All (simulated) - This would revert ALL bids for the applied filters
//   // const refundAmount = async () => {
//   //   if (!appliedFilters.date) return;

//   //   try {
//   //     // setIsRefunding(true);

//   //     const result = await Swal.fire({
//   //       title: "Revert All Bids?",
//   //       html: `
//   //         <div style="text-align: left;">
//   //           <p><strong>Revert ALL ${bidData.length} bids for ${appliedFilters.date}?</strong></p>
//   //           <p>• Total Amount: ₹${bidData.reduce((sum, bid) => sum + Number(bid.amount), 0).toFixed(2)}</p>
//   //           <p>• This action cannot be undone!</p>
//   //         </div>
//   //       `,
//   //       icon: "warning",
//   //       showCancelButton: true,
//   //       confirmButtonText: "Revert All Bids",
//   //       cancelButtonText: "Cancel"
//   //     });

//   //     if (result.isConfirmed) {
//   //       // Here you would call your bulk revert API
//   //       // For now, we'll simulate success
//   //       setTimeout(() => {
//   //         Success_top_right_message("All Bids Reverted Successfully");
//   //         fetchBidHistory(currentPage.bid_management);
//   //         // setIsRefunding(false);
//   //       }, 700);
//   //     } else {
//   //       // setIsRefunding(false);
//   //     }
//   //   } catch (err) {
//   //     Fail_top_right_message("Refund Failed");
//   //     // setIsRefunding(false);
//   //   }
//   // };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidDataItem: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Bid Details:</strong></p>
//             <p>• User: ${bidDataItem.user_name}</p>
//             <p>• Game: ${bidDataItem.game}</p>
//             <p>• Number: ${bidDataItem.number}</p>
//             <p>• Amount: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidDataItem.userDB_id,
//           amount: bidDataItem.amount,
//           game_name: bidDataItem.game,
//           bid_date: bidDataItem.date,
//           bid_tx_id: bidDataItem.bid_tx_id
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           // Remove the bid from UI
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           // Remove from selected bids if present
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted bid:</strong></p>
//                 <p>• Refunded: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//                 <p>• Amount added to user's wallet</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // Multiple bids revert function
//   const revertMultipleBids = async () => {
//     if (selectedBids.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'No Bids Selected',
//         text: 'Please select at least one bid to revert.',
//       });
//       return;
//     }

//     const isSelectAll = selectedBids.length === allIds.length && allIds.length > 0;
//     const selectedBidsData = isSelectAll ? [] : bidData.filter(bid => selectedBids.includes(bid.id));
//     const totalAmount = isSelectAll
//       ? 'All filtered bids (total calculated by system)'
//       : selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);
//     const affectedUsersText = isSelectAll
//       ? 'All filtered users'
//       : [...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ');

//     try {
//       const result = await Swal.fire({
//         title: `Revert ${isSelectAll ? 'All Filtered' : 'Selected'} Bids?`,
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//             <p>• Total Amount: ${isSelectAll ? totalAmount : `₹${totalAmount.toFixed(2)}`}</p>
//             <p>• Affected Users: ${affectedUsersText}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: `Revert ${selectedBids.length} Bids`,
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         setIsMultipleReverting(true);
//         Swal.fire({
//           title: 'Processing...',
//           text: `Reverting ${selectedBids.length} bids`,
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload: any = {
//           bid_ids: selectedBids,
//         };

//         if (!isSelectAll) {
//           payload.bids_data = selectedBidsData.map(bid => ({
//             id: bid.id,
//             userDB_id: bid.userDB_id,
//             amount: bid.amount,
//             game: bid.game,
//             date: bid.date,
//             bid_tx_id: bid.bid_tx_id
//           }));
//         }

//         const response = await axiosHandle.post(
//           'admin/revert-multiple-bids',
//           payload,
//           'Revert Multiple Bids'
//         );

//         if (response?.success) {
//           // Remove reverted bids from UI
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//           setSelectedBids([]);

//           Swal.fire({
//             icon: 'success',
//             title: 'Bids Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//                 <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || (isSelectAll ? 'Calculated by system' : totalAmount.toFixed(2))}</p>
//                 <p>• Amounts added to users' wallets</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert some bids',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting multiple bids:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bids. Please try again.',
//       });
//     } finally {
//       setIsMultipleReverting(false);
//     }
//   };

//   // Selection handlers
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       setSelectedBids(allIds);
//     } else {
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // handle sorting header click
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };

//   // FIXED: Only fetch when pagination/sorting/search changes, using current appliedFilters
//   useEffect(() => {
//     console.log("🔄 useEffect triggered for pagination/sorting/search");
//     if (appliedFilters.date) {
//       fetchBidHistory(currentPage.bid_management);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   // FIXED: Initial load - only call once with default filters
//   useEffect(() => {
//     console.log("🚀 Initial page load");
//     fetchBidHistory(1);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Reset page to 1 when user changes the top filters (but do not auto-fetch)
//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   // Handle indeterminate state for select all checkbox
//   useEffect(() => {
//     if (selectAllRef.current) {
//       const allSelected = selectedBids.length === allIds.length && allIds.length > 0;
//       const noneSelected = selectedBids.length === 0;
//       selectAllRef.current.indeterminate = !allSelected && !noneSelected;
//       selectAllRef.current.checked = allSelected;
//     }
//   }, [selectedBids.length, allIds.length]);

//   // User management functions
//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       console.log("👥 Fetching users with payload:", payload);

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       console.log("👥 Users API response:", resp);

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data || [],
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       } else {
//         setCompleteData(prev => ({
//           ...prev,
//           users: [],
//           totalUsers: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching users:", err);
//       console.error("❌ User API error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load users");
//       setCompleteData(prev => ({
//         ...prev,
//         users: [],
//         totalUsers: 0
//       }));
//     }
//   };



//   const parseTime = (timeStr: string): number => {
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
//   const gameList = async () => {
//     try {
//       // const resp = await axiosHandle.get(
//       //   "admin/get-game-list",
//       //   "Winning Prediction",
//       //   "5"
//       // );
//       // setgameNames(resp.gamesName);
//       // console.log("resp from getGameList", resp.gamesName);
//       const response = await axiosHandle.post('admin/game-name-list-grid-data', {},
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
//         setgameNames(sortedData || []);

//       }
//     } catch (error) {
//       console.error("Error loading games:", error);
//     }
//   }

//   // filtered users for dropdown search
//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
//       (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50);
//   };

//   // export placeholder
//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   // dropdown outside click
//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   // Initialize data
//   useEffect(() => {
//     gameList();
//     fetchUserList();
//   }, []);

//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown with Search */}
//           {/* <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//               </button>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any, i: number) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div> */}


//           {/* User Dropdown with Search - Updated with Clear button */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                   className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//                 >
//                   <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                   <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//                 </button>
//                 {selectedUser && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setSelectedUser(null);
//                       console.log("🧹 User filter cleared");
//                     }}
//                     className="px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
//                     title="Clear user filter"
//                   >
//                     Clear
//                   </button>
//                 )}
//               </div>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                           console.log("👤 User selected:", user.user_name);
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>



//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid placed List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Action Buttons (left side) */}
//           <div className="flex gap-2">
//             {/* Refund All */}
//             {selectedBids.length == allIds.length && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert All Bids
//               </button>
//             )}

//             {/* Multiple Revert */}
//             {selectedBids.length > 0 && selectedBids.length < allIds.length && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button (right side) */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//                   <input
//                     ref={selectAllRef}
//                     type="checkbox"
//                     onChange={handleSelectAll}
//                     className="h-4 w-4"
//                   />
//                 </th>
//                 {[
//                   { label: "Date", sortable: true },
//                   { label: "User Name", sortable: true },
//                   { label: "Mobile", sortable: true },
//                   { label: "Market", sortable: true },
//                   { label: "Session", sortable: true },
//                   { label: "Game", sortable: true },
//                   { label: "Number", sortable: true },
//                   { label: "Amount", sortable: true },
//                   { label: "Actions", sortable: false },
//                 ].map((col, i) => (
//                   <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//                     onClick={() => col.sortable && orderDirHandler(i)}>
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable && showEntries.fieldIndex === i ?
//                         (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//                         col.sortable && <ChevronDown size={14} className="opacity-30" />}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.length > 0 ? (
//                   bidData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="border-r border-gray-200 px-3 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           checked={selectedBids.includes(item.id)}
//                           onChange={() => handleSelectBid(item.id)}
//                           className="h-4 w-4"
//                         />
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <button
//                           onClick={() => revertSingleBid(item.id, item)}
//                           className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//                         >
//                           Revert
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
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

// export default BidRevert;









// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Swal from "sweetalert2";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
// // import Success_top_right_message from "../../utils/success_top_right_message";
// import Fail_top_right_message from "../../utils/fail_top_right_message";

// type ShowEntriesState = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// };

// type CompleteDataState = {
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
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
// const BidRevert = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);

//   // Default today date (YYYY-MM-DD)
//   const today = new Date().toISOString().split("T")[0];

//   // UI states (these are the controls the user edits)
//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   // "Applied" filters — only updated when Submit is clicked (or on first load)
//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   // table / paging / sorting / search states
//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   // UI data / lookups
//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]); // visible (paginated) rows
//   const [allIds, setAllIds] = useState<any[]>([]); // api response all ids

//   const [customLoader_state, setCustomLoader_state] = useState(true); // true = data shown
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   // const [isRefunding, setIsRefunding] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   // user dropdown controls
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Export dropdown state
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // Selection states for bid revert
//   const [selectedBids, setSelectedBids] = useState<string[]>([]);
//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);

//   // Helper function to format bid number based on pana type
//   const getBidNumber = (item: any) => {
//     switch (item.pana) {
//       case 'Single Digit':
//         return item.session === 'Open' ? item.open_digit : item.close_digit;

//       case 'Jodi Digit':
//       case 'Group Jodi':
//       case 'Red Bracket':
//         return `${item.open_digit}-${item.close_digit}`;

//       case 'Single Pana':
//       case 'Double Pana':
//       case 'Triple Pana':
//         return item.session === 'Open' ? item.open_pana : item.close_pana;

//       case 'Full Sangam':
//         return `Open: ${item.open_pana}, Close: ${item.close_pana}`;

//       case 'Half Sangam':
//         return `Digit: ${item.open_digit}, Pana: ${item.close_pana}`;

//       default:
//         return 'N/A';
//     }
//   };

//   // Fetch bid history from API - FIXED: Proper filtering logic
//   // Fetch bid history from API - FIXED: Proper user filtering
//   const fetchBidHistory = async (page: number, filters = appliedFilters) => {
//     console.log("🔄 fetchBidHistory called with:", { page, filters });

//     // validate applied date exists
//     if (!filters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     try {
//       const payload: any = {
//         start_date: filters.date,
//         end_date: filters.date,
//         selected_gameDB_id: filters.game !== "all" ? filters.game : "",
//         selected_gameType: "",
//         min_amount: "",
//         start: page,
//         length: showEntries.length,
//         fieldIndex: showEntries.fieldIndex !== -1 ? showEntries.fieldIndex : 0,
//         order: showEntries.order !== -1 ? showEntries.order : -1,
//         searchValue: showEntries.searchValue
//       };

//       // FIXED: Add user filter if selected - using the correct field name
//       if (filters.user && filters.user._id) {
//         // The API expects userDB_id in the payload for filtering
//         payload.userDB_id = filters.user._id;
//         console.log("👤 Filtering by user:", filters.user._id, filters.user.user_name);
//       }

//       console.log("📡 Sending payload to API:", payload);

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get bid history"
//       );

//       console.log("📡 API Response:", resp);

//       if (resp?.success && resp?.data) {

//         // set all ids from response

//         setAllIds(resp.all_ids || []);


//         // Transform API data to match our table structure
//         const transformedData = resp.data.map((item: any) => ({
//           id: item._id,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           userDB_id: item.userDB_id,
//           user_name: item.user_name,
//           mobile: item.mobile || "N/A",
//           market: item.pana,
//           session: item.session,
//           game: item.game_name,
//           number: getBidNumber(item),
//           amount: item.points,
//           bid_tx_id: item.bid_tx_id,
//           originalData: item
//         }));

//         console.log("🔄 Transformed data:", transformedData);
//         console.log("📊 Total records found:", resp.recordsFiltered);

//         setBidData(transformedData);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: resp.recordsFiltered || 0,
//           limit: resp.limit || 10
//         }));
//       } else {
//         console.log("❌ No data found in response");
//         setBidData([]);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching bid history:", err);
//       console.error("❌ Error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load bid history");
//       setBidData([]);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: 0
//       }));
//     } finally {
//       setCustomLoader_state(true);
//     }
//   };

//   // Submit handler: set applied filters and fetch page 1 - FIXED: Immediate API call
//   // const handleSubmit = async () => {
//   //   console.log("🎯 Submit clicked with selections:", {
//   //     selectedGame,
//   //     selectedDate,
//   //     selectedUser
//   //   });

//   //   setIsSubmitting(true);

//   //   // validate selectedDate before applying
//   //   if (!selectedDate) {
//   //     setError({ date: "Please select a date" });
//   //     setIsSubmitting(false);
//   //     return;
//   //   }
//   //   setError({});

//   //   // Create the new filters object
//   //   const newFilters = {
//   //     game: selectedGame,
//   //     date: selectedDate,
//   //     user: selectedUser,
//   //   };

//   //   console.log("🎯 Setting new filters:", newFilters);

//   //   // Set applied filters and immediately use them for API call
//   //   setAppliedFilters(newFilters);

//   //   // Reset page to 1 and clear selections
//   //   setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   //   setSelectedBids([]);

//   //   // Call API immediately with the new filters (don't wait for state update)
//   //   await fetchBidHistory(1, newFilters);

//   //   setIsSubmitting(false);
//   // };

//   // Submit handler - Enhanced with better logging


//   const handleSubmit = async () => {
//     console.log("🎯 Submit clicked with selections:", {
//       selectedGame,
//       selectedDate,
//       selectedUser: selectedUser ? `${selectedUser.user_name} (${selectedUser._id})` : 'None'
//     });

//     setIsSubmitting(true);

//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});

//     const newFilters = {
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     };

//     console.log("🎯 Setting new filters:", newFilters);

//     setAppliedFilters(newFilters);
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     setSelectedBids([]);

//     // Call API immediately with the new filters
//     await fetchBidHistory(1, newFilters);

//     setIsSubmitting(false);
//   };

//   // Refund All (simulated) - This would revert ALL bids for the applied filters
//   // const refundAmount = async () => {
//   //   if (!appliedFilters.date) return;

//   //   try {
//   //     // setIsRefunding(true);

//   //     const result = await Swal.fire({
//   //       title: "Revert All Bids?",
//   //       html: `
//   //         <div style="text-align: left;">
//   //           <p><strong>Revert ALL ${bidData.length} bids for ${appliedFilters.date}?</strong></p>
//   //           <p>• Total Amount: ₹${bidData.reduce((sum, bid) => sum + Number(bid.amount), 0).toFixed(2)}</p>
//   //           <p>• This action cannot be undone!</p>
//   //         </div>
//   //       `,
//   //       icon: "warning",
//   //       showCancelButton: true,
//   //       confirmButtonText: "Revert All Bids",
//   //       cancelButtonText: "Cancel"
//   //     });

//   //     if (result.isConfirmed) {
//   //       // Here you would call your bulk revert API
//   //       // For now, we'll simulate success
//   //       setTimeout(() => {
//   //         Success_top_right_message("All Bids Reverted Successfully");
//   //         fetchBidHistory(currentPage.bid_management);
//   //         // setIsRefunding(false);
//   //       }, 700);
//   //     } else {
//   //       // setIsRefunding(false);
//   //     }
//   //   } catch (err) {
//   //     Fail_top_right_message("Refund Failed");
//   //     // setIsRefunding(false);
//   //   }
//   // };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidDataItem: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Bid Details:</strong></p>
//             <p>• User: ${bidDataItem.user_name}</p>
//             <p>• Game: ${bidDataItem.game}</p>
//             <p>• Number: ${bidDataItem.number}</p>
//             <p>• Amount: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidDataItem.userDB_id,
//           amount: bidDataItem.amount,
//           game_name: bidDataItem.game,
//           bid_date: bidDataItem.date,
//           bid_tx_id: bidDataItem.bid_tx_id
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           // Remove the bid from UI
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           // Remove from selected bids if present
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted bid:</strong></p>
//                 <p>• Refunded: ₹${Number(bidDataItem.amount).toFixed(2)}</p>
//                 <p>• Amount added to user's wallet</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // Multiple bids revert function
//   const revertMultipleBids = async () => {
//     if (selectedBids.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'No Bids Selected',
//         text: 'Please select at least one bid to revert.',
//       });
//       return;
//     }

//     const selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
//     const totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);

//     try {
//       const result = await Swal.fire({
//         title: "Revert Multiple Bids?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//             <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
//             <p>• Affected Users: ${[...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ')}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: `Revert ${selectedBids.length} Bids`,
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         setIsMultipleReverting(true);
//         Swal.fire({
//           title: 'Processing...',
//           text: `Reverting ${selectedBids.length} bids`,
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_ids: selectedBids,
//           bids_data: selectedBidsData.map(bid => ({
//             id: bid.id,
//             userDB_id: bid.userDB_id,
//             amount: bid.amount,
//             game: bid.game,
//             date: bid.date,
//             bid_tx_id: bid.bid_tx_id
//           }))
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-multiple-bids',
//           payload,
//           'Revert Multiple Bids'
//         );

//         if (response?.success) {
//           // Remove reverted bids from UI
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//           setSelectedBids([]);

//           Swal.fire({
//             icon: 'success',
//             title: 'Bids Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//                 <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
//                 <p>• Amounts added to users' wallets</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert some bids',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting multiple bids:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bids. Please try again.',
//       });
//     } finally {
//       setIsMultipleReverting(false);
//     }
//   };

//   // Selection handlers
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       setSelectedBids(allIds);
//     } else {
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // handle sorting header click
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };

//   // FIXED: Only fetch when pagination/sorting/search changes, using current appliedFilters
//   useEffect(() => {
//     console.log("🔄 useEffect triggered for pagination/sorting/search");
//     if (appliedFilters.date) {
//       fetchBidHistory(currentPage.bid_management);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   // FIXED: Initial load - only call once with default filters
//   useEffect(() => {
//     console.log("🚀 Initial page load");
//     fetchBidHistory(1);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Reset page to 1 when user changes the top filters (but do not auto-fetch)
//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   // User management functions
//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       console.log("👥 Fetching users with payload:", payload);

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       console.log("👥 Users API response:", resp);

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data || [],
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       } else {
//         setCompleteData(prev => ({
//           ...prev,
//           users: [],
//           totalUsers: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching users:", err);
//       console.error("❌ User API error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load users");
//       setCompleteData(prev => ({
//         ...prev,
//         users: [],
//         totalUsers: 0
//       }));
//     }
//   };



//   const parseTime = (timeStr: string): number => {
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
//   const gameList = async () => {
//     try {
//       // const resp = await axiosHandle.get(
//       //   "admin/get-game-list",
//       //   "Winning Prediction",
//       //   "5"
//       // );
//       // setgameNames(resp.gamesName);
//       // console.log("resp from getGameList", resp.gamesName);
//       const response = await axiosHandle.post('admin/game-name-list-grid-data', {},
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
//         setgameNames(sortedData || []);

//       }
//     } catch (error) {
//       console.error("Error loading games:", error);
//     }
//   }

//   // filtered users for dropdown search
//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
//       (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50);
//   };

//   // export placeholder
//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   // dropdown outside click
//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   // Initialize data
//   useEffect(() => {
//     gameList();
//     fetchUserList();
//   }, []);

//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown with Search */}
//           {/* <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//               </button>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any, i: number) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div> */}


//           {/* User Dropdown with Search - Updated with Clear button */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                   className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//                 >
//                   <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                   <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//                 </button>
//                 {selectedUser && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setSelectedUser(null);
//                       console.log("🧹 User filter cleared");
//                     }}
//                     className="px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
//                     title="Clear user filter"
//                   >
//                     Clear
//                   </button>
//                 )}
//               </div>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                           console.log("👤 User selected:", user.user_name);
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>



//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid placed List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Action Buttons (left side) */}
//           <div className="flex gap-2">
//             {/* Refund All */}
//             {/* {completeData.recordsFiltered > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={isRefunding}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isRefunding ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isRefunding && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All
//               </button>
//             )} */}

//             {/* Multiple Revert */}
//             {selectedBids.length > 0 && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button (right side) */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//                   <input
//                     type="checkbox"
//                     checked={selectedBids.length === completeData?.recordsFiltered && completeData?.recordsFiltered > 0}
//                     onChange={handleSelectAll}
//                     className="h-4 w-4"
//                   />
//                 </th>
//                 {[
//                   { label: "Date", sortable: true },
//                   { label: "User Name", sortable: true },
//                   { label: "Mobile", sortable: true },
//                   { label: "Market", sortable: true },
//                   { label: "Session", sortable: true },
//                   { label: "Game", sortable: true },
//                   { label: "Number", sortable: true },
//                   { label: "Amount", sortable: true },
//                   { label: "Actions", sortable: false },
//                 ].map((col, i) => (
//                   <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//                     onClick={() => col.sortable && orderDirHandler(i)}>
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable && showEntries.fieldIndex === i ?
//                         (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//                         col.sortable && <ChevronDown size={14} className="opacity-30" />}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.length > 0 ? (
//                   bidData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="border-r border-gray-200 px-3 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           checked={selectedBids.includes(item.id)}
//                           onChange={() => handleSelectBid(item.id)}
//                           className="h-4 w-4"
//                         />
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.game}</td> {/* Game name displayed */}
//                       <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <button
//                           onClick={() => revertSingleBid(item.id, item)}
//                           className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//                         >
//                           Revert
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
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

// export default BidRevert;














// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Swal from "sweetalert2";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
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
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
// };

// const BidRevert = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);

//   // Default today date (YYYY-MM-DD)
//   const today = new Date().toISOString().split("T")[0];

//   // UI states (these are the controls the user edits)
//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   // "Applied" filters — only updated when Submit is clicked (or on first load)
//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   // table / paging / sorting / search states
//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   // UI data / lookups
//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]); // visible (paginated) rows
//   const [customLoader_state, setCustomLoader_state] = useState(true); // true = data shown
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isRefunding, setIsRefunding] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   // user dropdown controls
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Export dropdown state
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // Selection states for bid revert
//   const [selectedBids, setSelectedBids] = useState<string[]>([]);
//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);

//   // Add this flag to prevent double API calls
//   const [initialLoad, setInitialLoad] = useState(true);

//   // Helper function to format bid number based on pana type - FIXED: removed 'this.'
//   const getBidNumber = (item: any) => {
//     switch (item.pana) {
//       case 'Single Digit':
//         return item.session === 'Open' ? item.open_digit : item.close_digit;

//       case 'Jodi Digit':
//       case 'Group Jodi':
//       case 'Red Bracket':
//         return `${item.open_digit}-${item.close_digit}`;

//       case 'Single Pana':
//       case 'Double Pana':
//       case 'Triple Pana':
//         return item.session === 'Open' ? item.open_pana : item.close_pana;

//       case 'Full Sangam':
//         return `Open: ${item.open_pana}, Close: ${item.close_pana}`;

//       case 'Half Sangam':
//         return `Digit: ${item.open_digit}, Pana: ${item.close_pana}`;

//       default:
//         return 'N/A';
//     }
//   };

//   // Fetch bid history from API
//   const fetchBidHistory = async (page: number) => {
//     // validate applied date exists (appliedFilters)
//     if (!appliedFilters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     try {
//       const payload = {
//         start_date: appliedFilters.date,
//         end_date: appliedFilters.date,
//         selected_gameDB_id: appliedFilters.game !== "all" ? appliedFilters.game : "",
//         selected_gameType: "", // You can add this filter if needed
//         min_amount: "",
//         start: page,
//         length: showEntries.length,
//         fieldIndex: showEntries.fieldIndex !== -1 ? showEntries.fieldIndex : 0,
//         order: showEntries.order !== -1 ? showEntries.order : -1,
//         searchValue: showEntries.searchValue
//       };

//       console.log("📡 Sending payload to bid history API:", payload);

//       // Add user filter if selected
//       if (appliedFilters.user) {
//         payload.userDB_id = appliedFilters.user._id;
//       }

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get bid history"
//       );

//       console.log("📡 API Response:", resp);

//       if (resp?.success && resp?.data) {
//         // Transform API data to match our table structure - FIXED: removed 'this.'
//         const transformedData = resp.data.map((item: any) => ({
//           id: item._id,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           userDB_id: item.userDB_id,
//           user_name: item.user_name,
//           mobile: item.mobile || "N/A",
//           market: item.pana,
//           session: item.session,
//           game: item.game_name,
//           number: getBidNumber(item), // FIXED: Direct function call
//           amount: item.points,
//           bid_tx_id: item.bid_tx_id,
//           // Keep original data for revert functionality
//           originalData: item
//         }));

//         console.log("🔄 Transformed data:", transformedData);

//         setBidData(transformedData);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: resp.recordsFiltered || 0,
//           limit: resp.limit || 10
//         }));
//       } else {
//         console.log("❌ No data found in response");
//         setBidData([]);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching bid history:", err);
//       console.error("❌ Error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load bid history");
//       setBidData([]);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: 0
//       }));
//     } finally {
//       setCustomLoader_state(true);
//     }
//   };

//   // Submit handler: set applied filters and fetch page 1
//   const handleSubmit = async () => {
//     setIsSubmitting(true);
//     // validate selectedDate before applying
//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});

//     // set applied filters to current selections
//     setAppliedFilters({
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     });

//     // reset page to 1 and fetch
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     setSelectedBids([]); // Clear selections on new filter

//     // Wait a bit for state to update then fetch
//     setTimeout(() => {
//       fetchBidHistory(1);
//       setIsSubmitting(false);
//     }, 50);
//   };

//   // Refund All (simulated) - This would revert ALL bids for the applied filters
//   const refundAmount = async () => {
//     if (!appliedFilters.date) return;

//     try {
//       setIsRefunding(true);

//       const result = await Swal.fire({
//         title: "Revert All Bids?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ALL ${bidData.length} bids for ${appliedFilters.date}?</strong></p>
//             <p>• Total Amount: ₹${bidData.reduce((sum, bid) => sum + Number(bid.amount), 0).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Revert All Bids",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         // Here you would call your bulk revert API
//         // For now, we'll simulate success
//         setTimeout(() => {
//           Success_top_right_message("All Bids Reverted Successfully");
//           fetchBidHistory(currentPage.bid_management);
//           setIsRefunding(false);
//         }, 700);
//       } else {
//         setIsRefunding(false);
//       }
//     } catch (err) {
//       Fail_top_right_message("Refund Failed");
//       setIsRefunding(false);
//     }
//   };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidData: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Bid Details:</strong></p>
//             <p>• User: ${bidData.user_name}</p>
//             <p>• Game: ${bidData.game}</p>
//             <p>• Number: ${bidData.number}</p>
//             <p>• Amount: ₹${Number(bidData.amount).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidData.userDB_id,
//           amount: bidData.amount,
//           game_name: bidData.game,
//           bid_date: bidData.date,
//           bid_tx_id: bidData.bid_tx_id
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           // Remove the bid from UI
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           // Remove from selected bids if present
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted bid:</strong></p>
//                 <p>• Refunded: ₹${Number(bidData.amount).toFixed(2)}</p>
//                 <p>• Amount added to user's wallet</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // Multiple bids revert function
//   const revertMultipleBids = async () => {
//     if (selectedBids.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'No Bids Selected',
//         text: 'Please select at least one bid to revert.',
//       });
//       return;
//     }

//     const selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
//     const totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);

//     try {
//       const result = await Swal.fire({
//         title: "Revert Multiple Bids?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//             <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
//             <p>• Affected Users: ${[...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ')}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: `Revert ${selectedBids.length} Bids`,
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         setIsMultipleReverting(true);
//         Swal.fire({
//           title: 'Processing...',
//           text: `Reverting ${selectedBids.length} bids`,
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_ids: selectedBids,
//           bids_data: selectedBidsData.map(bid => ({
//             id: bid.id,
//             userDB_id: bid.userDB_id,
//             amount: bid.amount,
//             game: bid.game,
//             date: bid.date,
//             bid_tx_id: bid.bid_tx_id
//           }))
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-multiple-bids',
//           payload,
//           'Revert Multiple Bids'
//         );

//         if (response?.success) {
//           // Remove reverted bids from UI
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//           setSelectedBids([]);

//           Swal.fire({
//             icon: 'success',
//             title: 'Bids Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//                 <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
//                 <p>• Amounts added to users' wallets</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert some bids',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting multiple bids:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bids. Please try again.',
//       });
//     } finally {
//       setIsMultipleReverting(false);
//     }
//   };

//   // Selection handlers
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       setSelectedBids(bidData.map(bid => bid.id));
//     } else {
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // handle sorting header click
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };

//   // FIXED: Prevent double API calls
//   useEffect(() => {
//     if (appliedFilters.date && !initialLoad) {
//       console.log("🔄 Fetching due to pagination/sorting/search changes");
//       fetchBidHistory(currentPage.bid_management);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   // FIXED: Initial load - only call once
//   useEffect(() => {
//     console.log("🚀 Initial page load");
//     if (initialLoad) {
//       fetchBidHistory(1);
//       setInitialLoad(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // reset page to 1 when user changes the top filters (but do not auto-fetch)
//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   // User management functions
//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       console.log("👥 Fetching users with payload:", payload);

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       console.log("👥 Users API response:", resp);

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data || [],
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       } else {
//         setCompleteData(prev => ({
//           ...prev,
//           users: [],
//           totalUsers: 0
//         }));
//       }
//     } catch (err: any) {
//       console.error("❌ Error fetching users:", err);
//       console.error("❌ User API error details:", err.response?.data || err.message);
//       Fail_top_right_message("Failed to load users");
//       setCompleteData(prev => ({
//         ...prev,
//         users: [],
//         totalUsers: 0
//       }));
//     }
//   };

//   const gameList = async () => {
//     const resp = await axiosHandle.get(
//       "admin/get-game-list",
//       "Winning Prediction",
//       "5"
//     );
//     setgameNames(resp.gamesName);
//   }

//   // filtered users for dropdown search
//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
//       (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50);
//   };

//   // export placeholder
//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   // dropdown outside click
//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   useEffect(() => {
//     gameList();
//     fetchUserList();
//   }, []);

//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown with Search */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//               </button>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any, i: number) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid History List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Action Buttons (left side) */}
//           <div className="flex gap-2">
//             {/* Refund All */}
//             {completeData.recordsFiltered > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={isRefunding}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isRefunding ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isRefunding && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All
//               </button>
//             )}

//             {/* Multiple Revert */}
//             {selectedBids.length > 0 && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button (right side) */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//                   <input
//                     type="checkbox"
//                     checked={selectedBids.length === bidData.length && bidData.length > 0}
//                     onChange={handleSelectAll}
//                     className="h-4 w-4"
//                   />
//                 </th>
//                 {[
//                   { label: "Date", sortable: true },
//                   { label: "User Name", sortable: true },
//                   { label: "Mobile", sortable: true },
//                   { label: "Market", sortable: true },
//                   { label: "Session", sortable: true },
//                   { label: "Game", sortable: true },
//                   { label: "Number", sortable: true },
//                   { label: "Amount", sortable: true },
//                   { label: "Actions", sortable: false },
//                 ].map((col, i) => (
//                   <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//                     onClick={() => col.sortable && orderDirHandler(i)}>
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable && showEntries.fieldIndex === i ?
//                         (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//                         col.sortable && <ChevronDown size={14} className="opacity-30" />}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.length > 0 ? (
//                   bidData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="border-r border-gray-200 px-3 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           checked={selectedBids.includes(item.id)}
//                           onChange={() => handleSelectBid(item.id)}
//                           className="h-4 w-4"
//                         />
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <button
//                           onClick={() => revertSingleBid(item.id, item)}
//                           className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//                         >
//                           Revert
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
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

// export default BidRevert;













// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Swal from "sweetalert2";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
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
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
// };

// const BidRevert = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);

//   // Default today date (YYYY-MM-DD)
//   const today = new Date().toISOString().split("T")[0];

//   // UI states (these are the controls the user edits)
//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   // "Applied" filters — only updated when Submit is clicked (or on first load)
//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   // table / paging / sorting / search states
//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   // UI data / lookups
//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]); // visible (paginated) rows
//   const [customLoader_state, setCustomLoader_state] = useState(true); // true = data shown
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isRefunding, setIsRefunding] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   // user dropdown controls
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Export dropdown state
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);

//   // Selection states for bid revert
//   const [selectedBids, setSelectedBids] = useState<string[]>([]);
//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);

//   // Fetch bid history from API
//   const fetchBidHistory = async (page: number) => {
//     // validate applied date exists (appliedFilters)
//     if (!appliedFilters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     try {
//       const payload = {
//         start_date: appliedFilters.date,
//         end_date: appliedFilters.date,
//         selected_gameDB_id: appliedFilters.game !== "all" ? appliedFilters.game : "",
//         selected_gameType: "", // You can add this filter if needed
//         min_amount: "",
//         start: page,
//         length: showEntries.length,
//         fieldIndex: showEntries.fieldIndex,
//         order: showEntries.order,
//         searchValue: showEntries.searchValue
//       };

//       // Add user filter if selected
//       if (appliedFilters.user) {
//         payload.userDB_id = appliedFilters.user._id;
//       }

//       const resp = await axiosHandle.post(
//         "admin/get-bid-history-data",
//         payload,
//         "get bid history"
//       );

//       if (resp?.success && resp?.data) {
//         // Transform API data to match our table structure
//         const transformedData = resp.data.map((item: any) => ({
//           id: item._id,
//           date: new Date(item.bid_date).toISOString().split('T')[0],
//           userDB_id: item.userDB_id,
//           user_name: item.user_name,
//           mobile: item.mobile || "N/A", // You might need to fetch mobile separately
//           market: item.pana,
//           session: item.session,
//           game: item.game_name,
//           number: this.getBidNumber(item), // Helper function to format number
//           amount: item.points,
//           bid_tx_id: item.bid_tx_id,
//           // Keep original data for revert functionality
//           originalData: item
//         }));

//         setBidData(transformedData);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: resp.recordsFiltered || 0,
//           limit: resp.limit || 10
//         }));
//       } else {
//         setBidData([]);
//         setCompleteData(prev => ({
//           ...prev,
//           recordsFiltered: 0
//         }));
//       }
//     } catch (err) {
//       console.error("Error fetching bid history:", err);
//       Fail_top_right_message("Failed to load bid history");
//       setBidData([]);
//       setCompleteData(prev => ({
//         ...prev,
//         recordsFiltered: 0
//       }));
//     } finally {
//       setCustomLoader_state(true);
//     }
//   };

//   // Helper function to format bid number based on pana type
//   const getBidNumber = (item: any) => {
//     switch (item.pana) {
//       case 'Single Digit':
//         return item.session === 'Open' ? item.open_digit : item.close_digit;

//       case 'Jodi Digit':
//       case 'Group Jodi':
//       case 'Red Bracket':
//         return `${item.open_digit}-${item.close_digit}`;

//       case 'Single Pana':
//       case 'Double Pana':
//       case 'Triple Pana':
//         return item.session === 'Open' ? item.open_pana : item.close_pana;

//       case 'Full Sangam':
//         return `Open: ${item.open_pana}, Close: ${item.close_pana}`;

//       case 'Half Sangam':
//         return `Digit: ${item.open_digit}, Pana: ${item.close_pana}`;

//       default:
//         return 'N/A';
//     }
//   };

//   // Submit handler: set applied filters and fetch page 1
//   const handleSubmit = async () => {
//     setIsSubmitting(true);
//     // validate selectedDate before applying
//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});

//     // set applied filters to current selections
//     setAppliedFilters({
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     });

//     // reset page to 1 and fetch
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     setSelectedBids([]); // Clear selections on new filter

//     // Wait a bit for state to update then fetch
//     setTimeout(() => {
//       fetchBidHistory(1);
//       setIsSubmitting(false);
//     }, 50);
//   };

//   // Refund All (simulated) - This would revert ALL bids for the applied filters
//   const refundAmount = async () => {
//     if (!appliedFilters.date) return;

//     try {
//       setIsRefunding(true);

//       const result = await Swal.fire({
//         title: "Revert All Bids?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ALL ${bidData.length} bids for ${appliedFilters.date}?</strong></p>
//             <p>• Total Amount: ₹${bidData.reduce((sum, bid) => sum + Number(bid.amount), 0).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Revert All Bids",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         // Here you would call your bulk revert API
//         // For now, we'll simulate success
//         setTimeout(() => {
//           Success_top_right_message("All Bids Reverted Successfully");
//           fetchBidHistory(currentPage.bid_management);
//           setIsRefunding(false);
//         }, 700);
//       } else {
//         setIsRefunding(false);
//       }
//     } catch (err) {
//       Fail_top_right_message("Refund Failed");
//       setIsRefunding(false);
//     }
//   };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidData: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Bid Details:</strong></p>
//             <p>• User: ${bidData.user_name}</p>
//             <p>• Game: ${bidData.game}</p>
//             <p>• Number: ${bidData.number}</p>
//             <p>• Amount: ₹${Number(bidData.amount).toFixed(2)}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidData.userDB_id,
//           amount: bidData.amount,
//           game_name: bidData.game,
//           bid_date: bidData.date,
//           bid_tx_id: bidData.bid_tx_id
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           // Remove the bid from UI
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           // Remove from selected bids if present
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted bid:</strong></p>
//                 <p>• Refunded: ₹${Number(bidData.amount).toFixed(2)}</p>
//                 <p>• Amount added to user's wallet</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // Multiple bids revert function
//   const revertMultipleBids = async () => {
//     if (selectedBids.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'No Bids Selected',
//         text: 'Please select at least one bid to revert.',
//       });
//       return;
//     }

//     const selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
//     const totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);

//     try {
//       const result = await Swal.fire({
//         title: "Revert Multiple Bids?",
//         html: `
//           <div style="text-align: left;">
//             <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//             <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
//             <p>• Affected Users: ${[...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ')}</p>
//             <p>• This action cannot be undone!</p>
//           </div>
//         `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: `Revert ${selectedBids.length} Bids`,
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         setIsMultipleReverting(true);
//         Swal.fire({
//           title: 'Processing...',
//           text: `Reverting ${selectedBids.length} bids`,
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_ids: selectedBids,
//           bids_data: selectedBidsData.map(bid => ({
//             id: bid.id,
//             userDB_id: bid.userDB_id,
//             amount: bid.amount,
//             game: bid.game,
//             date: bid.date,
//             bid_tx_id: bid.bid_tx_id
//           }))
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-multiple-bids',
//           payload,
//           'Revert Multiple Bids'
//         );

//         if (response?.success) {
//           // Remove reverted bids from UI
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//           setSelectedBids([]);

//           Swal.fire({
//             icon: 'success',
//             title: 'Bids Reverted!',
//             html: `
//               <div style="text-align: left;">
//                 <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//                 <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
//                 <p>• Amounts added to users' wallets</p>
//               </div>
//             `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert some bids',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting multiple bids:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bids. Please try again.',
//       });
//     } finally {
//       setIsMultipleReverting(false);
//     }
//   };

//   // Selection handlers
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       setSelectedBids(bidData.map(bid => bid.id));
//     } else {
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // handle sorting header click
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };

//   // when pagination or showEntries (search/length/sort) changes — re-fetch using appliedFilters
//   useEffect(() => {
//     if (appliedFilters.date) {
//       fetchBidHistory(currentPage.bid_management);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   // initial mount: fetch using default appliedFilters (today)
//   useEffect(() => {
//     fetchBidHistory(1);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // reset page to 1 when user changes the top filters (but do not auto-fetch)
//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   // User management functions
//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data || [],
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       } else {
//         setCompleteData(prev => ({
//           ...prev,
//           users: [],
//           totalUsers: 0
//         }));
//       }
//     } catch (err) {
//       console.error("Error fetching users:", err);
//       Fail_top_right_message("Failed to load users");
//       setCompleteData(prev => ({
//         ...prev,
//         users: [],
//         totalUsers: 0
//       }));
//     }
//   };

//   const gameList = async () => {
//     const resp = await axiosHandle.get(
//       "admin/get-game-list",
//       "Winning Prediction",
//       "5"
//     );
//     setgameNames(resp.gamesName);
//   }

//   // filtered users for dropdown search
//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       (user.user_name?.toLowerCase() || '').includes(searchText_state.toLowerCase()) ||
//       (user.mobile?.toString() || '').toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50);
//   };

//   // export placeholder
//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   // dropdown outside click
//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   useEffect(() => {
//     gameList();
//     fetchUserList();
//   }, []);

//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown with Search */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//               </button>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any, i: number) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid History List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Action Buttons (left side) */}
//           <div className="flex gap-2">
//             {/* Refund All */}
//             {completeData.recordsFiltered > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={isRefunding}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isRefunding ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isRefunding && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All
//               </button>
//             )}

//             {/* Multiple Revert */}
//             {selectedBids.length > 0 && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button (right side) */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//                   <input
//                     type="checkbox"
//                     checked={selectedBids.length === bidData.length && bidData.length > 0}
//                     onChange={handleSelectAll}
//                     className="h-4 w-4"
//                   />
//                 </th>
//                 {[
//                   { label: "Date", sortable: true },
//                   { label: "User Name", sortable: true },
//                   { label: "Mobile", sortable: true },
//                   { label: "Market", sortable: true },
//                   { label: "Session", sortable: true },
//                   { label: "Game", sortable: true },
//                   { label: "Number", sortable: true },
//                   { label: "Amount", sortable: true },
//                   { label: "Actions", sortable: false },
//                 ].map((col, i) => (
//                   <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//                     onClick={() => col.sortable && orderDirHandler(i)}>
//                     <div className="flex items-center gap-1">
//                       {col.label}
//                       {col.sortable && showEntries.fieldIndex === i ?
//                         (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//                         col.sortable && <ChevronDown size={14} className="opacity-30" />}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {customLoader_state ? (
//                 bidData.length > 0 ? (
//                   bidData.map((item) => (
//                     <tr key={item.id} className="hover:bg-gray-50">
//                       <td className="border-r border-gray-200 px-3 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           checked={selectedBids.includes(item.id)}
//                           onChange={() => handleSelectBid(item.id)}
//                           className="h-4 w-4"
//                         />
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">{item.user_name}</Link>
//                       </td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//                       <td className="border-r border-gray-200 px-3 py-2">
//                         <button
//                           onClick={() => revertSingleBid(item.id, item)}
//                           className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//                         >
//                           Revert
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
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

// export default BidRevert;









// import { useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import Pagination from "../../components/pagination";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { options } from "../../utils/otherFix_values";
// import AxiosHandle from "../../utils/axiosHandle";
// import { useNavigate } from "react-router-dom";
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
//   recordsFiltered: number;
//   limit: number;
//   gamesName: any[];
//   users: any[];
// };

// const BidRevert = () => {

//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [gameNames, setgameNames] = useState<any[]>([]);
//   // const [users, setUsers] = useState<any[]>([]);
//   // Default today date (YYYY-MM-DD)
//   const today = new Date().toISOString().split("T")[0];

//   // UI states (these are the controls the user edits)
//   const [selectedGame, setSelectedGame] = useState("all");
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [selectedUser, setSelectedUser] = useState<any>(null);

//   // "Applied" filters — only updated when Submit is clicked (or on first load)
//   const [appliedFilters, setAppliedFilters] = useState({
//     game: "all",
//     date: today,
//     user: null as any | null,
//   });

//   // table / paging / sorting / search states
//   const [showEntries, setShowEntries] = useState<ShowEntriesState>({
//     start: 0,
//     length: 10,
//     searchValue: "",
//     fieldIndex: -1,
//     order: -1,
//   });

//   const [currentPage, setCurrentPage] = useState<{ [key: string]: number }>({
//     bid_management: 1,
//   });

//   // UI data / lookups
//   const [completeData, setCompleteData] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     gamesName: [],
//     users: [],
//   });

//   const [bidData, setBidData] = useState<any[]>([]); // visible (paginated) rows
//   const [customLoader_state, setCustomLoader_state] = useState(true); // true = data shown
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isRefunding, setIsRefunding] = useState(false);
//   const [error, setError] = useState<{ date?: string }>({});

//   // user dropdown controls
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
//   const [searchText_state, setSearchText_state] = useState("");
//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Export dropdown state
//   const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
//   const exportDropdownRef = useRef<HTMLDivElement | null>(null);


//   // Add these states to your component
//   const [selectedBids, setSelectedBids] = useState<string[]>([]);
//   const [isMultipleReverting, setIsMultipleReverting] = useState(false);

//   // --- STATIC DATASET (30 records) ---
//   // Columns (now): Date, User Name, Mobile, Market, Session, Game, Number, Amount
//   const DUMMY_BIDS = [
//     { id: "B001", date: "2025-08-21", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Single", session: "Open", game: "Game A", number: "5", amount: 120 },
//     { id: "B002", date: "2025-08-21", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Pana", session: "Close", game: "Game B", number: "12", amount: 200 },
//     { id: "B003", date: "2025-08-22", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Jodi", session: "Open", game: "Game C", number: "56", amount: 150 },
//     { id: "B004", date: "2025-08-22", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Single", session: "Close", game: "Game A", number: "2", amount: 90 },
//     { id: "B005", date: "2025-08-23", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Double", session: "Open", game: "Game B", number: "78", amount: 80 },
//     { id: "B006", date: "2025-08-23", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Triple", session: "Close", game: "Game C", number: "123", amount: 220 },
//     { id: "B007", date: "2025-08-24", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Single", session: "Open", game: "Game A", number: "7", amount: 60 },
//     { id: "B008", date: "2025-08-24", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Pana", session: "Close", game: "Game B", number: "45", amount: 300 },
//     { id: "B009", date: "2025-08-25", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Jodi", session: "Open", game: "Game C", number: "09", amount: 175 },
//     { id: "B010", date: "2025-08-25", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Single", session: "Close", game: "Game A", number: "1", amount: 45 },

//     { id: "B011", date: "2025-08-26", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Pana", session: "Open", game: "Game B", number: "23", amount: 500 },
//     { id: "B012", date: "2025-08-26", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Double", session: "Close", game: "Game C", number: "67", amount: 60 },
//     { id: "B013", date: "2025-08-27", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Single", session: "Open", game: "Game A", number: "4", amount: 100 },
//     { id: "B014", date: "2025-08-27", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Triple", session: "Close", game: "Game B", number: "345", amount: 210 },
//     { id: "B015", date: "2025-08-28", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Jodi", session: "Open", game: "Game C", number: "38", amount: 90 },
//     { id: "B016", date: "2025-08-28", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Pana", session: "Close", game: "Game A", number: "11", amount: 50 },
//     { id: "B017", date: "2025-08-29", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Double", session: "Open", game: "Game B", number: "99", amount: 400 },
//     { id: "B018", date: "2025-08-29", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Single", session: "Close", game: "Game C", number: "8", amount: 30 },
//     { id: "B019", date: "2025-08-30", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Triple", session: "Open", game: "Game A", number: "246", amount: 600 },
//     { id: "B020", date: "2025-08-30", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Pana", session: "Close", game: "Game B", number: "54", amount: 75 },

//     { id: "B021", date: "2025-08-21", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Single", session: "Open", game: "Game C", number: "6", amount: 110 },
//     { id: "B022", date: "2025-08-22", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Pana", session: "Close", game: "Game A", number: "15", amount: 90 },
//     { id: "B023", date: "2025-08-23", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Jodi", session: "Open", game: "Game B", number: "29", amount: 55 },
//     { id: "B024", date: "2025-08-24", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Single", session: "Close", game: "Game C", number: "3", amount: 40 },
//     { id: "B025", date: "2025-08-25", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Double", session: "Open", game: "Game A", number: "88", amount: 260 },
//     { id: "B026", date: "2025-08-26", userDB_id: "u1", user_name: "Rahul", mobile: "9876543210", market: "Triple", session: "Close", game: "Game B", number: "111", amount: 90 },
//     { id: "B027", date: "2025-08-27", userDB_id: "u2", user_name: "Neha", mobile: "9123456780", market: "Pana", session: "Open", game: "Game C", number: "20", amount: 130 },
//     { id: "B028", date: "2025-08-28", userDB_id: "u3", user_name: "Amit", mobile: "9988776655", market: "Single", session: "Close", game: "Game A", number: "9", amount: 210 },
//     { id: "B029", date: "2025-08-29", userDB_id: "u4", user_name: "Ramesh", mobile: "9000000001", market: "Double", session: "Open", game: "Game B", number: "37", amount: 95 },
//     { id: "B030", date: "2025-08-30", userDB_id: "u5", user_name: "Suresh", mobile: "9000000002", market: "Jodi", session: "Close", game: "Game C", number: "42", amount: 180 },
//   ];





//   // Add this function to your component
//   const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
//     try {
//       const payload = {
//         start: page,
//         length: pageSize,
//         searchValue: searchValue,
//         fieldIndex: 0,
//         order: -1,
//         accessing: "2"
//       };

//       const resp = await axiosHandle.post(
//         "admin/user-list-grid-data",
//         payload,
//         "User List",
//         "2"
//       );

//       if (resp && resp.data) {
//         setCompleteData(prev => ({
//           ...prev,
//           users: resp.data,
//           totalUsers: resp.recordsFiltered || resp.data.length
//         }));
//       }
//     } catch (err) {
//       console.error("Error fetching users:", err);
//       Fail_top_right_message("Failed to load users");
//     }
//   };

//   // Individual bid revert function
//   const revertSingleBid = async (bidId: string, bidData: any) => {
//     try {
//       const result = await Swal.fire({
//         title: "Revert This Bid?",
//         html: `
//         <div style="text-align: left;">
//           <p><strong>Bid Details:</strong></p>
//           <p>• User: ${bidData.user_name}</p>
//           <p>• Game: ${bidData.game}</p>
//           <p>• Number: ${bidData.number}</p>
//           <p>• Amount: ₹${Number(bidData.amount).toFixed(2)}</p>
//           <p>• This action cannot be undone!</p>
//         </div>
//       `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, Revert It!",
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         Swal.fire({
//           title: 'Processing...',
//           text: 'Reverting bid and refunding amount',
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_id: bidId,
//           user_id: bidData.userDB_id,
//           amount: bidData.amount,
//           game_name: bidData.game,
//           bid_date: bidData.date
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-single-bid',
//           payload,
//           'Revert Bid'
//         );

//         if (response?.success) {
//           // Remove the bid from UI
//           setBidData(prev => prev.filter(bid => bid.id !== bidId));
//           // Remove from selected bids if present
//           setSelectedBids(prev => prev.filter(id => id !== bidId));

//           Swal.fire({
//             icon: 'success',
//             title: 'Bid Reverted!',
//             html: `
//             <div style="text-align: left;">
//               <p><strong>Successfully reverted bid:</strong></p>
//               <p>• Refunded: ₹${Number(bidData.amount).toFixed(2)}</p>
//               <p>• Amount added to user's wallet</p>
//             </div>
//           `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert bid',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting bid:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bid. Please try again.',
//       });
//     }
//   };

//   // Multiple bids revert function
//   const revertMultipleBids = async () => {
//     if (selectedBids.length === 0) {
//       Swal.fire({
//         icon: 'warning',
//         title: 'No Bids Selected',
//         text: 'Please select at least one bid to revert.',
//       });
//       return;
//     }

//     const selectedBidsData = bidData.filter(bid => selectedBids.includes(bid.id));
//     const totalAmount = selectedBidsData.reduce((sum, bid) => sum + Number(bid.amount), 0);

//     try {
//       const result = await Swal.fire({
//         title: "Revert Multiple Bids?",
//         html: `
//         <div style="text-align: left;">
//           <p><strong>Revert ${selectedBids.length} bids?</strong></p>
//           <p>• Total Amount: ₹${totalAmount.toFixed(2)}</p>
//           <p>• Affected Users: ${[...new Set(selectedBidsData.map(bid => bid.user_name))].join(', ')}</p>
//           <p>• This action cannot be undone!</p>
//         </div>
//       `,
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: `Revert ${selectedBids.length} Bids`,
//         cancelButtonText: "Cancel"
//       });

//       if (result.isConfirmed) {
//         setIsMultipleReverting(true);
//         Swal.fire({
//           title: 'Processing...',
//           text: `Reverting ${selectedBids.length} bids`,
//           allowOutsideClick: false,
//           didOpen: () => {
//             Swal.showLoading();
//           }
//         });

//         const payload = {
//           bid_ids: selectedBids,
//           bids_data: selectedBidsData
//         };

//         const response = await axiosHandle.post(
//           'admin/revert-multiple-bids',
//           payload,
//           'Revert Multiple Bids'
//         );

//         if (response?.success) {
//           // Remove reverted bids from UI
//           setBidData(prev => prev.filter(bid => !selectedBids.includes(bid.id)));
//           setSelectedBids([]);

//           Swal.fire({
//             icon: 'success',
//             title: 'Bids Reverted!',
//             html: `
//             <div style="text-align: left;">
//               <p><strong>Successfully reverted ${response.data.revertedCount} bids:</strong></p>
//               <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) || totalAmount.toFixed(2)}</p>
//               <p>• Amounts added to users' wallets</p>
//             </div>
//           `,
//             timer: 3000,
//             showConfirmButton: true
//           });

//           // Refresh the data
//           fetchBidHistory(currentPage.bid_management);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: response?.msg || 'Failed to revert some bids',
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error reverting multiple bids:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error!',
//         text: 'Failed to revert bids. Please try again.',
//       });
//     } finally {
//       setIsMultipleReverting(false);
//     }
//   };

//   // Helper: apply appliedFilters + search + sort + paginate
//   const applyFiltersSortPaginate = (page: number) => {
//     let rows = [...DUMMY_BIDS];

//     // use applied filters (only changed when Submit clicked)
//     const { game: afGame, date: afDate, user: afUser } = appliedFilters;

//     // filter: date (applied)
//     if (afDate) rows = rows.filter((r) => r.date === afDate);

//     // filter: game (applied)
//     if (afGame && afGame !== "all") {
//       const gName = completeData.gamesName.find((g) => g._id === afGame)?.game_name;
//       if (gName) rows = rows.filter((r) => r.game === gName);
//     }

//     // filter: user (applied)
//     if (afUser) rows = rows.filter((r) => r.userDB_id === afUser._id);

//     // search across columns (immediate)
//     const sv = (showEntries.searchValue || "").trim().toLowerCase();
//     if (sv) {
//       rows = rows.filter((r) =>
//         (
//           (r.date || "") + " " +
//           (r.user_name || "") + " " +
//           (r.mobile || "") + " " +
//           (r.market || "") + " " +
//           (r.session || "") + " " +
//           (r.game || "") + " " +
//           (r.number || "") + " " +
//           (String(r.amount) || "")
//         ).toLowerCase().includes(sv)
//       );
//     }

//     // Sorting map (now 8 columns)
//     const sortMap: { [k: number]: string } = {
//       0: "date",
//       1: "user_name",
//       2: "mobile",
//       3: "market",
//       4: "session",
//       5: "game",
//       6: "number",
//       7: "amount",
//     };

//     if (showEntries.fieldIndex !== -1) {
//       const fieldKey = sortMap[showEntries.fieldIndex];
//       if (fieldKey) {
//         const orderDir = showEntries.order === 1 ? 1 : -1;
//         rows.sort((a: any, b: any) => {
//           const A = a[fieldKey];
//           const B = b[fieldKey];
//           if (fieldKey === "amount") return (Number(A || 0) - Number(B || 0)) * orderDir;
//           if (fieldKey === "date") {
//             const ta = new Date(A).getTime();
//             const tb = new Date(B).getTime();
//             if (!isNaN(ta) && !isNaN(tb)) return (ta - tb) * orderDir;
//           }
//           const astr = (A ?? "").toString().toLowerCase();
//           const bstr = (B ?? "").toString().toLowerCase();
//           if (astr < bstr) return -1 * orderDir;
//           if (astr > bstr) return 1 * orderDir;
//           return 0;
//         });
//       }
//     }

//     // pagination
//     const limit = showEntries.length || 10;
//     const currentPageNum = Math.max(1, page || 1);
//     const startIndex = (currentPageNum - 1) * limit;
//     const paged = rows.slice(startIndex, startIndex + limit);

//     // update states
//     setBidData(paged);
//     setCompleteData((prev) => ({
//       ...prev,
//       recordsFiltered: rows.length,
//       limit,
//     }));
//   };

//   // fetch (client-side) - uses appliedFilters
//   const fetchBidHistory = async (page: number) => {
//     // validate applied date exists (appliedFilters)
//     if (!appliedFilters.date) {
//       setError({ date: "Please select a date and Submit" });
//       return;
//     } else {
//       setError({});
//     }

//     setCustomLoader_state(false);
//     setTimeout(() => {
//       applyFiltersSortPaginate(page);
//       setCustomLoader_state(true);
//     }, 150);
//   };

//   // Submit handler: set applied filters and fetch page 1
//   const handleSubmit = async () => {
//     setIsSubmitting(true);
//     // validate selectedDate before applying
//     if (!selectedDate) {
//       setError({ date: "Please select a date" });
//       setIsSubmitting(false);
//       return;
//     }
//     setError({});
//     // set applied filters to current selections
//     setAppliedFilters({
//       game: selectedGame,
//       date: selectedDate,
//       user: selectedUser,
//     });
//     // reset page to 1 and fetch
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//     // small delay to ensure appliedFilters updated (setState is async) — read appliedFilters in next tick by directly calling fetch with the values we just set
//     setTimeout(() => {
//       // use the new applied filters by temporarily reading values from current selection (safe)
//       applyFiltersSortPaginate(1);
//       setIsSubmitting(false);
//     }, 50);
//   };

//   // Refund All (simulated)
//   const refundAmount = async () => {
//     if (!appliedFilters.date) return;
//     try {
//       setIsRefunding(true);
//       setTimeout(() => {
//         Success_top_right_message("Bid Reverted Successfully");
//         fetchBidHistory(currentPage.bid_management);
//         setIsRefunding(false);
//       }, 700);
//     } catch (err) {
//       Fail_top_right_message("Refund Failed");
//       setIsRefunding(false);
//     }
//   };

//   // handle sorting header click: uses header index (0..7)
//   const orderDirHandler = (index: number) => {
//     setShowEntries((prev) => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index,
//     }));
//   };








//   // when pagination or showEntries (search/length/sort) changes — re-fetch using appliedFilters
//   useEffect(() => {
//     fetchBidHistory(currentPage.bid_management);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentPage.bid_management, showEntries.length, showEntries.searchValue, showEntries.fieldIndex, showEntries.order]);

//   // initial mount: fetch using default appliedFilters (today)
//   useEffect(() => {
//     // ensure appliedFilters initialized to today's values (already set), then fetch page 1
//     fetchBidHistory(1);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // reset page to 1 when user changes the top filters (but do not auto-fetch)
//   useEffect(() => {
//     setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
//   }, [selectedGame, selectedDate, selectedUser]);

//   // filtered users for dropdown search
//   const filteredUsers = completeData.users.filter(
//     (user: any) =>
//       user.user_name.toLowerCase().includes(searchText_state.toLowerCase()) ||
//       user.mobile.toLowerCase().includes(searchText_state.toLowerCase())
//   );

//   // export placeholder
//   const exportData = (type: string) => {
//     console.log("Export type:", type, "Total filtered:", completeData.recordsFiltered);
//     setExportDropdownOpen(false);
//   };

//   const gameList = async () => {

//     const resp = await axiosHandle.get(
//       "admin/get-game-list",
//       "Winning Prediction",
//       "5"
//     );
//     setgameNames(resp.gamesName);
//   }

//   // const userList = async () => {
//   //   try {
//   //     const body = {
//   //       accessing: "2",
//   //     };

//   //     const resp = await axiosHandle.post(
//   //       "admin/user-list-grid-data",
//   //       body,
//   //       "User List",
//   //       "2" // 👈 accessing param (optional, AxiosHandle will append it if needed)
//   //     );

//   //     setUsers(resp.data || []); // API returns { data: [...], recordsFiltered, limit }
//   //   } catch (err) {
//   //     console.error("Error fetching users:", err);
//   //   }
//   // };


//   // dropdown outside click
//   useEffect(() => {

//     const handler = (e: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen_state(false);
//       if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) setExportDropdownOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);
//   useEffect(() => {
//     gameList();
//     // userList();
//   }, []);
//   useEffect(() => {
//     gameList();
//     // userList();
//   }, []);


//   // Add these functions to handle selection
//   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.checked) {
//       setSelectedBids(bidData.map(bid => bid.id));
//     } else {
//       setSelectedBids([]);
//     }
//   };

//   const handleSelectBid = (bidId: string) => {
//     setSelectedBids(prev =>
//       prev.includes(bidId)
//         ? prev.filter(id => id !== bidId)
//         : [...prev, bidId]
//     );
//   };

//   // Update your useEffect to fetch users
//   useEffect(() => {
//     gameList();
//     fetchUserList(); // Fetch users on component mount
//   }, []);

//   // Update the user search in dropdown to trigger API call
//   const handleUserSearch = (searchText: string) => {
//     setSearchText_state(searchText);
//     fetchUserList(searchText, 1, 50); // Search users with API
//   };




//   const totalPages = Math.ceil(completeData.recordsFiltered / (showEntries.length || 10));

//   return (
//     <main className="mx-auto space-y-4">
//       {/* Filters */}
//       <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid Revert</h2>
//         <div className="flex flex-wrap md:flex-nowrap items-center gap-4">
//           {/* Date */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Date</h2>
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={(e) => setSelectedDate(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             />
//             {error.date && <p className="text-red-500 text-sm">{error?.date}</p>}
//           </div>

//           {/* Game */}
//           <div className="flex w-full flex-col">
//             <h2 className="text-sm font-medium text-gray-700 mb-1">Game Name</h2>
//             <select
//               value={selectedGame}
//               onChange={(e) => setSelectedGame(e.target.value)}
//               className="border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 w-full"
//             >
//               <option value="all">All Games</option>
//               {gameNames.map((game: any) => (
//                 <option key={game._id} value={game._id}>
//                   {game.game_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* User Dropdown with Search */}
//           <div className="flex w-full flex-col" ref={dropdownRef}>
//             <h2 className="text-sm font-medium text-gray-700 mb-1">User List</h2>
//             <div className="relative w-full">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>{selectedUser ? `${selectedUser.user_name} (${selectedUser.mobile})` : "Select User"}</span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`} />
//               </button>

//               {/* {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => setSearchText_state(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user: any, i: number) => (
//                       <button
//                         key={i}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.username} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">No users found.</div>
//                   )}
//                 </div>
//               )} */}

//               {/* Update the user dropdown section to use the API data */}
//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => handleUserSearch(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {completeData.users.length > 0 ? (
//                     completeData.users.map((user: any, i: number) => (
//                       <button
//                         key={user._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state("");
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                       {searchText_state ? "No users found" : "Loading users..."}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
//           >
//             {isSubmitting && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
//             Submit
//           </button>
//         </div>
//       </section>

//       {/* Table */}
//       <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">Bid History List</h2>
//         <div className="flex justify-between items-center w-full">
//           {/* Refund All (left side) */}
//           {/* <div>
//             {completeData.recordsFiltered > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={isRefunding}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium w-full sm:w-auto transition-all duration-150 ease-in-out ${isRefunding ? "opacity-60 cursor-not-allowed" : ""
//                   }`}
//               >
//                 {isRefunding && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All
//               </button>
//             )}
//           </div> */}

//           {/* Add Multiple Revert Button next to Refund All */}
//           <div className="flex gap-2">
//             {completeData.recordsFiltered > 0 && (
//               <button
//                 onClick={refundAmount}
//                 disabled={isRefunding}
//                 className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isRefunding ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isRefunding && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Refund All
//               </button>
//             )}

//             {selectedBids.length > 0 && (
//               <button
//                 onClick={revertMultipleBids}
//                 disabled={isMultipleReverting}
//                 className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""}`}
//               >
//                 {isMultipleReverting && (
//                   <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 )}
//                 Revert Selected ({selectedBids.length})
//               </button>
//             )}
//           </div>

//           {/* Export Button (always right side) */}
//           <div className="relative" ref={exportDropdownRef}>
//             <button
//               onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
//               className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
//             >
//               Export
//             </button>

//             {exportDropdownOpen && (
//               <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
//                 {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
//                   <button
//                     key={opt}
//                     onClick={() => exportData(opt.toLowerCase())}
//                     className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                   >
//                     {opt}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
//           {/* Entries */}
//           <div className="flex items-center text-sm text-gray-600">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select id="entries" className="border border-gray-300 rounded px-2 py-1" value={showEntries.length} onChange={(e) => setShowEntries((prev) => ({ ...prev, length: Number(e.target.value) }))}>
//               {options.map((value, index) => (<option key={index} value={value.option}>{value.option}</option>))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           <div className="flex  gap-2">
//             {/* Search */}
//             <div className="flex items-center text-sm">
//               <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
//               <input id="search" type="text" placeholder="Search here..." className="border border-gray-300 rounded px-2 py-1" onChange={(e) => setShowEntries((prev) => ({ ...prev, searchValue: e.target.value }))} />
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
//             <thead className="bg-gray-100">
//   <tr>
//     <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-12">
//       <input
//         type="checkbox"
//         checked={selectedBids.length === bidData.length && bidData.length > 0}
//         onChange={handleSelectAll}
//         className="h-4 w-4"
//       />
//     </th>
//     {[
//       { label: "Date", sortable: true },
//       { label: "User Name", sortable: true },
//       { label: "Mobile", sortable: true },
//       { label: "Market", sortable: true },
//       { label: "Session", sortable: true },
//       { label: "Game", sortable: true },
//       { label: "Number", sortable: true },
//       { label: "Amount", sortable: true },
//       { label: "Actions", sortable: false },
//     ].map((col, i) => (
//       <th key={i} className={`border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 ${col.sortable ? "cursor-pointer min-w-[100px]" : ""}`}
//           onClick={() => col.sortable && orderDirHandler(i)}>
//         <div className="flex items-center gap-1">
//           {col.label}
//           {col.sortable && showEntries.fieldIndex === i ?
//             (showEntries.order === 1 ? <ChevronUp size={14} /> : <ChevronDown size={14} />) :
//             col.sortable && <ChevronDown size={14} className="opacity-30" />}
//         </div>
//       </th>
//     ))}
//   </tr>
// </thead>

// <tbody>
//   {customLoader_state ? (
//     bidData.length > 0 ? (
//       bidData.map((item) => (
//         <tr key={item.id} className="hover:bg-gray-50">
//           <td className="border-r border-gray-200 px-3 py-2 text-center">
//             <input
//               type="checkbox"
//               checked={selectedBids.includes(item.id)}
//               onChange={() => handleSelectBid(item.id)}
//               className="h-4 w-4"
//             />
//           </td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.date}</td>
//           <td className="border-r border-gray-200 px-3 py-2">
//             <Link to={`/dashboard/view-user/${item.userDB_id}`} className="text-blue-600 hover:underline">
//               {item.user_name}
//             </Link>
//           </td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.mobile}</td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.market}</td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.session}</td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.game}</td>
//           <td className="border-r border-gray-200 px-3 py-2">{item.number}</td>
//           <td className="border-r border-gray-200 px-3 py-2">₹{Number(item.amount).toFixed(2)}</td>
//           <td className="border-r border-gray-200 px-3 py-2">
//             <button
//               onClick={() => revertSingleBid(item.id, item)}
//               className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
//             >
//               Revert
//             </button>
//           </td>
//         </tr>
//       ))
//     ) : (
//       <tr>
//         <td colSpan={10} className="text-center py-6 text-gray-500">No data available</td>
//       </tr>
//     )
//   ) : (
//     <tr>
//       <td colSpan={10} className="text-center py-6">
//         <div className="flex items-center justify-center h-64">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//         </div>
//       </td>
//     </tr>
//   )}
// </tbody>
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

// export default BidRevert;