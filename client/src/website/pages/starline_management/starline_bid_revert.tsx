import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AxiosHandle from "../../utils/axiosHandle";
import Pagination from "../../components/pagination";
import { ChevronDown, ChevronUp } from "lucide-react";
import { options } from "../../utils/otherFix_values";
import Fail_top_right_message from "../../utils/fail_top_right_message";
// import type { Session } from "inspector/promises";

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

const StarlineBidRevert = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const today = new Date().toISOString().split("T")[0];

  const [selectedGame, setSelectedGame] = useState("all");
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [appliedFilters, setAppliedFilters] = useState({
    game: "",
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
    data: [],
    recordsFiltered: 0,
    limit: 10,
    gamesName: [],
    users: [],
  });

  const [bidData, setBidData] = useState<any[]>([]);
  const [allIds, setAllIds] = useState<any[]>([]);

  const [customLoader_state, setCustomLoader_state] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<{ date?: string; game?: string }>({});

  const [isDropdownOpen_state, setIsDropdownOpen_state] = useState(false);
  const [searchText_state, setSearchText_state] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement | null>(null);

  const [selectedBids, setSelectedBids] = useState<string[]>([]);
  const [isMultipleReverting, setIsMultipleReverting] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  // Function to parse time string to minutes for sorting
  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 0;

    const [time, period] = timeStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    // Handle 12-hour format conversion
    if (period === "PM" && hours !== 12) {
      hours += 12;
    } else if (period === "AM" && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  };

  // Function to sort data by open time
  const sortDataByOpenTime = (data: any[]): any[] => {
    return [...data].sort((a, b) => {
      const timeA = parseTimeToMinutes(a.open_time);
      const timeB = parseTimeToMinutes(b.open_time);
      return timeA - timeB;
    });
  };
  // Fetch games list
  useEffect(() => {
    // (async () => {
    //   try {
    //     setCustomLoader_state(false);
    //     const response = await axiosHandle.get(
    //       "admin/get-starline-game-list",
    //       "Starline Bid Revert",
    //       "10-1"
    //     );

    //     // Sort games by time using a custom sort function
    //     const sortedGames =
    //       response?.gamesName?.sort((a: any, b: any) => {
    //         return compareTimeStrings(a.game_name, b.game_name);
    //       }) || [];

    //     setCompleteData((prev) => ({
    //       ...prev,
    //       gamesName: sortedGames,
    //     }));
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   } finally {
    //     setCustomLoader_state(true);
    //   }
    // })();

    (async () => {
      try {
        const response = await axiosHandle.post(
          "admin/starline-game-name-list-grid-data",
          {
            fieldIndex: 1,
            length: 10,
            order: 1,
            start: 1,
            accessing: "10-3",
          },
          "starline game names"
        );

        if (response && response.success) {
          const sortedData = sortDataByOpenTime(response.data);

          setCompleteData((prev) => ({
            ...prev,
            gamesName: sortedData || [],
          }));
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      }
    })();
  }, []);

  // Custom comparator for time strings
  // const compareTimeStrings = (timeA: String, timeB: String) => {
  //   const convertToMinutes = (timeStr: String) => {
  //     const [time, modifier] = timeStr.split(" ");
  //     let [hours, minutes] = time.split(":").map(Number);

  //     if (modifier === "PM" && hours !== 12) hours += 12;
  //     if (modifier === "AM" && hours === 12) hours = 0;

  //     return hours * 60 + (minutes || 0);
  //   };

  //   return convertToMinutes(timeA) - convertToMinutes(timeB);
  // };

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
      const start = (page - 1) * showEntries.length; // This should be correct

      const payload: any = {
        ...showEntries,
        start: start, // This sends the starting position
        length: showEntries.length,
        gameDB_id: filters.game,
        date: filters.date,
        accessing: "10-8",
      };
      console.log("🚀 ~ fetchBidHistory ~ payload:", payload)

      if (filters.user && filters.user._id) {
        payload.userDB_id = filters.user._id;
      }

      const response = await axiosHandle.post(
        "admin/get-starline-bid-revert-data",
        payload,
        "Starline Bid Revert"
      );

      console.log("🚀 ~ fetchBidHistory ~ response?.data:", response?.data);
      if (response?.data) {
        setAllIds(response.data.map((item: any) => item._id) || []);

        const transformedData = response.data.map(
          (item: any, index: number) => ({
            id: item._id,
            index: start + index + 1,
            // date: item.bid_date,
            date: item.insert_date,
            userDB_id: item.userDB_id,
            user_name: item.user_name,
            game_name: item.game_name,
            session: item.session,
            open_pana: item.open_pana,
            close_pana: item.close_pana,
            mobile: item.mobile || "N/A",
            points: item.points,
            number: item.number,
            bid_date: item.bid_date,
            originalData: item,
          })
        );
        console.log("🚀 ~ fetchBidHistory ~ response.data:", response.data);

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

  useEffect(() => {
    const newFilters = {
      game: selectedGame,
      date: selectedDate,
      user: selectedUser,
    };

    // alert("page changed") 
    fetchBidHistory(currentPage?.bid_management, newFilters);

  }, [currentPage.bid_management]);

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
          accessing: "10-8",
        };

        const response = await axiosHandle.post(
          "admin/starline-revert-single-bid",
          payload,
          "Revert Starline Bid"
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
          accessing: "10-8",
          get_all_data: true,
          userDB_id: "",
        };

        if (appliedFilters?.user && appliedFilters?.user?._id) {
          payload.userDB_id = appliedFilters.user._id;
        }

        const response = await axiosHandle.post(
          "admin/get-starline-bid-revert-data",
          payload,
          "Starline Bid Revert All"
        );
        console.log("🚀 ~ revertMultipleBids ~ response data :", response.data);

        if (response?.data) {
          selectedBidsData = response.data.map((item: any) => ({
            id: item._id,
            userDB_id: item.userDB_id,
            amount: item.points,
            date: item.bid_date,
            game: item.game_name,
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
            <p>• Number of Users: ${isSelectAll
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

        // Create payload for starline
        const payload = {
          bid_ids: selectedBids,
          bids_data: selectedBidsData.map((bid: any) => {
            console.log(
              "🚀 ~ revertMultipleBids ~ bid.bid_tx_id:",
              bid.bid_tx_id
            );
            return {
              id: bid.id,
              userDB_id: bid.userDB_id,
              amount: bid.points,
              date: bid.date,
              bid_tx_id: bid.bid_tx_id,
            };
          }),
          gameDB_id: appliedFilters.game,
          bid_revert_date: appliedFilters.date,
          accessing: "10-8",
        };

        console.log("📡 Sending starline revert payload:", {
          bid_ids_count: payload.bid_ids.length,
          bids_data_count: payload.bids_data.length,
          total_amount: totalAmount,
        });

        const response = await axiosHandle.post(
          "admin/starline-revert-multiple-bids",
          payload,
          "Revert Multiple Starline Bids"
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
                <p><strong>Successfully reverted ${response.data.revertedCount
              } bids:</strong></p>
                <p>• Total refunded: ₹${response.data.totalRefunded?.toFixed(2) ||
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

  const orderDirHandler = (index: number) => {
    setShowEntries((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  // Fetch user list for dropdown
  const fetchUserList = async (searchValue = "", page = 1, pageSize = 100) => {
    try {
      const payload = {
        start: page,
        length: pageSize,
        searchValue: searchValue,
        fieldIndex: 0,
        order: -1,
        accessing: "2",
      };

      const resp = await axiosHandle.post(
        "admin/user-list-grid-data",
        payload,
        "User List",
        "2"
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

  const exportData = (type: string) => {
    console.log(
      "Export type:",
      type,
      "Total filtered:",
      completeData.recordsFiltered
    );
    setExportDropdownOpen(false);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      )
        setIsDropdownOpen_state(false);
      if (
        exportDropdownRef.current &&
        !exportDropdownRef.current.contains(e.target as Node)
      )
        setExportDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchUserList();
  }, []);

  useEffect(() => {
    setCurrentPage((prev) => ({ ...prev, bid_management: 1 }));
    fetchBidHistory(currentPage.bid_management, {
      game: selectedGame,
      date: selectedDate,
      user: selectedUser,
    });
    console.log("🔄 showEntries changed:", showEntries);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    // selectedStatus,
    showEntries.length,
    showEntries.fieldIndex,
    showEntries.order,
    showEntries.searchValue,
  ]);

  const totalPages = Math.ceil(
    completeData.recordsFiltered / (showEntries.length || 10)
  );

  console.log("🚀 ~ StarlineBidRevert ~ bidData:", bidData);

  return (
    <main className="mx-auto space-y-4">
      {/* Filters section */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Starline Bid Revert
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
              <option value="all">All games</option>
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
                    className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""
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
            className={`border-2 cursor-pointer self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-4 py-2 hover:bg-blue-700 transition flex items-center justify-center gap-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""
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
          Starline Bid History List
        </h2>

        <div className="flex justify-between items-center w-full">
          {/* Action Buttons */}
          <div className="flex gap-2">
            {/* Refund All - Show when ALL bids across all pages are selected */}
            {selectedBids.length === allIds.length && allIds.length > 0 && (
              <button
                onClick={revertMultipleBids}
                disabled={isMultipleReverting}
                className={`flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""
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
                className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ease-in-out ${isMultipleReverting ? "opacity-60 cursor-not-allowed" : ""
                  }`}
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
                  "#",
                  "User Name",
                  "Mobile",
                  "Session",
                  "Game",
                  "Digit",
                  "Amount",
                  "Date",
                  "Actions",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["Session", "Digit", "Amount", "Date"].includes(
                      label
                    )
                      ? "cursor-pointer min-w-[120px]"
                      : ""
                      }`}
                    onClick={
                      ["Session", "Digit", "Amount", "Date"].includes(
                        label
                      )
                        ? () => orderDirHandler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Session", "Digit", "Amount", "Date"].includes(
                        label
                      ) &&
                        (showEntries.fieldIndex === i ? (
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
                        {item.session}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.game_name}
                      </td>
                      {/* <td className="border-r border-gray-200 px-3 py-2">{item.session === "Open" ? item.open_pana : item.close_pana}</td> */}
                      <td className="border-r border-gray-200 px-3 py-2">
                        {item.number}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        ₹{Number(item.points).toFixed(2)}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-2">
                        {/* {item.date} */}
                        {new Date(item.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: true,
                        })}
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

export default StarlineBidRevert;
