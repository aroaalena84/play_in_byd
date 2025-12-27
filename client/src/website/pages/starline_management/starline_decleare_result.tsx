import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Select from "react-select";
import Full_sangam_number from "../../utils/full_sangam_number";

const Starline_decleare_result: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    go: false,
    save: false,
    winner_btn: false,
    declare_btn: false
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: '',
    selected_open_time: '',
    select_result_date: '',
    selected_gameDB_id: '',
    selected_pana: '',
    auto_digit: '',
    is_open_declare: false,
    data: [],
    recordsFiltered: 0,
    limit: 10,
    isBtn_show: false,
    open_number: '',
    is_declare_show: false,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const todayDate = new Date().toISOString().split('T')[0];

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

    fetch_starline_gameNames: async () => {
      try {
        const response = await axiosHandle.post(
          'admin/starline-game-name-list-grid-data',
          {
            fieldIndex: 1,
            length: 10,
            order: 1,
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

    firstTime_fetch_data: async () => {
      try {
        const response = await axiosHandle.post(
          'admin/starline-result-history-list-load-data',
          {
            result_dec_date: completeData_state.select_result_date || todayDate,
            accessing: '2'
          },
          'Starline Declare result'
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          // games_name: response?.gamesName || [],
          data: response?.data || []
        }));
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
        go: true
      }));

      try {
        const response = await axiosHandle.post(
          'admin/get-decleare-starline-game-data',
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: '2'
          },
          'Starline Declare result'
        );

        if (response?.success) {
          setCompleteData_state((prev: any) => ({
            ...prev,
            pana_number: response?.pana_number || '',
            auto_digit: response?.auto_digit || '',
            selected_pana: response?.open_number,
            is_open_declare: response?.is_open_declare || false,
            is_declare_show: true,
            isBtn_show: response?.open_number && response?.auto_digit ? true : false
          }));
        } else {
          console.warn("Save failed:", response?.msg || "Unknown error");
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          go: false
        }));
      }
    },
    save_result: async () => {
      const {
        selected_gameDB_id,
        selected_date,
        selected_pana,
        auto_digit,
      } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      if (!selected_pana) errors.selected_pana = "Pana is required";

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }

      setCustomLoader_state((prev) => ({
        ...prev,
        save: true
      }));

      try {
        const response = await axiosHandle.post(
          'admin/save-open-starline-game-data',
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            pana_number: selected_pana,
            auto_digit: auto_digit,
            accessing: '2'
          },
          'Starline Declare result'
        );

        if (response?.success) {
          setCompleteData_state((prev: any) => ({
            ...prev,
            isBtn_show: true
          }));
          fetchData_obj.firstTime_fetch_data()

          // Simple success message like main game
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: 'Result saved successfully!',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          console.warn("Save failed:", response?.msg || "Unknown error");
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: response?.msg || "Failed to save result",
          });
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: "Failed to save result",
        });
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          save: false
        }));
      }
    },
    get_winning_prediction_list_data: async () => {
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
        winner_btn: true
      }));

      try {
        const payload = {
          gameDB_id: selected_gameDB_id,
          result_dec_date: selected_date,
          accessing: '10-5'
        };

        const response = await axiosHandle.post(
          'admin/get-open-starline-winner-list',
          payload,
          'Starline Winners List'
        );

        if (response?.success) {
          utils_handler.showWinnerListSwal(
            response?.point || 0,
            response?.win_amt || 0,
            response?.data || []
          );
        } else {
          Swal.fire({
            icon: 'info',
            title: 'No Winners',
            text: response?.msg || 'No winners found for this result',
          });
        }
      } catch (err) {
        console.error("Failed to fetch winner list", err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to fetch winner list',
        });
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          winner_btn: false
        }));
      }
    },


    // declare_result: async () => {
    //   const {
    //     selected_gameDB_id,
    //     selected_date,
    //   } = completeData_state;

    //   const errors: { [key: string]: string } = {};
    //   if (!selected_date) errors.selected_date = "Date is required";
    //   if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";

    //   if (Object.keys(errors).length > 0) {
    //     setFormErrors(errors);
    //     return;
    //   } else {
    //     setFormErrors({});
    //   }

    //   setCustomLoader_state((prev) => ({
    //     ...prev,
    //     declare_btn: true
    //   }));

    //   try {
    //     let response;

    //     response = await axiosHandle.post(
    //       'admin/decleare-open-starline-data',
    //       {
    //         gameDB_id: selected_gameDB_id,
    //         result_dec_date: selected_date,
    //         accessing: '2'
    //       },
    //       'Starline Declare result'
    //     );

    //     if (response?.success) {
    //       setCompleteData_state((prev: any) => ({
    //         ...prev,
    //         isBtn_show: false,
    //         is_open_declare: true
    //       }));
    //       fetchData_obj.firstTime_fetch_data();
    //     } else {
    //       console.warn("Save failed:", response?.msg || "Unknown error");
    //     }
    //   } catch (err) {
    //     console.error("Failed to fetch games", err);
    //   } finally {
    //     setCustomLoader_state((prev) => ({
    //       ...prev,
    //       declare_btn: false
    //     }));
    //   }
    // },


    declare_result: async () => {
      const {
        selected_gameDB_id,
        selected_date,
        selected_open_time
      } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      // === PREVENT DECLARE BEFORE OPEN TIME (Only for Today) ===
      if (selected_date === new Date().toISOString().split('T')[0] && selected_open_time) {
        const now = new Date();
        const istNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

        const [time, period] = selected_open_time.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;

        const gameOpenTime = new Date();
        gameOpenTime.setHours(hours, minutes, 0, 0);

        // Add 1-minute buffer
        if (istNow < new Date(gameOpenTime.getTime() + 60 * 1000)) {
          const minsLeft = Math.ceil((gameOpenTime.getTime() + 60000 - istNow.getTime()) / 60000);
          // setFormErrors({
            alert(`Wait ${minsLeft} min(s) after ${selected_open_time} to declare`)
          // });
          return;
        }
      }

      setCustomLoader_state(prev => ({ ...prev, declare_btn: true }));

      try {
        const response = await axiosHandle.post(
          'admin/decleare-open-starline-data',
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: '2'
          },
          'Starline Declare result'
        );

        if (response?.success) {
          Swal.fire("Success", "Result declared!", "success");
          setCompleteData_state((prev: any) => ({ ...prev, is_open_declare: true, isBtn_show: false }));
          fetchData_obj.firstTime_fetch_data();
        }
      } catch (err: any) {
        Swal.fire("Error", err?.response?.data?.msg || "Failed", "error");
      } finally {
        setCustomLoader_state(prev => ({ ...prev, declare_btn: false }));
      }
    },

    show_winners_list_data: async (item: any) => {
      setCustomLoader_state((prev) => ({
        ...prev,
        winner_btn: true
      }));

      try {
        const payload = {
          gameDB_id: item?.gameDB_id,
          result_dec_date: item?.result_date || item?.result_date_long,
          accessing: '10-5',
          winner: true
        };

        console.log("Fetching starline winners with payload:", payload);

        const response = await axiosHandle.post(
          'admin/get-open-starline-winner-list',
          payload,
          'Starline Winners List'
        );

        if (response?.success) {
          // Use the existing showWinnerListSwal function
          utils_handler.showWinnerListSwal(
            response?.point || 0,
            response?.win_amt || 0,
            response?.data || []
          );
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: response?.msg || 'No winners found for this result',
          });
        }
      } catch (error) {
        console.error("Error fetching starline winner data:", error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to fetch winner data',
        });
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          winner_btn: false
        }));
      }
    },
    // In your delete_result function, use the corrected API:
    delete_result: async (item: any) => {
      const result = await Swal.fire({
        title: "Delete Starline Result",
        text: "Are you sure you want to delete this declared starline result?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
      });

      if (result.isConfirmed) {
        try {
          const payload = {
            gameDB_id: item?.gameDB_id,
            result_dec_date: item?.result_date_long || item?.result_date,
            accessing: '10-5',
          };

          const response = await axiosHandle.post(
            'admin/delete-open-starline-result-data',
            payload,
            'Delete Starline result'
          );

          if (response?.success) {
            // Remove from UI
            setCompleteData_state((prev: any) => ({
              ...prev,
              data: prev.data.filter((dataItem: any) => dataItem._id !== item._id),
            }));
            Swal.fire("Deleted!", response.msg, "success");
            fetchData_obj.firstTime_fetch_data();
          } else {
            Swal.fire("Error!", response?.msg || "Failed to delete result", "error");
          }
        } catch (error) {
          console.error("Error deleting starline result:", error);
          Swal.fire("Error!", "Failed to delete result", "error");
        }
      }
    },



    bid_revert: async (item: any) => {
      const result = await Swal.fire({
        title: "Complete Bid Revert",
        text: "This will revert ALL bids for this game - refund bet amounts, deduct winnings, and delete all records. This action cannot be undone!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, revert everything!",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
      });

      if (result.isConfirmed) {
        // Show loading
        Swal.fire({
          title: 'Processing...',
          text: 'Reverting all bids and refunding amounts',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        try {
          const payload = {
            gameDB_id: item?.gameDB_id,
            result_dec_date: item?.result_date_long || item?.result_date,
            resultId: item?._id
          };

          console.log("Complete bid revert payload:", payload);

          const response = await axiosHandle.post(
            'admin/complete-starline-bid-revert',
            payload,
            'Complete Starline Bid Revert'
          );

          if (response?.success) {
            // Remove from UI
            setCompleteData_state((prev: any) => ({
              ...prev,
              data: prev.data.filter((dataItem: any) => dataItem._id !== item._id),
            }));

            Swal.fire({
              icon: 'success',
              title: 'Complete Bid Revert Successful!',
              html: `
                <div style="text-align: left;">
                  <p><strong>Successfully reverted all bids:</strong></p>
                  <p>• ${response?.data?.processedBidsCount} bids processed</p>
                  <p>• Winning amount refunded: ${response?.data?.totalWinningDeducted}</p>
                  <p>• Bet amount refunded: ${response?.data?.totalBetAmountRefunded}</p>
                  <p>• ${response?.data?.deletedBidsCount} bid records deleted</p>
                  <p>• All transaction records cleared</p>
                </div>
              `,
              timer: 6000,
              showConfirmButton: true
            });

            fetchData_obj.firstTime_fetch_data();
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Error!',
              text: response?.msg || 'Failed to revert bids',
            });
          }

        } catch (error) {
          console.error("Error in complete bid revert:", error);
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Failed to revert bids. Please try again.',
          });
        }
      }
    },
  };

  const utils_handler = {
    digit_generater: (digit: string): number => {
      const sumDigits = digit
        .split("")
        .reduce((sum, digit) => sum + parseInt(digit, 10), 0);
      return sumDigits % 10;
    },
    showWinnerListSwal: (totalBidAmount: number, totalWinAmount: number, data: any[]) => {
      const tableRows = data.map((item, index) => `
        <tr class="text-sm text-gray-700">
          <td class="px-2 py-1 text-center">${index + 1}</td>
          <td class="px-2 py-1 text-center cursor-pointer text-blue-600 underline">
            <a href="/dashboard/view-user/${item.userDB_id}" target="_blank">
              ${item.user_name}
            </a>
          </td>
          <td class="px-2 py-1 text-center">${item.points}</td>
          <td class="px-2 py-1 text-center">${item.win_amt}</td>
          <td class="px-2 py-1 text-center">${item.pana}</td>
          <td class="px-2 py-1 text-center">${item.bid_tx_id}</td>
        </tr>
      `).join('');

      Swal.fire({
        title: '<strong>Winner List</strong>',
        html: `
          <div class="text-left mb-3">
            <p><strong>Total Bid Amount :</strong> ${totalBidAmount}</p>
            <p><strong>Total Winning Amount :</strong> ${totalWinAmount}</p>
          </div>
          <div class="max-h-60 overflow-y-auto">
            <table class="min-w-full border border-gray-300 rounded text-left">
              <thead class="bg-gray-100 text-gray-600 text-sm sticky top-0 z-1">
                <tr>
                  <th class="px-2 text-center py-1">#</th>
                  <th class="px-2 text-center py-1">User Name</th>
                  <th class="px-2 text-center py-1">Bid Points</th>
                  <th class="px-2 text-center py-1">Winning Amount</th>
                  <th class="px-2 text-center py-1">Type</th>
                  <th class="px-2 text-center py-1">Bid TX ID</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>
        `,
        width: '900px',
        showCloseButton: true,
        showConfirmButton: false,
        focusConfirm: false,
        customClass: {
          popup: 'p-4 rounded shadow',
        }
      });
    }
  }

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
    fetchData_obj.fetch_starline_gameNames();
  }, []);

  useEffect(() => {
    setCompleteData_state((prev: any) => ({
      ...prev,
      selected_date: todayDate,
      select_result_date: todayDate,
    }));
  }, []);

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
  }, [completeData_state?.select_result_date]);

  return (
    <main className="mx-auto space-y-6 p-4 ">
      {/* Select Game Section */}
      <section className="bg-white rounded-xl p-4 md:p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-semibold text-gray-800">Select Game</h2>
        <div className="flex flex-wrap gap-4 items-end mb-2">
          {/* Date */}
          <div className="flex flex-col w-full sm:w-52">
            <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={completeData_state.selected_date || todayDate}
              className="border rounded px-3 py-2 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_date: e.target.value,
                  is_declare_show: false,
                }))
              }
            />
            {formErrors.selected_date && (
              <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>
            )}
          </div>

          {/* Game Name */}
          {/* <div className="flex flex-col w-full sm:w-52 relative">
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
          </div> */}

          {/* Game Name - UPDATED */}
          <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
            <select
              className="border rounded px-3 py-2 text-sm"
              value={completeData_state.selected_gameDB_id || ""}
              onChange={(e) => {
                const gameId = e.target.value;
                if (!gameId) {
                  setCompleteData_state((prev: any) => ({
                    ...prev,
                    selected_gameDB_id: "",
                    selected_game_name: "",
                    selected_open_time: "",   // ← Now we store open_time
                    is_declare_show: false,
                  }));
                  return;
                }

                const selectedGame = completeData_state.games_name.find(
                  (g: any) => g._id === gameId
                );

                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameDB_id: selectedGame._id,
                  selected_game_name: selectedGame.game_name,
                  selected_open_time: selectedGame.open_time,   // ← SAVE OPEN TIME HERE
                  is_declare_show: false,
                }));
              }}
            >
              <option value="">Select Name</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>

            <div>
              {formErrors.selected_gameDB_id && (
                <span className="text-red-500 text-xs mt-2 absolute bottom-[-20px]">
                  {formErrors.selected_gameDB_id}
                </span>
              )}
            </div>
          </div>

          {/* Go Button */}
          <div className="flex flex-col w-full sm:w-auto">
            <label className="invisible mb-1">Go</label>
            <button
              onClick={fetchData_obj.get_decleare_data}
              disabled={customLoader_state.go}
              className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                ${customLoader_state.go
                  ? 'bg-blue-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                }`}
            >
              {customLoader_state.go ? (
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
                  Loading...
                </>
              ) : (
                'Go'
              )}
            </button>
          </div>
        </div>

      </section>

      {/* Declare Result Section */}
      {completeData_state.is_declare_show && <section className="bg-white rounded-xl p-4 md:p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-semibold text-gray-800">Declare Result</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Pana Field */}
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Pana</label>
            <Select
              options={Full_sangam_number.map((v: string) => ({ value: v, label: v }))}
              placeholder="Select Pana..."
              value={Full_sangam_number.find((v) => v === completeData_state.selected_pana) ? { label: completeData_state.selected_pana, value: completeData_state.selected_pana } : null}
              className="text-sm"
              onChange={(e: any) =>
                setCompleteData_state((prev: any) => {
                  const digit = utils_handler.digit_generater(e.value);
                  return {
                    ...prev,
                    selected_pana: e.value,
                    auto_digit: digit,
                  };
                })
              }
            />
            {formErrors.selected_open_pana && (
              <span className="text-red-500 text-xs mt-1">{formErrors.selected_pana}</span>
            )}
          </div>

          {/* Digit Preview */}
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Digit</label>
            <input
              type="text"
              value={completeData_state.auto_digit}
              disabled
              className="border rounded px-3 py-2 text-sm bg-gray-100"
            />
          </div>
        </div>

        {/* Save Button */}
        {!completeData_state.is_open_declare && <div className="flex justify-end items-center gap-4 flex-wrap md:flex-nowrap mt-4">
          {/* Save Button */}
          <button
            onClick={fetchData_obj.save_result}
            disabled={customLoader_state.save}
            className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                            ${customLoader_state.save
                ? 'bg-blue-400 cursor-not-allowed text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
              }`}
          >
            {customLoader_state.save ? (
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
                Saving...
              </>
            ) : (
              'Save'
            )}
          </button>

          {/* Show Winner + Declare buttons */}
          {completeData_state?.isBtn_show && (
            <div className="flex items-center gap-3">
              <button
                disabled={customLoader_state.winner_btn}
                className="bg-green-600 cursor-pointer hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded transition"
                onClick={fetchData_obj.get_winning_prediction_list_data}
              >
                {customLoader_state.winner_btn ? (
                  <span className="flex items-center gap-2">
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
                    Showing...
                  </span>
                ) : (
                  'Show Winner'
                )}
              </button>
              <button
                disabled={customLoader_state.declare_btn}
                className="bg-purple-600 cursor-pointer hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded transition"
                onClick={fetchData_obj.declare_result}
              >
                {customLoader_state.declare_btn ? (
                  <span className="flex items-center gap-2">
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
                    Declaring...
                  </span>
                ) : (
                  'Declare'
                )}
              </button>
            </div>
          )}
        </div>}

        {formErrors.open_result_not_declare && (
          <div className="bg-red-100 border border-red-400 text-red-700 text-xs px-3 py-2 rounded-md mt-1">
            {formErrors.open_result_not_declare}
          </div>
        )}
      </section>}

      {/* Game Result History Section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-lg">Game Result History</h3>
        <div>
          <label htmlFor="history-date" className="text-gray-800 text-sm font-normal block mb-2">
            Select Result Date
          </label>
          <input
            type="date"
            id="history-date"
            name="history-date"
            value={completeData_state.select_result_date || todayDate}
            onChange={(e) =>
              setCompleteData_state((prev: any) => ({
                ...prev,
                select_result_date: e.target.value,
                is_declare_show: false,
              }))
            }
            className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 w-8">#</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Game Name</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Result Date</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[120px]">Open Declare Date</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[80px]">Number</th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[200px]">Action</th>
              </tr>
            </thead>
            <tbody>
              {completeData_state?.data?.length > 0 ? (
                completeData_state.data.map((item: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{index + 1}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.game_name || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.result_date || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.open_date || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">{item?.open_result || '-'}</td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      <div className="flex gap-2">
                        <button
                          className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded transition cursor-pointer"
                          onClick={() => fetchData_obj.show_winners_list_data(item)}
                        >
                          Show Winner
                        </button>
                        <button
                          className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded transition cursor-pointer"
                          onClick={() => fetchData_obj.delete_result(item)}
                        >
                          Delete Result
                        </button>
                        <button
                          className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-semibold px-3 py-1 rounded transition cursor-pointer"
                          onClick={() => fetchData_obj.bid_revert(item)}
                        >
                          Bid Revert
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-gray-500">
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

export default Starline_decleare_result;
