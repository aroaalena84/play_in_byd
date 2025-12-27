import { useEffect, useState } from "react";
import Swal from "sweetalert2";
// import withReactContent from "sweetalert2-react-content";

import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Select from "react-select";
import Jodi_digit_number from "../../utils/jodi_digit_number";
// import { PencilLine, Trash2 } from "lucide-react";
// import Success_top_right_message from "../utils/success_top_right_message";

const Galidisswar_decleare_result: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState({
    go: false,
    save: false,
    winner_btn: false,
    declare_btn: false,
  });

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: "",
    select_result_date: "",
    selected_gameDB_id: "",
    selected_open_time: "",
    selected_pana: "",
    auto_digit: "",
    is_close_declare: false,
    data: [],
    recordsFiltered: 0,
    limit: 10,
    isBtn_show: false,
    close_number: "",
    is_declare_show: false,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const todayDate = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"

  const fetchData_obj = {
    firstTime_fetch_data: async () => {
      try {
        const response = await axiosHandle.post(
          "admin/galidisswar-result-history-list-load-data",
          {
            result_dec_date: completeData_state.select_result_date || todayDate,
            accessing: "11-4",
          },
          "Galidisswar Declare result"
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          // games_name: response?.gamesName || [],
          data: response?.data || [],
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      }
    },

    fetch_game_name_list: async () => {
      // setCustomLoader_state(false);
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

        setCompleteData_state((prev: any) => ({
          ...prev,
          games_name: sortedData || [],
        }));
      }
      // setCustomLoader_state(true);
    },

    get_decleare_data: async () => {
      const { selected_gameDB_id, selected_date } = completeData_state;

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
        go: true,
      }));

      try {
        const response = await axiosHandle.post(
          "admin/get-decleare-galidisswar-game-data",
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: "11-4",
          },
          "Galidisswar Declare result"
        );

        if (response?.success) {
          setCompleteData_state((prev: any) => ({
            ...prev,
            pana_number: response?.pana_number || "",
            auto_digit: response?.auto_digit || "",
            selected_pana: response?.close_number,
            is_close_declare: response?.is_close_declare || false,
            is_declare_show: true,
            isBtn_show:
              response?.close_number && response?.auto_digit ? true : false,
          }));
        } else {
          console.warn("Save failed:", response?.msg || "Unknown error");
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          go: false,
        }));
      }
    },

    save_result: async () => {
      const { selected_gameDB_id, selected_date, selected_pana, auto_digit } =
        completeData_state;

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
        save: true,
      }));

      try {
        const response = await axiosHandle.post(
          "admin/save-galidisswar-game-data",
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            pana_number: selected_pana,
            auto_digit: auto_digit,
            accessing: "11-4",
          },
          "Galidisswar Declare result"
        );

        if (response?.success) {
          setCompleteData_state((prev: any) => ({
            ...prev,
            isBtn_show: true,
          }));
          fetchData_obj.firstTime_fetch_data();
        } else {
          console.warn("Save failed:", response?.msg || "Unknown error");
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          save: false,
        }));
      }
    },

    get_winning_prediction_list_data: async () => {
      const { selected_gameDB_id, selected_date } = completeData_state;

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
        winner_btn: true,
      }));
      try {
        let response;

        response = await axiosHandle.post(
          "admin/get-galidisswar-winner-list-declare",
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: "11-4",
          },
          "Galidisswar Declare result"
        );

        if (response?.success) {
          utils_handler.showWinnerListSwal(
            response?.point || 0,
            response?.win_amt || 0,
            response?.data || []
          );
        } else {
          console.warn("Fetch failed:", response?.msg || "Unknown error");
        }
      } catch (err) {
        console.error("Failed to fetch prediction list", err);
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          winner_btn: false,
        }));
      }
    },

    delete_result: async (item: any) => {
      //gameDB_id: string, result_date_long: any
      try {
        console.log("Item to delete:", item);
        const choiceResult = await Swal.fire({
          title: "Delete Result",
          text: "Which session result do you want to delete?",
          icon: "question",
          showCancelButton: true,
          // showDenyButton: true,
          // confirmButtonText: 'Delete close',
          // denyButtonText: 'Delete Close',
          confirmButtonText: "Delete",
          cancelButtonText: "Cancel",
          confirmButtonColor: "#3085d6",
          denyButtonColor: "#f59e0b",
          cancelButtonColor: "#d33",
        });

        if (choiceResult.isDismissed) {
          return; // Cancelled by user
        }

        let endpoint = "";
        if (choiceResult.isConfirmed) {
          endpoint = "admin/delete-close-galidisswar-result-data";
        }
        // else if (choiceResult.isDenied) {
        //     endpoint = 'admin/delete-close-result-data';
        // }

        setCustomLoader_state((prev) => ({
          ...prev,
          save: true,
        }));

        const response = await axiosHandle.post(
          endpoint,
          {
            gameDB_id: item?.gameDB_id,
            result_dec_date: item?.result_date,
            accessing: "11-4",
          },
          "Declare result"
        );

        if (response?.success) {
          // Success_top_right_message('Result has been deleted.');
          fetchData_obj.firstTime_fetch_data();
        } else {
          Swal.fire(
            "Error!",
            response?.msg || "Unknown error occurred.",
            "error"
          );
        }
      } catch (err) {
        console.error("Failed to delete result:", err);
        Swal.fire("Error!", "Something went wrong while deleting.", "error");
      } finally {
        setCustomLoader_state((prev) => ({
          ...prev,
          save: false,
        }));
      }
    },

    show_galidissawar_winners_list_data: async (item: any) => {
      console.log("Fetching galidissawar winners list for:", item);

      setCustomLoader_state((prev) => ({
        ...prev,
        winner_btn: true,
      }));

      // Store the current item in a variable to avoid closure issues
      const currentItem = item;
      const bidDate = completeData_state?.select_result_date;
      const formattedDate = bidDate
        ? bidDate + "T00:00:00.000Z"
        : new Date().toISOString().split("T")[0] + "T00:00:00.000Z";

      // Extract just the digits without the suffix (remove anything after -)
      const getCleanDigit = (digit: string) => {
        if (!digit) return null;
        // Remove any suffix after hyphen and trim
        return digit.split("-")[0].trim();
      };

      // Function to fetch winner data for galidissawar
      const fetchGalidissawarWinnerData = async () => {
        const closeDigitValue = getCleanDigit(
          currentItem?.close_result || currentItem?.close_number
        );

        const payload = {
          gameDb_id:
            currentItem?.gameDB_id || completeData_state.selected_gameDB_id,
          bid_date: formattedDate,
          closeDigit: closeDigitValue,
          accessing: "11-4",
        };

        console.log("Fetching galidissawar winners with payload:", payload);

        try {
          const response = await axiosHandle.post(
            "admin/fetch-galidissawar-game-result-history",
            payload,
            "Declare result"
          );

          if (response?.success) {
            return {
              success: true,
              data: response.data || [],
              payload: payload,
            };
          } else {
            return {
              success: false,
              error: response?.msg || "Failed to fetch winner data",
            };
          }
        } catch (error) {
          console.error("Error fetching galidissawar winner data:", error);
          return {
            success: false,
            error: "Failed to fetch winner data",
          };
        }
      };

      // Fetch winner data
      const result = await fetchGalidissawarWinnerData();

      if (!result.success) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.error,
        });
        setCustomLoader_state((prev) => ({ ...prev, winner_btn: false }));
        return;
      }

      const winnerData = result.data;

      // Create table HTML function
      const createTable = (winners: any[]) => {
        if (winners.length === 0) {
          return '<div style="text-align:center; padding:20px; color:#666;">No winners found for this session and digit</div>';
        }

        return `
            <div style="max-height:400px; overflow:auto;">
                <table style="width:100%; border-collapse:collapse; font-size:14px;">
                    <thead>
                        <tr style="background:#f3f4f6; text-align:center;">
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
                        ${winners
            .map(
              (w, index) => `
                            <tr>
                                <td style="border:1px solid #ddd; padding:8px;">${index + 1
                }</td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.userData?.user_name || "N/A"}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px; text-align:center;">
                                    ${w.points || 0}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px; text-align:center;">
                                    ${w.winning_points || 0}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.pana || "N/A"}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.digits || "N/A"}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.session || "N/A"}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px; font-size:12px;">
                                    ${w.bid_tx_id || "N/A"}
                                </td>
                            </tr>
                        `
            )
            .join("")}
                    </tbody>
                </table>
            </div>
        `;
      };

      // Calculate totals function
      const calculateTotals = (winners: any[]) => {
        const totalBidPoints = winners.reduce(
          (sum: number, item: any) => sum + (item.points || 0),
          0
        );
        const totalWinningPoints = winners.reduce(
          (sum: number, item: any) => sum + (item.winning_points || 0),
          0
        );
        const totalWinners = winners.length;
        return { totalBidPoints, totalWinningPoints, totalWinners };
      };

      // Get clean digits for display
      const getDisplayDigit = (digit: string) => {
        return getCleanDigit(digit) || "N/A";
      };

      // Initial totals
      const totals = calculateTotals(winnerData);
      const currentDigit = getDisplayDigit(
        currentItem?.close_result || currentItem?.close_number
      );

      // Create the SweetAlert
      await Swal.fire({
        title: `Winners List - Close Session`,
        html: `
            <div style="margin-bottom:15px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap;">
                    <div style="margin-bottom:5px;"><strong>Game:</strong> ${currentItem?.game_name || "N/A"
          }</div>
                    <div style="margin-bottom:5px;"><strong>Date:</strong> ${bidDate || "N/A"
          }</div>
                    <div style="margin-bottom:5px;"><strong>Digit:</strong> ${currentDigit}</div>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:10px; flex-wrap:wrap; background:#f8f9fa; padding:8px; border-radius:4px;">
                    <div style="margin-bottom:5px;"><strong>Total Winners:</strong> ${totals.totalWinners
          }</div>
                    <div style="margin-bottom:5px;"><strong>Total Bid Points:</strong> ${totals.totalBidPoints
          }</div>
                    <div style="margin-bottom:5px;"><strong>Total Winning Points:</strong> ${totals.totalWinningPoints
          }</div>
                </div>
            </div>
            <div id="tableContainer">${createTable(winnerData)}</div>
        `,
        width: "1000px",
        showConfirmButton: true,
        confirmButtonText: "Close",
      });

      setCustomLoader_state((prev) => ({
        ...prev,
        winner_btn: false,
      }));
    },
    galidissawar_bid_revert: async (item: any) => {
      const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
      };

      const result = await Swal.fire({
        title: "Revert Bid",
        text: `Are you sure you want to revert all bids for ${item.result_date ? formatDate(item.result_date) : "this date"
          }?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Revert All Bids",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        showCloseButton: true,
        reverseButtons: false,
      });

      if (result.isConfirmed) {
        console.log("Reverting galidissawar bids for result:", item);

        // Show loading
        Swal.fire({
          title: "Processing...",
          text: `Reverting all close session bids`,
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        try {
          const payload = {
            gameDB_id: item?.gameDB_id,
            result_dec_date: item?.result_date_long || item?.result_date,
            resultId: item?._id,
            accessing: "11-4",
          };

          console.log("🚀 ~ Galidisswar_decleare_result ~ item:", item);
          console.log("Galidissawar bid revert payload:", payload);

          const response = await axiosHandle.post(
            "admin/revert-galidissawar-bids",
            payload,
            `Revert galidissawar bids`
          );

          if (response?.success) {
            // Remove from UI since galidissawar only has one session
            setCompleteData_state((prev: any) => ({
              ...prev,
              data: prev.data.filter(
                (dataItem: any) => dataItem._id !== item._id
              ),
            }));

            Swal.fire({
              icon: "success",
              title: "Bids Reverted!",
              html: `
                        <div style="text-align: left;">
                            <p><strong>Successfully reverted all close session bids:</strong></p>
                            <p>• ${response.data.revertedBidsCount || 0
                } bids reverted</p>
                            <p>• Total refunded: ${response.data.totalRefundedAmount || 0
                } points</p>
                            <p>• Game result deleted</p>
                        </div>
                    `,
              timer: 5000,
              showConfirmButton: true,
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "Error!",
              text: response?.msg || `Failed to revert bids`,
            });
          }
        } catch (error) {
          console.error("Error reverting galidissawar bids:", error);
          Swal.fire({
            icon: "error",
            title: "Error!",
            text: `Failed to revert bids. Please try again.`,
          });
        }
      }
    },
    // declare_result: async () => {
    //   const { selected_gameDB_id, selected_date } = completeData_state;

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
    //     declare_btn: true,
    //   }));

    //   try {
    //     let response;

    //     response = await axiosHandle.post(
    //       "admin/decleare-galidisswar-data",
    //       {
    //         gameDB_id: selected_gameDB_id,
    //         result_dec_date: selected_date,
    //         accessing: "11-4",
    //       },
    //       "Galidisswar Declare result"
    //     );

    //     if (response?.success) {
    //       setCompleteData_state((prev: any) => ({
    //         ...prev,
    //         isBtn_show: false,
    //         is_close_declare: true,
    //       }));
    //       fetchData_obj.firstTime_fetch_data();
    //     } else {
    //       Swal.fire({
    //         title: "Error!",
    //         text:
    //           response?.msg || response.message || "Failed to declare result",
    //         icon: "error",
    //         confirmButtonText: "OK",
    //       });
    //     }
    //   } catch (err: any) {
    //     console.error("Failed to declare result", err);
    //     Swal.fire({
    //       icon: "error",
    //       title: err?.response?.data?.message || "Error!",
    //     });
    //   } finally {
    //     setCustomLoader_state((prev) => ({
    //       ...prev,
    //       declare_btn: false,
    //     }));
    //   }
    // },

    declare_result: async () => {
      const { selected_gameDB_id, selected_date, selected_open_time } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      // === BLOCK DECLARE IF TIME NOT PASSED (Only for Today) ===
      if (selected_date === todayDate && selected_open_time) {
        const now = new Date();
        const istNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

        const [time, period] = selected_open_time.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;

        const gameTime = new Date();
        gameTime.setHours(hours, minutes, 0, 0);

        // 1-minute buffer
        if (istNow < new Date(gameTime.getTime() + 60 * 1000)) {
          const minsLeft = Math.ceil((gameTime.getTime() + 60000 - istNow.getTime()) / 60000);
          // setFormErrors({
          //   selected_gameDB_id: `Wait ${minsLeft} min(s) after ${selected_open_time} to declare result`
          // });
          alert(`Wait ${minsLeft} min(s) after ${selected_open_time} to declare result`)
          return;
        }
      }

      setCustomLoader_state(prev => ({ ...prev, declare_btn: true }));

      try {
        const response = await axiosHandle.post(
          "admin/decleare-galidisswar-data",
          {
            gameDB_id: selected_gameDB_id,
            result_dec_date: selected_date,
            accessing: "11-4",
          },
          "Galidisswar Declare result"
        );

        if (response?.success) {
          Swal.fire("Success", "Result declared successfully!", "success");
          setCompleteData_state((prev: any) => ({ ...prev, is_close_declare: true, isBtn_show: false }));
          fetchData_obj.firstTime_fetch_data();
        } else {
          Swal.fire("Error", response?.msg || "Failed to declare", "error");
        }
      } catch (err: any) {
        Swal.fire("Error", err?.response?.data?.msg || "Server error", "error");
      } finally {
        setCustomLoader_state(prev => ({ ...prev, declare_btn: false }));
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
    showWinnerListSwal: (
      totalBidAmount: number,
      totalWinAmount: number,
      data: any[]
    ) => {
      const tableRows = data
        .map(
          (item, index) => `
                    <tr class="text-sm text-gray-700">
                    <td class="px-2 py-1 text-center">${index + 1}</td>
                    <td class="px-2 py-1 text-center cursor-pointer text-blue-600 underline">
                        <a href="/dashboard/view-user/${item.userDB_id
            }" target="_blank">
                            ${item.user_name}
                        </a>
                    </td>
                    <td class="px-2 py-1 text-center">${item.points}</td>
                    <td class="px-2 py-1 text-center">${item.win_amt}</td>
                    <td class="px-2 py-1 text-center">${item.pana}</td>
                    <td class="px-2 py-1 text-center">${item.bid_tx_id}</td>
                    </tr>
                `
        )
        .join("");

      Swal.fire({
        title: "<strong>Winner List</strong>",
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
        width: "900px",
        showCloseButton: true,
        showConfirmButton: false,
        focusConfirm: false,
        customClass: {
          popup: "p-4 rounded shadow",
        },
      });
    },
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
    fetchData_obj.fetch_game_name_list()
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
            <label className="text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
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
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_date}
              </span>
            )}
          </div>

          {/* Game Name */}
          {/* <div className="flex flex-col w-full sm:w-52 relative">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Game Name
            </label>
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
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">
                {formErrors.selected_gameDB_id}
              </span>
            )}
          </div> */}


          {/* Game Name - NOW SAVES open_time */}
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
                    // selected_game_name: "",
                    selected_open_time: "",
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
                  selected_open_time: selectedGame.open_time,   // ← SAVED HERE
                  is_declare_show: false,
                }));
              }}
            >
              <option value="">Select Name</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name} → {game.open_time}
                </option>
              ))}
            </select>

            {/* Optional: Show selected time */}
            {/* {completeData_state.selected_open_time && (
              <div className="text-xs text-green-600 mt-1">
                Open Time: {completeData_state.selected_open_time}
              </div>
            )} */}

            {formErrors.selected_gameDB_id && (
              <span className="text-red-500 text-xs mt-1 absolute bottom-[-20px]">
                {formErrors.selected_gameDB_id}
              </span>
            )}
          </div>



          {/* Go Button */}
          <div className="flex flex-col w-full sm:w-auto">
            <label className="invisible mb-1">Go</label>
            <button
              onClick={fetchData_obj.get_decleare_data}
              disabled={customLoader_state.go}
              className={`flex items-center justify-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                ${customLoader_state.go
                  ? "bg-blue-400 cursor-not-allowed text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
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
                "Go"
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Declare Result Section */}
      {completeData_state.is_declare_show && (
        <section className="bg-white rounded-xl p-4 md:p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold text-gray-800">
            Declare Result
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Pana Field */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Pana
              </label>
              <Select
                options={Jodi_digit_number()?.map((v: string) => ({
                  value: v,
                  label: v,
                }))}
                placeholder="Select Pana..."
                value={
                  Jodi_digit_number()?.find(
                    (v) => v === completeData_state.selected_pana
                  )
                    ? {
                      label: completeData_state.selected_pana,
                      value: completeData_state.selected_pana,
                    }
                    : null
                }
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
              {formErrors.selected_close_pana && (
                <span className="text-red-500 text-xs mt-1">
                  {formErrors.selected_pana}
                </span>
              )}
            </div>

            {/* Digit Preview */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Digit
              </label>
              <input
                type="text"
                value={completeData_state.auto_digit}
                disabled
                className="border rounded px-3 py-2 text-sm bg-gray-100"
              />
            </div>
          </div>

          {/* Save Button */}
          {!completeData_state.is_close_declare && (
            <div className="flex justify-end items-center gap-4 flex-wrap md:flex-nowrap mt-4">
              {/* Save Button */}
              <button
                onClick={fetchData_obj.save_result}
                disabled={customLoader_state.save}
                className={`flex items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
                            ${customLoader_state.save
                    ? "bg-blue-400 cursor-not-allowed text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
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
                  "Save"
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
                      "Show Winner"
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
                      "Declare"
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {formErrors.close_result_not_declare && (
            <div className="bg-red-100 border border-red-400 text-red-700 text-xs px-3 py-2 rounded-md mt-1">
              {formErrors.close_result_not_declare}
            </div>
          )}
        </section>
      )}

      {/* Game Result History Section */}
      <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
        <h3 className="font-semibold text-gray-800 text-lg">
          Game Result History{" "}
        </h3>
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
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 w-8">
                  #
                </th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">
                  Game Name
                </th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">
                  Result Date
                </th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[120px]">
                  Close Declare Date
                </th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[80px]">
                  Number
                </th>
                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[80px]">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {completeData_state?.data?.length > 0 ? (
                completeData_state.data.map((item: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      {item?.game_name || "-"}
                    </td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      {item?.result_date || "-"}
                    </td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      {item?.close_date || "-"}
                    </td>
                    <td className="px-3 py-2 border-gray-200 border text-gray-800">
                      {item?.close_result || "-"}
                    </td>
                    <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">
                      <div className="flex gap-2">
                        <button
                          className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded transition cursor-pointer"
                          onClick={() =>
                            fetchData_obj.show_galidissawar_winners_list_data(
                              item
                            )
                          }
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
                          // onClick={() => fetchData_obj.bid_revert(item?._id)}
                          onClick={() =>
                            fetchData_obj.galidissawar_bid_revert(item)
                          }
                        >
                          Bid Revert
                        </button>
                      </div>
                    </td>
                    {/* <td className="border border-gray-200 px-2.5 py-3 text-sm space-x-3 flex items-center">
                    <button
                      className="p-1 rounded cursor-pointer hover:bg-gray-200 transition"
                      onClick={() => fetchData_obj.edit_result(item?.gameDB_id, item?.result_date_long, item?.close_result, item?.close_result)}
                      title="Edit"
                    >
                      <PencilLine size={16} className="text-gray-600" />
                    </button>

                    <button
                      className="p-1 rounded cursor-pointer hover:bg-gray-200 transition"
                      onClick={() => fetchData_obj.delete_result(item?.gameDB_id, item?.result_date_long)}
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </td> */}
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

export default Galidisswar_decleare_result;
