import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../utils/axiosHandle";
import { useGlobalContext } from '../context/globle_context';

// import CustomLoader from "../components/CustomLoader";

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    // states
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>(() => {
        // default today date
        const today = new Date();
        return today.toISOString().split("T")[0];
    });

    const [dataFrom_database_state, setDataFrom_database_state] = useState<{ top_data?: Record<string, any> }>({});
    const { setSelectedstatus } = useGlobalContext();


    console.log(`(((((((()))))) ~ dashboard.tsx:20 ~ Dashboard ~ dataFrom_database_state:`, dataFrom_database_state);

    const fetchDashboardData = async (date: string) => {
        try {
            setLoading(true);
            const response = await axiosHandle.get(
                `admin/get-dashboard-top-data?date=${date}`,
                "dashboard",
                "0"
            );

            // agar response nahi mila to sabhi default 0 set karo
            // const defaultData = {
            //     your_wallet: 0,
            //     total_users: 0,
            //     today_bet_amount: 0,
            //     today_profit: 0,
            //     today_withdraw_complete: 0,
            //     today_deposit: 0,
            //     today_winning_amount: 0,
            //     total_bet_amount: 0,
            //     total_winning_amount: 0,
            //     total_profit: 0,
            //     total_wallet_balance: 0,
            //     logged_in_users: 0,
            //     zero_balance_users: 0,
            //     today_zero_balance_users: 0,
            //     banned_users: 0,
            //     today_register_with_balance: 0,
            //     today_register_with_zero_balance: 0,
            //     today_admin_deposit: 0,
            //     today_admin_withdraw: 0,
            //     today_registered_users: 0,
            //     yesterday_registered_users: 0,
            //     blocked_device_id: 0,
            // };


            if (response && response.success) {
                // console.log("desponse-",response)
                setDataFrom_database_state({
                    top_data: { ...response },
                    // top_data: { ...defaultData, ...(response || {}) },
                });
            }


        } catch (err) {
            console.log("Error fetching dashboard data:", err);
            // agar error aaya to bhi sabhi 0 set karo
            setDataFrom_database_state({
                top_data: {},
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData(selectedDate);
    }, [selectedDate]);

    useEffect(() => {
        console.log("Dashboard data-", dataFrom_database_state.top_data)
        const key = "total_users";
        console.log("key vale", dataFrom_database_state.top_data?.[key])
    }, [dataFrom_database_state])


    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
                <h1 className="font-bold text-gray-800 text-xl">DASHBOARD</h1>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
                {/* Date & Filter */}
                <div className="flex items-center space-x-3 mb-6">
                    {/* Date Input */}
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border rounded-md px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 w-96"
                    />

                    {/* Filter Button */}
                    <button
                        onClick={() => fetchDashboardData(selectedDate)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition flex-none cursor-pointer"
                    >
                        FILTER DATA
                    </button>
                </div>

                {/* Loader */}
                {loading ? (

                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>

                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                        {[
                            { key: "admin_wallet_amount", url: "/sub-admin-management", label: "Your Wallet" },
                            { key: "today_profit", url: "/system-reports/market-win-and-bid-report", label: "Today Profit" },
                            { key: "today_total_bid_amount", url: "/report-management/bid-history", label: "Today Bid Amount" },
                            { key: "today_winning_amount", url: "/system-reports/market-win-and-bid-report", label: "Today Winning Amount" },
                            { key: "today_total_deposit", url: "/system-reports/deposit-transactions", label: "Today Deposit" },
                            { key: "today_total_withdraw", url: "/withdraw-management", label: "Today Withdraw Complete" },
                            { key: "today_admin_deposit", url: "/system-reports/deposit-transactions", label: "Today Admin Deposit" },
                            { key: "today_admin_withdraw", url: "/system-reports/withdraw-transactions", label: "Today Admin Withdraw" },
                            { key: "today_zero_balance_users", url: "", label: "Today Zero Balance Users" },
                            { key: "today_registered_users", url: "/user-management?filter=today_registered", label: "Today Registered Users" },
                            { key: "today_register_with_balance", url: "/user-management?filter=today_reg_with_balance", label: "Today Register with Balance" },
                            { key: "today_register_with_zero_balance", url: "/user-management?filter=today_reg_with_zero_balance", label: "Today Register with Zero Balance" },

                            { key: "total_bid_amount", url: "", label: "Total Bid Amount" },
                            { key: "total_winning_amount", url: "", label: "Total Winning Amount" },
                            { key: "total_profit", url: "", label: "Total Profit" },
                            { key: "total_wallet_balance", url: "/user-management", label: "Users Total Wallet Balance" },
                            { key: "total_users", url: "/user-management", label: "Total Active Users" },
                            { key: "logged_in_users", url: "", label: "Logged in Users" },
                            { key: "zero_balance_users", url: "", label: "Zero Balance Users" },
                            { key: "banned_users", url: "/user-management", label: "Banned Users" },
                            { key: "yesterday_registered_users", url: "", label: "Yesterday Registered Users" },
                            { key: "blocked_device_id", url: "", label: "Blocked Device Id" },
                        ].map(({ key, url, label }) => (
                            <div
                                key={key}
                                className="bg-white border-2 border-gray-700 rounded-lg shadow-md flex flex-col justify-between"
                            >
                                <div className="p-4 text-center">
                                    <p className="text-2xl font-bold text-gray-900">
                                        {/* {Math.floor( Math.floor(Math.random() * 1000))} */}

                                        {/* {Math.round(dataFrom_database_state?.top_data?.[key])} */}
                                        {Math.round(dataFrom_database_state?.top_data?.[key] ? dataFrom_database_state?.top_data?.[key] : 0)}
                                    </p>
                                    <p className="text-sm text-gray-600">{label}</p>
                                </div>
                                <div
                                    onClick={() => {
                                        if (url && url == '/user-management') {
                                            if (label == 'Banned Users') setSelectedstatus('Banned')
                                            else if (label == 'Total Active Users') setSelectedstatus('Active')
                                            else setSelectedstatus('All')
                                        }
                                        url && navigate(url)
                                    }}
                                    className={`${url ? "cursor-pointer hover:bg-gray-900" : "cursor-not-allowed opacity-70"
                                        } bg-gray-800 text-white text-center p-2  transition`}
                                >
                                    More info ➔
                                </div>
                            </div>
                        ))}
                    </div>

                )}
            </div>
        </div>
    );
};

export default Dashboard;
