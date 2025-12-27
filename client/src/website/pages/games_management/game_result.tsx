
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Select from "react-select";
// import moment from 'moment-timezone';

const Game_result: React.FC = () => {
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    const [customLoader_state, setCustomLoader_state] = useState({
        go: false,
        save: false,
        winner_btn: false,
        declare_btn: false
    });


    const [showWinnerTypeOpen, setShowWinnerTypeOpen] = useState<boolean>(true);

    // const [showWinnerDataList, setShowWinnerDataList] = useState<any>({});



    const [completeData_state, setCompleteData_state] = useState<any>({

        selected_open_time: '',
        selected_close_time: '',
        games_name: [],
        selected_date: '',
        select_result_date: '',
        selected_gameDB_id: '',
        selected_session: '',
        selected_pana: '',
        auto_digit: '',
        is_open_declare: false,
        is_close_declare: false,
        data: [],
        recordsFiltered: 0,
        limit: 10,
        isBtn_show: false,
        open_number: '',
        close_number: '',
        is_declare_show: false,
    });

    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

    const todayDate = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"



    // Parse time function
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



    // Fetch game names from the API
    const fetchGameNames = async () => {
        try {
            const response = await axiosHandle.post(
                'admin/game-name-list-grid-data',
                {
                    start: 0,
                    length: 100, // Fetch all games
                    searchValue: '',
                    fieldIndex: 1,
                    order: 1,
                    accessing: '4-1'
                },
                'game names'
            );

            if (response?.success) {


                // Frontend sorting
                const sortedData = [...response.data].sort((a, b) => {
                    // Default: Open Time asc, then name asc
                    const timeA = parseTime(a.open_time);
                    const timeB = parseTime(b.open_time);
                    if (timeA === timeB) {
                        return a.game_name.localeCompare(b.game_name);
                    }
                    return timeA - timeB;
                });








                setCompleteData_state((prev: any) => ({
                    ...prev,
                    games_name: sortedData || [] // Store the game list
                }));

                console.log("Game names fetched successfully:", response?.data?.length);
            } else {
                console.warn("Failed to fetch game names:", response?.msg);
            }
        } catch (err) {
            console.error("Failed to fetch game names", err);
        }
    };

    // Handle game selection
    // const handleGameSelect = (selectedOption: any) => {
    //     if (selectedOption) {
    //         setCompleteData_state((prev: any) => ({
    //             ...prev,
    //             selected_gameDB_id: selectedOption.value,
    //             selected_game_name: selectedOption.label
    //         }));
    //     } else {
    //         setCompleteData_state((prev: any) => ({
    //             ...prev,
    //             selected_gameDB_id: '',
    //             selected_game_name: ''
    //         }));
    //     }
    // };

    // Convert games to react-select options
    // const gameNameOptions = completeData_state.games_name.map((game: any) => ({
    //     value: game._id,
    //     label: game.game_name
    // }));

    useEffect(() => {
        // Fetch game names when component mounts
        fetchGameNames();

        // Your existing data fetch
        fetchData_obj.firstTime_fetch_data();
    }, []);




    const fetchData_obj = {
        firstTime_fetch_data: async () => {
            try {
                const response = await axiosHandle.post(
                    'admin/result-history-list-load-data',
                    {
                        result_dec_date: completeData_state.select_result_date || todayDate,
                        accessing: '4-4'
                    },
                    'Declare result'
                );

                if (response?.success) {
                    setCompleteData_state((prev: any) => ({
                        ...prev,
                        // games_name: response?.gamesName || [],
                        data: response?.data || []
                    }));
                } else {
                    console.warn("Failed to fetch result history:", response?.msg);
                }
            } catch (err) {
                console.error("Failed to fetch result history", err);
            }
        },

        get_decleare_data: async () => {
            const {
                selected_gameDB_id,
                selected_date,
                selected_session,
            } = completeData_state;

            const errors: { [key: string]: string } = {};
            if (!selected_date) errors.selected_date = "Date is required";
            if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
            if (!selected_session) errors.selected_session = "Session is required";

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
                    'admin/get-decleare-game-data',
                    {
                        gameDB_id: selected_gameDB_id,
                        result_dec_date: selected_date,
                        session: selected_session,
                        accessing: '4-4'
                    },
                    'Declare result'
                );

                if (response?.success) {
                    console.log("API Response:", response);
                    setCompleteData_state((prev: any) => ({
                        ...prev,
                        open_number: response?.open_number || '',
                        close_number: response?.close_number || '',
                        auto_digit: response?.auto_digit || '',
                        selected_pana: response?.selected_pana || '',
                        is_open_declare: response?.is_open_declare || false,
                        is_close_declare: response?.is_close_declare || false,
                        is_declare_show: true,
                        isBtn_show: (response?.open_number || response?.close_number) ? true : false
                    }));
                } else {
                    console.warn("Fetch failed:", response?.msg || "Unknown error");
                    // If no result found, still show the declare section but with empty values
                    setCompleteData_state((prev: any) => ({
                        ...prev,
                        open_number: '',
                        close_number: '',
                        auto_digit: '',
                        selected_pana: '',
                        is_open_declare: false,
                        is_close_declare: false,
                        is_declare_show: true,
                        isBtn_show: false
                    }));
                }
            } catch (err) {
                console.error("Failed to fetch declare data", err);
                // Even on error, show the declare section
                setCompleteData_state((prev: any) => ({
                    ...prev,
                    is_declare_show: true,
                    isBtn_show: false
                }));
            } finally {
                setCustomLoader_state((prev) => ({
                    ...prev,
                    go: false
                }));
            }
        },
        save_result: async () => {
            // Your existing save_result function
            const {
                selected_gameDB_id,
                selected_date,
                selected_session,
                selected_pana,
                auto_digit,
            } = completeData_state;

            const errors: { [key: string]: string } = {};
            if (!selected_date) errors.selected_date = "Date is required";
            if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
            if (!selected_session) errors.selected_session = "Session is required";
            if (!selected_pana) errors.selected_pana = "Pana is required";
            let isOpenDeclare = utils_handler.check_open_declare();
            if (!isOpenDeclare && selected_session === 'Close') errors.open_result_not_declare = "Open result is not declared yet";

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
                    'admin/save-open-data',
                    {
                        gameDB_id: selected_gameDB_id,
                        result_dec_date: selected_date,
                        session: selected_session,
                        pana_number: selected_pana,
                        auto_digit: auto_digit,
                        accessing: '4-4'
                    },
                    'Declare result'
                );

                if (response?.success) {
                    setCompleteData_state((prev: any) => ({
                        ...prev,
                        isBtn_show: true
                    }));
                    fetchData_obj.firstTime_fetch_data()
                } else {
                    console.warn("Save failed:", response?.msg || "Unknown error");
                }
            } catch (err) {
                console.error("Failed to save result", err);
            } finally {
                setCustomLoader_state((prev) => ({
                    ...prev,
                    save: false
                }));
            }
        },
        get_winning_prediction_list_data: async () => {

            console.log("get winning prediction called !");

            const {
                selected_gameDB_id,
                selected_date,
                selected_session
            } = completeData_state;

            const errors: { [key: string]: string } = {};
            if (!selected_date) errors.selected_date = "Date is required";
            if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
            if (!selected_session) errors.selected_session = "Session is required";

            if (Object.keys(errors).length > 0) {
                setFormErrors(errors);
                return;
            } else {
                setFormErrors({});
            }

            setCustomLoader_state((prev) => ({
                ...prev,
                winner_btn: true
            }))
            try {
                let response;

                if (selected_session === 'Open') {
                    response = await axiosHandle.post(
                        'admin/get-open-winner-list',
                        {
                            gameDB_id: selected_gameDB_id,
                            result_dec_date: selected_date,
                            accessing: '4-4'
                        },
                        'Declare result'
                    );
                } else if (selected_session === 'Close') {
                    response = await axiosHandle.post(
                        'admin/get-close-winner-list',
                        {
                            gameDB_id: selected_gameDB_id,
                            result_dec_date: selected_date,
                            accessing: '4-4'
                        },
                        'Declare result'
                    );
                } else {
                    console.warn("Invalid session type");
                    return;
                }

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
                    winner_btn: false
                }))
            }
        },

        declare_result: async () => {
            const {
                selected_gameDB_id,
                selected_date,
                selected_session,
                selected_open_time,
                selected_close_time
            } = completeData_state;

            const errors: { [key: string]: string } = {};
            if (!selected_date) errors.selected_date = "Date is required";
            if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
            if (!selected_session) errors.selected_session = "Session is required";

            if (Object.keys(errors).length > 0) {
                setFormErrors(errors);
                return;
            } else {
                setFormErrors({});
            }


            // === NEW: Get current time in IST (India) ===
            const now = new Date();
            const currentIST = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
            const todayIST = currentIST.toISOString().split('T')[0]; // YYYY-MM-DD

            // Only check time if the selected date is TODAY
            if (selected_date === todayIST) {
                let sessionTimeStr = selected_session === 'Open' ? selected_open_time : selected_close_time;
                let sessionLabel = selected_session === 'Open' ? 'Open' : 'Close';

                if (!sessionTimeStr) {
                    setFormErrors(prev => ({
                        ...prev,
                        selected_session: `${sessionLabel} time not available for this game`
                    }));
                    return;
                }

                // Convert "10:00 AM" or "02:30 PM" → full Date object for today
                const [time, period] = sessionTimeStr.trim().split(' ');
                let [hours, minutes] = time.split(':').map(Number);

                if (period === 'PM' && hours !== 12) hours += 12;
                if (period === 'AM' && hours === 12) hours = 0;

                const sessionDateTime = new Date(todayIST);
                sessionDateTime.setHours(hours, minutes, 0, 0);

                // Add 1 minute buffer (optional) so admin can't declare exactly at close time
                const bufferTime = new Date(sessionDateTime.getTime() + 60 * 1000);

                console.log(`Current Time:`, currentIST);
                console.log(`${sessionLabel} Time:`, sessionDateTime);

                // Block if session time has NOT passed yet
                if (currentIST < bufferTime) {
                    const timeLeft = Math.ceil((bufferTime.getTime() - currentIST.getTime()) / 60000);
                    setFormErrors(prev => ({
                        ...prev,
                        selected_session: `Cannot declare ${sessionLabel} result yet. Wait ${timeLeft} minute(s).`
                    }));
                    setCustomLoader_state(prev => ({ ...prev, declare_btn: false }));
                    return;
                }
            }
            // If selected date is in the past → always allow (already passed)




            setCustomLoader_state((prev) => ({
                ...prev,
                declare_btn: true
            }));

            try {
                let response;

                if (selected_session === 'Close') {

                    console.log("new Date()", new Date())  //new Date() Thu Nov 20 2025 14:53:41 GMT+0530 (India Standard Time)
                    console.log("new Date()", selected_close_time)
                    // if(selected_close_time <= new Date())


                    response = await axiosHandle.post(
                        'admin/decleare-close-data',
                        {
                            gameDB_id: selected_gameDB_id,
                            result_dec_date: selected_date,
                            accessing: '1'
                        },
                        'Declare result'
                    );
                } else if (selected_session === 'Open') {

                    //new Date() Thu Nov 20 2025 14:53:41 GMT+0530 (India Standard Time)
                    console.log("open", selected_open_time)


                    console.log("new Date()", new Date())
                    response = await axiosHandle.post(
                        'admin/decleare-open-data',
                        {
                            gameDB_id: selected_gameDB_id,
                            result_dec_date: selected_date,
                            accessing: '4-4'
                        },
                        'Declare result'
                    );
                } else {
                    console.warn("Invalid session type");
                    return;
                }

                if (response?.success) {
                    setCompleteData_state((prev: any) => ({
                        ...prev,
                        isBtn_show: false,
                        is_open_declare: response?.is_open_declare || false,
                        is_close_declare: response?.is_close_declare || false,
                    }));
                    fetchData_obj.firstTime_fetch_data();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Oops...',
                        text: response.msg || 'Something went wrong!',
                        showConfirmButton: true,  // Show OK button
                        confirmButtonText: 'OK',  // Button label
                    });

                    console.warn("Save failed:", response?.msg || "Unknown error");
                }
            } catch (err: any) {
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: err?.response?.data?.msg || 'Something went wrong!',
                    showConfirmButton: true,  // Show OK button
                    confirmButtonText: 'OK',  // Button label
                });

                console.error("Failed to fetch games", err?.response?.data?.msg || err);
            } finally {
                setCustomLoader_state((prev) => ({
                    ...prev,
                    declare_btn: false
                }));
            }
        },

        show_winners_list_data: async (item: any) => {
            console.log("Fetching winners list for:", item);
            setShowWinnerTypeOpen(true)

            setCustomLoader_state((prev) => ({
                ...prev,
                winner_btn: true
            }));

            // Store the current item in a variable to avoid closure issues
            const currentItem = item;
            const bidDate = completeData_state?.select_result_date;
            const formattedDate = bidDate ? bidDate + "T00:00:00.000Z" : new Date().toISOString().split('T')[0] + "T00:00:00.000Z";

            // Extract just the digits without the suffix (remove anything after -)
            const getCleanDigit = (digit: string) => {
                if (!digit) return null;
                // Remove any suffix after hyphen and trim
                return digit.split('-')[0].trim();
            };

            // Function to fetch winner data
            const fetchWinnerData = async (isOpenSession: boolean) => {
                console.log("🚀 ~ fetchWinnerData ~ isOpenSession:", isOpenSession)
                const openDigitValue = isOpenSession ? getCleanDigit(currentItem?.open_result || currentItem?.open_number) : null;
                const closeDigitValue = !isOpenSession ? getCleanDigit(currentItem?.close_result || currentItem?.close_number) : null;
                const openDigitValueForJodi = !isOpenSession ? getCleanDigit(currentItem?.open_result || currentItem?.open_number) : null;

                const payload = {
                    gameDb_id: currentItem?.gameDB_id || completeData_state.selected_gameDB_id,
                    bid_date: formattedDate,
                    openDigit: openDigitValue,
                    closeDigit: closeDigitValue,
                    openDigitValueForJodi,
                    accessing: '4-4'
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
                        <tr style="background:#f3f4f6; text-align:center ;">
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
                                <td style="border:1px solid #ddd; padding:8px; text-align:center;">
                                    ${w.points || 0}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px; text-align:center;">
                                    ${w.winning_points || 0}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.pana || 'N/A'}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.pana == "Half Sangam" || w.pana == "Full Sangam" ? `${w?.digits}-${w?.closedigits}` : w?.digits}
                                </td>
                                <td style="border:1px solid #ddd; padding:8px;">
                                    ${w.session || ""}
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
        },

        delete_result: async (item: any) => {

            setShowWinnerTypeOpen(true)

            // const result = await Swal.fire({
            //     title: "Are you sure?",
            //     text: "You want to delete this result? This will delete both open and close results!",
            //     icon: "warning",
            //     showCancelButton: true,
            //     confirmButtonColor: "#d33",
            //     cancelButtonColor: "#3085d6",
            //     confirmButtonText: "Yes, delete it!",
            // });

            const result = await Swal.fire({
                title: "Delete Result",
                text: "Which result do you want to delete?",
                icon: "warning",
                showCancelButton: true,
                // showDenyButton: true,
                confirmButtonText: "OPen & Close Results",
                // denyButtonText: "Open Result Only",
                cancelButtonText: "Close Result Only",
                confirmButtonColor: "#d33",
                // denyButtonColor: "#ff6b35",
                cancelButtonColor: "#3085d6",
                showCloseButton: true,
                reverseButtons: false
            });


            if (result.isConfirmed || result.isDenied || result.dismiss === Swal.DismissReason.cancel) {
                let deleteType = '';
                let endpoint = '';
                let successMessage = '';

                if (result.isConfirmed) {
                    deleteType = 'both';
                    endpoint = 'admin/delete-open-close-result-data';
                    successMessage = "Both open and close results have been deleted.";
                    // } else if (result.isDenied) {
                    //     deleteType = 'open';
                    //     endpoint = 'admin/delete-open-result-data'; // You'll need to create this endpoint
                    //     successMessage = "Open result has been deleted.";
                } else if (result.dismiss === Swal.DismissReason.cancel) {
                    // alert("Close result deletion selected");
                    // alert();
                    if (!item?.close_date) {
                        // Swal.fire("Error!", "Close result is not declared yet.", "error");
                        return;
                    } else {

                        deleteType = 'close';
                        endpoint = 'admin/delete-close-result-data'; // You'll need to create this endpoint
                        successMessage = "Close result has been deleted.";
                    }

                }

                console.log(`Deleting ${deleteType} result for item:`, item);

                try {
                    const resultDate = item?.result_date_long || item?.result_date;

                    if (!resultDate) {
                        Swal.fire("Error!", "No valid date found for deletion.", "error");
                        return;
                    }

                    const payload = {
                        resultId: item?._id,
                        gameDB_id: item?.gameDB_id,
                        result_dec_date: resultDate,
                        deleteType: deleteType, // Send the delete type to backend
                        accessing: '4-4',
                    };

                    console.log("Delete payload:", payload);

                    const response = await axiosHandle.post(
                        endpoint,
                        payload,
                        `Delete ${deleteType} result`
                    );

                    if (response?.success) {
                        // Only remove from UI if both results are deleted
                        if (deleteType === 'both') {
                            setCompleteData_state((prev: any) => ({
                                ...prev,
                                data: prev.data.filter((dataItem: any) => dataItem._id !== item._id),
                            }));
                        } else {
                            // For single result deletion, you might want to update the item instead of removing it
                            // This depends on your UI requirements
                            setCompleteData_state((prev: any) => ({
                                ...prev,
                                data: prev.data.map((dataItem: any) =>
                                    dataItem._id === item._id
                                        ? { ...dataItem, [deleteType === 'open' ? 'open_result' : 'close_result']: null }
                                        : dataItem
                                ),
                            }));
                        }

                        Swal.fire("Deleted!", successMessage, "success");
                    } else {
                        Swal.fire("Error!", response?.message || "Failed to delete result", "error");
                    }

                    fetchData_obj.firstTime_fetch_data();

                } catch (error) {
                    console.error("Error deleting result:", error);
                    const axiosError = (error as any).response?.data?.message || (error as any).message || 'An error occurred';
                    Swal.fire("Error!", axiosError, "error");
                }
            }
        },

        bid_revert: async (item: any) => {
            const formatDate = (dateString: string) => {
                const date = new Date(dateString);
                return date.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });
            };

            const result = await Swal.fire({
                title: "Revert Bid",
                text: `Which bids do you want to revert for ${item.result_date ? formatDate(item.result_date) : 'this date'}?`,
                icon: "warning",
                // showDenyButton: true,
                showCancelButton: true,
                confirmButtonText: "Open & Close Sessions",
                cancelButtonText: "Close Session Only",
                // denyButtonText: "Open Session Only",
                confirmButtonColor: "#d33",
                // denyButtonColor: "#ff6b35",
                cancelButtonColor: "#3085d6",
                showCloseButton: true,
                reverseButtons: false
            });

            if (result.isConfirmed || result.isDenied || result.dismiss === Swal.DismissReason.cancel) {
                let revertType = '';
                let endpoint = 'admin/revert-bid-completely';
                let successMessage = '';
                console.log("🚀 ~ Game_result ~ successMessage:", successMessage)

                if (result.isConfirmed) {
                    revertType = 'both';
                    successMessage = "All bids from both sessions have been reverted.";
                    // } else if (result.isDenied) {
                    //     revertType = 'open';
                    //     endpoint = 'admin/revert-open-bids'; // You'll need to create this endpoint
                    //     successMessage = "Open session bids have been reverted.";
                } else if (result.dismiss === Swal.DismissReason.cancel) {
                    revertType = 'close';
                    endpoint = 'admin/revert-close-bids'; // You'll need to create this endpoint
                    successMessage = "Close session bids have been reverted.";
                }

                console.log(`Reverting ${revertType} bids for result:`, item);

                // Show loading
                Swal.fire({
                    title: 'Processing...',
                    text: `Reverting ${revertType} session bids`,
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                try {
                    const payload = {
                        gameDB_id: item?.gameDB_id,
                        result_dec_date: item?.result_date_long || item?.result_date,
                        resultId: item?._id,
                        revertType: revertType, // Send the revert type to backend,
                        accessing: '4-4'
                    };

                    console.log("Bid revert payload:", payload);

                    const response = await axiosHandle.post(
                        endpoint,
                        payload,
                        `Revert ${revertType} bids`
                    );

                    if (response?.success) {
                        // Only remove from UI if both sessions are reverted
                        if (revertType === 'both') {
                            setCompleteData_state((prev: any) => ({
                                ...prev,
                                data: prev.data.filter((dataItem: any) => dataItem._id !== item._id),
                            }));
                        } else {
                            // For single session revert, update the specific result
                            setCompleteData_state((prev: any) => ({
                                ...prev,
                                data: prev.data.map((dataItem: any) =>
                                    dataItem._id === item._id
                                        ? {
                                            ...dataItem,
                                            [revertType === 'open' ? 'open_result' : 'close_result']: null,
                                            [revertType === 'open' ? 'open_pana' : 'close_pana']: null
                                        }
                                        : dataItem
                                ),
                            }));
                        }

                        Swal.fire({
                            icon: 'success',
                            title: 'Bids Reverted!',
                            html: `
                        <div style="text-align: left;">
                            <p><strong>Successfully reverted ${revertType} session:</strong></p>
                            <p>• ${response.data.revertedBidsCount || 0} bids reverted</p>
                            <p>• Total refunded: ${response.data.totalRefundedAmount || 0} points</p>
                            ${revertType === 'both' ? '<p>• Game result deleted</p>' : `<p>• ${revertType === 'open' ? 'Open' : 'Close'} result cleared</p>`}
                        </div>
                    `,
                            timer: 5000,
                            showConfirmButton: true
                        });
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error!',
                            text: response?.msg || `Failed to revert ${revertType} bids`,
                        });
                    }

                } catch (error) {
                    console.error("Error reverting bids:", error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error!',
                        text: `Failed to revert ${revertType} bids. Please try again.`,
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

        check_open_declare: () => {
            const { selected_gameDB_id, selected_date, is_open_declare, data } = completeData_state;

            // First, check if we have the direct API response status
            if (is_open_declare !== undefined && is_open_declare !== null) {
                console.log("Using API status for open declare:", is_open_declare);
                return is_open_declare;
            }

            // Fallback: Check in the history data
            if (!selected_gameDB_id || !selected_date) return false;

            const selectedDateFormatted = new Date(selected_date).toISOString().split('T')[0];

            const foundResult = data.find((result: any) => {
                if (!result.result_date_long) return false;

                const resultDateFormatted = result.result_date_long.split('T')[0];
                const hasOpenResult = result.open_result &&
                    result.open_result !== '-' &&
                    result.open_result.trim() !== '' &&
                    !result.open_result.includes('N/A');

                return result.gameDB_id === selected_gameDB_id &&
                    resultDateFormatted === selectedDateFormatted &&
                    hasOpenResult;
            });

            console.log("Fallback check found result:", foundResult);
            return !!foundResult;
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
                    <td class="px-2 py-1 text-center">${item.Number}</td>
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
                                <th class="px-2 text-center py-1">Bid Digit</th>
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
        },
        getNumberStrings: () => {
            const numbers = [];
            for (let i = 0; i <= 999; i++) {
                numbers.push(i.toString().padStart(3, '0'));
            }
            return numbers;
        }
    }

    // Fixed useEffect hooks - only call API once on component mount
    useEffect(() => {
        // Initialize state first
        setCompleteData_state((prev: any) => ({
            ...prev,
            selected_date: todayDate,
            select_result_date: todayDate,
        }));

        // Then fetch data only once
        fetchData_obj?.firstTime_fetch_data();
    }, []); // Empty dependency array ensures this runs only once on mount

    // Separate useEffect for when select_result_date changes
    useEffect(() => {
        // Only fetch if select_result_date is different from todayDate to avoid duplicate calls
        if (completeData_state.select_result_date) {
            fetchData_obj?.firstTime_fetch_data();
        }
    }, [completeData_state?.select_result_date]);

    return (
        <main className="mx-auto space-y-6">
            <h2 className="text-lg font-bold text-gray-800">DECLARE RESULT</h2>

            {/* Select Game Section */}
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-6">
                <h2 className="text-lg font-semibold text-gray-800">Select Game</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {/* Date */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            type="date"
                            value={completeData_state.selected_date || todayDate}
                            className="border rounded px-3 py-2 text-sm"
                            onChange={(e) =>
                                setCompleteData_state((prev: any) => ({ ...prev, selected_date: e.target.value, is_declare_show: false }))
                            }
                        />
                        {formErrors.selected_date && (
                            <span className="text-red-500 text-xs mt-1">{formErrors.selected_date}</span>
                        )}
                    </div>

                    {/* Game Name */}
                    {/* <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
                        <select
                            className="border rounded px-3 py-2 text-sm"
                            onChange={(e) =>
                                setCompleteData_state((prev: any) => ({
                                    ...prev,
                                    is_declare_show: false,
                                    selected_gameDB_id: e.target.value,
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
                            <span className="text-red-500 text-xs mt-1">{formErrors.selected_gameDB_id}</span>
                        )}
                    </div> */}

                    {/* Game Name Dropdown */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">Game Name</label>
                        <select
                            className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={completeData_state.selected_gameDB_id || ""}
                            onChange={(e) => {
                                const selectedGameId = e.target.value;

                                // If nothing selected → reset
                                if (!selectedGameId) {
                                    setCompleteData_state((prev: any) => ({
                                        ...prev,
                                        selected_gameDB_id: "",
                                        selected_game_name: "",
                                        selected_open_time: "",
                                        selected_close_time: "",
                                        is_declare_show: false
                                    }));
                                    return;
                                }

                                // Find the full game object
                                const selectedGame = completeData_state.games_name.find(
                                    (game: any) => game._id === selectedGameId
                                );

                                // Save ALL useful data when user selects
                                setCompleteData_state((prev: any) => ({
                                    ...prev,
                                    selected_gameDB_id: selectedGame._id,
                                    selected_game_name: selectedGame.game_name,
                                    selected_open_time: selectedGame.open_time,
                                    selected_close_time: selectedGame.close_time,
                                    is_declare_show: false
                                }));

                            }}
                        >
                            <option value="">Select Game</option>
                            {completeData_state.games_name.map((game: any) => (
                                <option key={game._id} value={game._id}>
                                    {game.game_name}
                                </option>
                            ))}
                        </select>

                        {/* Optional: Show selected times below dropdown */}
                        {/* {completeData_state.selected_open_time && (
                            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                                <p className="font-semibold text-blue-800">
                                    Selected: {completeData_state.selected_game_name}
                                </p>
                                <p className="text-blue-700">
                                    ⏰ Open: <strong>{completeData_state.selected_open_time}</strong> |
                                    Close: <strong>{completeData_state.selected_close_time}</strong>
                                </p>
                            </div>
                        )} */}

                        {/* Error message */}
                        {formErrors.selected_gameDB_id && (
                            <span className="text-red-500 text-xs mt-1">
                                {formErrors.selected_gameDB_id}
                            </span>
                        )}
                    </div>





                    {/* Session */}
                    <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">Session</label>
                        <select
                            className="border rounded px-3 py-2 text-sm"
                            onChange={(e) =>
                                setCompleteData_state((prev: any) => ({ ...prev, selected_session: e.target.value, is_declare_show: false, }))
                            }
                        >
                            <option value="">Select Market</option>
                            <option value="Open">Open Market</option>
                            <option value="Close">Close Market</option>
                        </select>
                        <span className={`text-red-500 text-xs mt-1 ${!formErrors.selected_session ? 'opacity-0' : ''}`}>{formErrors.selected_session ? formErrors.selected_session : 'error message'}</span>
                    </div>

                    {/* Go Button */}
                    <button
                        onClick={fetchData_obj.get_decleare_data}
                        disabled={customLoader_state.go}
                        className={`flex self-center justify-center items-center gap-2 border-2 border-blue-600 text-sm font-semibold rounded px-5 py-2 transition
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
            </section>

            {/* Declare Result Section */}
            {
                completeData_state.is_declare_show && <section className="bg-white rounded-xl p-4 shadow-sm space-y-6">
                    <h2 className="text-lg font-semibold text-gray-800">Declare Result</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {/* Pana Field */}
                        <div className="flex flex-col">
                            <label className="text-sm font-medium text-gray-700 mb-1">Pana</label>
                            <Select
                                options={utils_handler.getNumberStrings()?.map((v: string) => ({ value: v, label: v }))}
                                placeholder="Select Pana..."
                                value={utils_handler.getNumberStrings()?.find((v) => v === completeData_state.selected_pana) ? { label: completeData_state.selected_pana, value: completeData_state.selected_pana } : null}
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
                    {((!completeData_state.is_open_declare && completeData_state.selected_session === 'Open' && completeData_state?.selected_pana !== '') || !completeData_state.is_close_declare && completeData_state.selected_session === 'Close') && <div className="flex justify-end items-center gap-4 flex-wrap md:flex-nowrap mt-4">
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
                </section>
            }

            {/* Game Result History Section */}
            <section className="bg-white rounded-xl p-4 shadow-sm space-y-4 max-w-full overflow-x-auto">
                <h3 className="font-semibold text-gray-800 text-lg">Game Result History </h3>
                <div>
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
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 w-8">S.no</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[110px]">Game Name</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Result Date</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[150px]">Open Declare Date</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[150px]">Close Declare Date</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Open Pana</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Close Pana</th>
                                <th className="px-3 py-2 border-gray-200 border font-semibold text-gray-800 min-w-[90px]">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {completeData_state?.data?.length > 0 ? (
                                completeData_state.data.map((item: any, index: number) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-3 py-2 border-gray-200 border text-gray-800">{index + 1}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.game_name || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.result_date.toString() || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.open_date || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.close_date || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.open_result || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">{item?.close_result || '-'}</td>
                                        <td className="select-text px-3 py-2 border-gray-200 border text-gray-800">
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
                                                    // onClick={() => fetchData_obj.bid_revert(item?._id)}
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
                                    <td colSpan={8} className="px-3 py-4 text-center text-gray-500">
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

export default Game_result;
