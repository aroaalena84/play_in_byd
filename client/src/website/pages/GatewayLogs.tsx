import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AxiosHandle from '../utils/axiosHandle';
import Fail_top_right_message from '../utils/fail_top_right_message';

/* ================= TYPES ================= */

interface UserInfo {
    user_name: string;
    email: string;
    mobile: string;
}

interface LogEntry {
    _id: string;
    logType: string;
    gateway: string;
    orderId: string | null;
    transactionId: string | null;
    userId?: UserInfo | null;
    amount: number;
    status: string;
    fundStatus?: number;

    responseData?: any;
    rawResponse?: any;
    webhookPayload?: any;

    createdAt: string;
    updatedAt: string;
}

interface Filters {
    logType: string;
    gateway: string;
    status: string;
    orderId: string;
    startDate: string;
    endDate: string;
    page: number;
    limit: number;
}

interface Pagination {
    page: number;
    total: number;
    pages: number;
}

/* ================= COMPONENT ================= */

const GatewayLogs: React.FC = () => {
    const navigate = useNavigate();
    const axiosHandle = useMemo(() => new AxiosHandle(navigate), [navigate]);

    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState('');

    const [filters, _setFilters] = useState<Filters>({
        logType: '',
        gateway: '',
        status: '',
        orderId: '',
        startDate: '',
        endDate: '',
        page: 1,
        limit: 20,
    });

    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        total: 0,
        pages: 1,
    });

    const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
    const [showDetails, setShowDetails] = useState(false);

    /* ================= HELPERS ================= */

    const formatDate = (date: string) =>
        new Date(date).toLocaleString('en-IN');

    const formatCurrency = (amt: number) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amt || 0);

    const renderJSON = (data: any) => {
        if (!data || Object.keys(data).length === 0) {
            return 'No data available';
        }
        return JSON.stringify(data, null, 2);
    };

    /* ================= API ================= */

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const query = new URLSearchParams(
                Object.entries(filters)
                    .filter(([_, v]) => v !== '' && v !== null)
                    .map(([k, v]) => [k, String(v)])
            ).toString();

            const res = await axiosHandle.get(
                `admin/pg-logs?${query}`,
                'GatewayLogs',
                'admin'
            );

            if (!res?.success) {
                Fail_top_right_message(res?.msg || 'Failed');
                return;
            }

            setLogs(res.data || []);
            setPagination(res.pagination || pagination);
        } catch (err: any) {
            Fail_top_right_message(err?.message || 'Error fetching logs');
            setError(err?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [filters.page, filters.limit, filters.logType]);

    /* ================= RENDER ================= */

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Payment Gateway Logs</h1>

            {/* TABLE */}
            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">Date</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Gateway</th>
                            <th className="p-3">Order ID</th>
                            <th className="p-3">User</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="p-6 text-center">
                                    Loading...
                                </td>
                            </tr>
                        ) : logs.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="p-6 text-center">
                                    No logs found
                                </td>
                            </tr>
                        ) : (
                            logs.map(log => (
                                <tr key={log._id} className="border-t">
                                    <td className="p-3">
                                        {formatDate(log.createdAt)}
                                    </td>
                                    <td className="p-3">{log.logType}</td>
                                    <td className="p-3">{log.gateway}</td>
                                    <td className="p-3 font-mono">
                                        {log.orderId || 'N/A'}
                                    </td>
                                    <td className="p-3">
                                        {log.userId?.user_name || 'N/A'}
                                    </td>
                                    <td className="p-3 text-green-600">
                                        {formatCurrency(log.amount)}
                                    </td>
                                    <td className="p-3">{log.status}</td>
                                    <td className="p-3">
                                        <button
                                            onClick={() => {
                                                setSelectedLog(log);
                                                setShowDetails(true);
                                            }}
                                            className="text-blue-600 hover:underline"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* ================= MODAL ================= */}
            {showDetails && selectedLog && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white w-full max-w-4xl rounded-lg shadow-lg overflow-hidden">
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-lg font-semibold">
                                Log Details
                            </h2>
                            <button
                                onClick={() => setShowDetails(false)}
                                className="text-gray-500 hover:text-gray-800"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
                            {/* BASIC INFO */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div><b>Order ID:</b> {selectedLog.orderId}</div>
                                <div><b>Txn ID:</b> {selectedLog.transactionId}</div>
                                <div><b>Status:</b> {selectedLog.status}</div>
                                <div><b>Amount:</b> {formatCurrency(selectedLog.amount)}</div>
                            </div>

                            {/* RESPONSE DATA (ALWAYS SHOW) */}
                            <div>
                                <h3 className="font-semibold mb-1">Response Data</h3>
                                <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
                                    {renderJSON(selectedLog.responseData)}
                                </pre>
                            </div>

                            {/* RAW RESPONSE */}
                            <div>
                                <h3 className="font-semibold mb-1">Raw Response</h3>
                                <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
                                    {renderJSON(selectedLog.rawResponse)}
                                </pre>
                            </div>

                            {/* WEBHOOK */}
                            <div>
                                <h3 className="font-semibold mb-1">Webhook Payload</h3>
                                <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
                                    {renderJSON(selectedLog.webhookPayload)}
                                </pre>
                            </div>
                        </div>

                        <div className="p-4 border-t text-right">
                            <button
                                onClick={() => setShowDetails(false)}
                                className="px-4 py-2 bg-blue-600 text-white rounded"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GatewayLogs;













// import React, { useState, useEffect, useMemo } from 'react';
// import { useNavigate } from 'react-router-dom';
// import AxiosHandle from '../utils/axiosHandle'; // Adjust path as needed
// import Fail_top_right_message from '../utils/fail_top_right_message'; // Adjust path

// interface LogEntry {
//     _id: string;
//     logType: string;
//     gateway: string;
//     orderId: string | null;
//     transactionId: string | null;
//     userId?: {
//         user_name: string;
//         email: string;
//         mobile: string;
//     } | null;
//     amount: number;
//     status: string;
//     fundStatus?: number;

//     responseData?: {
//         error?: string;
//         stack?: string;
//         request?: any;
//         endpoint?: string;
//         status?: string;
//         amount?: number;
//     };

//     createdAt: string;
//     updatedAt: string;
// }

// // interface LogEntry {
// //     _id: string;
// //     logType: string;
// //     gateway: string;
// //     orderId: string | null;
// //     transactionId: string | null;
// //     userId?: {
// //         user_name: string;
// //         email: string;
// //         mobile: string;
// //     } | null;
// //     amount: number;
// //     status: string;
// //     fundStatus?: number;

// //     responseData?: {
// //         error?: string;
// //         stack?: string;
// //         request?: any;
// //         endpoint?: string;
// //         timestamp?: string;
// //         status?: string;
// //         amount?: number;
// //     };

// //     createdAt: string;
// //     updatedAt: string;
// // }




// interface Filters {
//     logType: string;
//     gateway: string;
//     status: string;
//     orderId: string;
//     startDate: string;
//     endDate: string;
//     page: number;
//     limit: number;
// }

// interface Pagination {
//     page: number;
//     total: number;
//     pages: number;
// }

// interface GatewayLogsProps {
//     defaultLogType?: string;
// }

// const GatewayLogs: React.FC<GatewayLogsProps> = ({ defaultLogType = '' }) => {
//     const navigate = useNavigate();
//     const [logs, setLogs] = useState<LogEntry[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string>('');
//     const [activeTab, setActiveTab] = useState<string>(
//         defaultLogType ? defaultLogType.toUpperCase() : 'ALL'
//     );
//     const [showFilters, setShowFilters] = useState<boolean>(false);
    
//     // Filters
//     const [filters, setFilters] = useState<Filters>({
//         logType: defaultLogType,
//         gateway: '',
//         status: '',
//         orderId: '',
//         startDate: '',
//         endDate: '',
//         page: 1,
//         limit: 20
//     });
    
//     // Pagination
//     const [pagination, setPagination] = useState<Pagination>({
//         page: 0,
//         total: 0,
//         pages: 0
//     });
    
//     // Selected log for details
//     const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
//     const [showDetails, setShowDetails] = useState<boolean>(false);

//     // Initialize AxiosHandle instance
//     const axiosHandle = useMemo(() => new AxiosHandle(navigate), [navigate]);

//     // Tabs configuration
//     const tabs = [
//         { id: 'ALL', label: 'All Logs', color: 'bg-gray-100 text-gray-800' },
//         { id: 'PAYIN', label: 'Payin', color: 'bg-blue-100 text-blue-800' },
//         { id: 'PAYOUT', label: 'Payout', color: 'bg-purple-100 text-purple-800' },
//         { id: 'WEBHOOK', label: 'Webhook', color: 'bg-green-100 text-green-800' },
//         { id: 'ERROR', label: 'Errors', color: 'bg-red-100 text-red-800' }
//     ];

//     // Gateway options
//     const gatewayOptions = [
//         { value: '', label: 'All Gateways' },
//         { value: 'DOLLARBAZAR', label: 'DollarBazar' },
//         { value: 'PROTONPAY', label: 'ProtonPay' },
//         { value: 'INDICONNECT', label: 'IndiConnect' },
//         { value: 'PAYMINATI', label: 'PayMinati' }
//     ];

//     // Status options
//     const statusOptions = [
//         { value: '', label: 'All Status' },
//         { value: 'SUCCESS', label: 'Success' },
//         { value: 'FAILED', label: 'Failed' },
//         { value: 'PENDING', label: 'Pending' },
//         { value: 'PROCESSING', label: 'Processing' }
//     ];

//     // Fetch logs from API using AxiosHandle
//     const fetchLogs = async () => {
//         setLoading(true);
//         setError('');
//         try {
//             // Build query parameters
//             const queryParams: any = {};
//             Object.keys(filters).forEach(key => {
//                 const value = filters[key as keyof Filters];
//                 if (value && value !== '') {
//                     queryParams[key] = String(value);
//                 }
//             });

//             // Convert query params to URL string
//             const queryString = new URLSearchParams(queryParams).toString();
//             const route = `admin/pg-logs${queryString ? '?' + queryString : ''}`;
            
//             // Use AxiosHandle.get() instead of plain axios
//             const response = await axiosHandle.get(
//                 route,
//                 'GatewayLogs',
//                 'admin' // This is the "accessing" parameter for admin access
//             );

//             if (response.success) {
//                 setLogs(response.data);
//                 setPagination(response.pagination || {
//                     page: filters.page,
//                     total: response.data?.length || 0,
//                     pages: Math.ceil((response.data?.length || 0) / filters.limit)
//                 });
//             } else {
//                 setError(response.msg || 'Failed to fetch logs');
//                 Fail_top_right_message(response.msg || 'Failed to fetch logs');
//             }
//         } catch (err: any) {
//             console.error('Error fetching logs:', err);
            
//             // Handle different error types
//             if (err.response?.data?.msg) {
//                 setError(err.response.data.msg);
//                 if (!err.response.data.jwt_error_msg) {
//                     Fail_top_right_message(err.response.data.msg);
//                 }
//             } else if (err.message === 'Network Error') {
//                 setError('Cannot connect to server. Please check if backend is running.');
//                 Fail_top_right_message('Cannot connect to server');
//             } else {
//                 setError('An unexpected error occurred');
//                 Fail_top_right_message('Failed to fetch logs');
//             }
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Initial fetch
//     useEffect(() => {
//         fetchLogs();
//     }, [filters.page, filters.logType]);

//     // Handle tab change
//     const handleTabChange = (tabId: string) => {
//         setActiveTab(tabId);
//         setFilters(prev => ({
//             ...prev,
//             logType: tabId === 'ALL' ? '' : tabId,
//             page: 1
//         }));
//     };

//     // Handle filter changes
//     const handleFilterChange = (field: keyof Filters, value: string | number) => {
//         setFilters(prev => ({
//             ...prev,
//             [field]: value,
//             page: 1
//         }));
//     };

//     // Handle page change
//     const handlePageChange = (newPage: number) => {
//         setFilters(prev => ({
//             ...prev,
//             page: newPage
//         }));
//     };

//     // View log details
//     const handleViewLog = (log: LogEntry) => {
//         setSelectedLog(log);
//         setShowDetails(true);
//     };

//     // Get status badge class
//     const getStatusClass = (status: string) => {
//         switch (status?.toUpperCase()) {
//             case 'SUCCESS':
//                 return 'bg-green-100 text-green-800 border-green-200';
//             case 'FAILED':
//                 return 'bg-red-100 text-red-800 border-red-200';
//             case 'PENDING':
//                 return 'bg-yellow-100 text-yellow-800 border-yellow-200';
//             case 'PROCESSING':
//                 return 'bg-blue-100 text-blue-800 border-blue-200';
//             default:
//                 return 'bg-gray-100 text-gray-800 border-gray-200';
//         }
//     };

//     // Get gateway badge class
//     const getGatewayClass = (gateway: string) => {
//         switch (gateway) {
//             case 'DOLLARBAZAR':
//                 return 'bg-blue-50 text-blue-700 border-blue-200';
//             case 'PROTONPAY':
//                 return 'bg-purple-50 text-purple-700 border-purple-200';
//             case 'INDICONNECT':
//                 return 'bg-indigo-50 text-indigo-700 border-indigo-200';
//             case 'PAYMINATI':
//                 return 'bg-orange-50 text-orange-700 border-orange-200';
//             default:
//                 return 'bg-gray-50 text-gray-700 border-gray-200';
//         }
//     };

//     // Format date
//     const formatDate = (dateString: string) => {
//         if (!dateString) return 'N/A';
//         try {
//             const date = new Date(dateString);
//             return date.toLocaleString('en-IN', {
//                 day: '2-digit',
//                 month: 'short',
//                 year: 'numeric',
//                 hour: '2-digit',
//                 minute: '2-digit',
//                 second: '2-digit'
//             });
//         } catch (e) {
//             return 'Invalid Date';
//         }
//     };

//     // Reset filters
//     const handleResetFilters = () => {
//         setFilters({
//             logType: '',
//             gateway: '',
//             status: '',
//             orderId: '',
//             startDate: '',
//             endDate: '',
//             page: 1,
//             limit: 20
//         });
//         setActiveTab('ALL');
//         setShowFilters(false);
//     };

//     // Format currency
//     const formatCurrency = (amount: number) => {
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 2
//         }).format(amount);
//     };

//     // Render JSON in pretty format
//     const renderJson = (data: any) => {
//         if (!data) return 'No data';
//         try {
//             return JSON.stringify(data, null, 2);
//         } catch (e) {
//             return String(data);
//         }
//     };

//     // Memoized logs for performance
//     const filteredLogs = useMemo(() => logs, [logs]);

//     return (
//         <div className="min-h-screen bg-gray-50 p-4 md:p-6">
//             {/* Header */}
//             <div className="mb-6">
//                 <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
//                     Payment Gateway Logs
//                 </h1>
//                 <p className="text-gray-600 mt-2">
//                     Monitor all payment gateway transactions, webhooks, and errors
//                 </p>
//             </div>

//             {/* Tabs */}
//             <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-gray-200">
//                 {tabs.map(tab => (
//                     <button
//                         key={tab.id}
//                         className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
//                             activeTab === tab.id 
//                                 ? `${tab.color} ring-2 ring-offset-2 ring-opacity-50` 
//                                 : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
//                         }`}
//                         onClick={() => handleTabChange(tab.id)}
//                     >
//                         {tab.label}
//                     </button>
//                 ))}
//             </div>

//             {/* Filters */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
//                 <div className="p-4 border-b border-gray-200 flex justify-between items-center">
//                     <div className="flex items-center space-x-2">
//                         <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
//                         </svg>
//                         <h3 className="font-medium text-gray-700">Filters</h3>
//                     </div>
//                     <button
//                         onClick={() => setShowFilters(!showFilters)}
//                         className="text-gray-500 hover:text-gray-700"
//                     >
//                         {showFilters ? 'Hide Filters' : 'Show Filters'}
//                     </button>
//                 </div>

//                 {showFilters && (
//                     <div className="p-4">
//                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
//                             {/* Gateway Filter */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Gateway
//                                 </label>
//                                 <select
//                                     value={filters.gateway}
//                                     onChange={(e) => handleFilterChange('gateway', e.target.value)}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                                 >
//                                     {gatewayOptions.map(option => (
//                                         <option key={option.value} value={option.value}>
//                                             {option.label}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Status Filter */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Status
//                                 </label>
//                                 <select
//                                     value={filters.status}
//                                     onChange={(e) => handleFilterChange('status', e.target.value)}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                                 >
//                                     {statusOptions.map(option => (
//                                         <option key={option.value} value={option.value}>
//                                             {option.label}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Order ID Filter */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Order ID
//                                 </label>
//                                 <input
//                                     type="text"
//                                     placeholder="Search by Order ID"
//                                     value={filters.orderId}
//                                     onChange={(e) => handleFilterChange('orderId', e.target.value)}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                                 />
//                             </div>

//                             {/* Date Range */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Date Range
//                                 </label>
//                                 <div className="flex space-x-2">
//                                     <input
//                                         type="date"
//                                         value={filters.startDate}
//                                         onChange={(e) => handleFilterChange('startDate', e.target.value)}
//                                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                                     />
//                                     <input
//                                         type="date"
//                                         value={filters.endDate}
//                                         onChange={(e) => handleFilterChange('endDate', e.target.value)}
//                                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                                     />
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Filter Actions */}
//                         <div className="flex flex-wrap gap-2">
//                             <button
//                                 onClick={fetchLogs}
//                                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
//                             >
//                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                                 </svg>
//                                 <span>Search</span>
//                             </button>
//                             <button
//                                 onClick={fetchLogs}
//                                 className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center space-x-2"
//                             >
//                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
//                                 </svg>
//                                 <span>Refresh</span>
//                             </button>
//                             <button
//                                 onClick={handleResetFilters}
//                                 className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
//                             >
//                                 Reset Filters
//                             </button>
//                         </div>
//                     </div>
//                 )}
//             </div>

//             {/* Error Alert */}
//             {error && (
//                 <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
//                     <div className="flex">
//                         <div className="flex-shrink-0">
//                             <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
//                                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
//                             </svg>
//                         </div>
//                         <div className="ml-3">
//                             <p className="text-sm text-red-700">{error}</p>
//                         </div>
//                         <div className="ml-auto pl-3">
//                             <button
//                                 onClick={() => setError('')}
//                                 className="text-red-500 hover:text-red-700"
//                             >
//                                 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
//                                     <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
//                                 </svg>
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Logs Table */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//                 {/* Table Header */}
//                 <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
//                     <div>
//                         <h3 className="text-lg font-medium text-gray-800">
//                             Transaction Logs
//                         </h3>
//                         <p className="text-sm text-gray-500">
//                             Showing {filteredLogs.length} of {pagination.total} logs
//                         </p>
//                     </div>
//                     <div className="text-sm text-gray-500">
//                         Page {filters.page} of {pagination.pages}
//                     </div>
//                 </div>

//                 {/* Loading State */}
//                 {loading ? (
//                     <div className="p-8 text-center">
//                         <div className="inline-flex items-center justify-center">
//                             <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
//                             <span className="ml-3 text-gray-600">Loading logs...</span>
//                         </div>
//                     </div>
//                 ) : filteredLogs.length === 0 ? (
//                     <div className="p-8 text-center">
//                         <div className="inline-flex flex-col items-center justify-center">
//                             <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
//                                 <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                                 </svg>
//                             </div>
//                             <h3 className="text-lg font-medium text-gray-700 mb-1">No logs found</h3>
//                             <p className="text-gray-500">Try adjusting your filters or check back later</p>
//                         </div>
//                     </div>
//                 ) : (
//                     <>
//                         {/* Table */}
//                         <div className="overflow-x-auto">
//                             <table className="min-w-full divide-y divide-gray-200">
//                                 <thead className="bg-gray-50">
//                                     <tr>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Timestamp
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Type
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Gateway
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Order ID
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             User
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Amount
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Status
//                                         </th>
//                                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                             Actions
//                                         </th>
//                                     </tr>
//                                 </thead>
//                                 <tbody className="bg-white divide-y divide-gray-200">
//                                     {filteredLogs.map((log) => (
//                                         <tr key={log._id} className="hover:bg-gray-50 transition">
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <div className="text-sm text-gray-900 font-mono">
//                                                     {formatDate(log.createdAt)}
//                                                 </div>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
//                                                     {log.logType}
//                                                 </span>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getGatewayClass(log.gateway)}`}>
//                                                     {log.gateway}
//                                                 </span>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <div className="text-sm font-mono text-gray-900 truncate max-w-xs">
//                                                     {log.orderId || 'N/A'}
//                                                 </div>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 {log.userId ? (
//                                                     <div>
//                                                         <div className="text-sm font-medium text-gray-900">
//                                                             {log.userId.user_name}
//                                                         </div>
//                                                         <div className="text-xs text-gray-500 truncate max-w-xs">
//                                                             {log.userId.email}
//                                                         </div>
//                                                     </div>
//                                                 ) : (
//                                                     <span className="text-sm text-gray-500">N/A</span>
//                                                 )}
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <span className="text-sm font-semibold text-green-600">
//                                                     {formatCurrency(log.amount || 0)}
//                                                 </span>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap">
//                                                 <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusClass(log.status)}`}>
//                                                     {log.status || 'N/A'}
//                                                 </span>
//                                             </td>
//                                             <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                                                 <button
//                                                     onClick={() => handleViewLog(log)}
//                                                     className="text-blue-600 hover:text-blue-900 transition-colors flex items-center space-x-1"
//                                                 >
//                                                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
//                                                     </svg>
//                                                     <span>View</span>
//                                                 </button>
//                                             </td>
//                                         </tr>
//                                     ))}
//                                 </tbody>
//                             </table>
//                         </div>

//                         {/* Pagination */}
//                         {pagination.total > 0 && (
//                             <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
//                                 <div className="flex-1 flex justify-between sm:hidden">
//                                     <button
//                                         onClick={() => handlePageChange(filters.page - 1)}
//                                         disabled={filters.page <= 1}
//                                         className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
//                                             filters.page <= 1 
//                                                 ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
//                                                 : 'bg-white text-gray-700 hover:bg-gray-50'
//                                         }`}
//                                     >
//                                         Previous
//                                     </button>
//                                     <button
//                                         onClick={() => handlePageChange(filters.page + 1)}
//                                         disabled={filters.page >= pagination.pages}
//                                         className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
//                                             filters.page >= pagination.pages
//                                                 ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
//                                                 : 'bg-white text-gray-700 hover:bg-gray-50'
//                                         }`}
//                                     >
//                                         Next
//                                     </button>
//                                 </div>
//                                 <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
//                                     <div>
//                                         <p className="text-sm text-gray-700">
//                                             Showing <span className="font-medium">{((filters.page - 1) * filters.limit) + 1}</span> to{' '}
//                                             <span className="font-medium">
//                                                 {Math.min(filters.page * filters.limit, pagination.total)}
//                                             </span> of{' '}
//                                             <span className="font-medium">{pagination.total}</span> results
//                                         </p>
//                                     </div>
//                                     <div className="flex items-center space-x-2">
//                                         <select
//                                             value={filters.limit}
//                                             onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
//                                             className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
//                                         >
//                                             <option value="10">10 per page</option>
//                                             <option value="20">20 per page</option>
//                                             <option value="50">50 per page</option>
//                                             <option value="100">100 per page</option>
//                                         </select>
//                                         <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
//                                             <button
//                                                 onClick={() => handlePageChange(filters.page - 1)}
//                                                 disabled={filters.page <= 1}
//                                                 className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
//                                                     filters.page <= 1 
//                                                         ? 'text-gray-300 cursor-not-allowed'
//                                                         : 'text-gray-500 hover:bg-gray-50'
//                                                 }`}
//                                             >
//                                                 <span className="sr-only">Previous</span>
//                                                 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
//                                                     <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
//                                                 </svg>
//                                             </button>
//                                             {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
//                                                 let pageNum;
//                                                 if (pagination.pages <= 5) {
//                                                     pageNum = i + 1;
//                                                 } else if (filters.page <= 3) {
//                                                     pageNum = i + 1;
//                                                 } else if (filters.page >= pagination.pages - 2) {
//                                                     pageNum = pagination.pages - 4 + i;
//                                                 } else {
//                                                     pageNum = filters.page - 2 + i;
//                                                 }
                                                
//                                                 return (
//                                                     <button
//                                                         key={pageNum}
//                                                         onClick={() => handlePageChange(pageNum)}
//                                                         className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
//                                                             filters.page === pageNum
//                                                                 ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
//                                                                 : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
//                                                         }`}
//                                                     >
//                                                         {pageNum}
//                                                     </button>
//                                                 );
//                                             })}
//                                             <button
//                                                 onClick={() => handlePageChange(filters.page + 1)}
//                                                 disabled={filters.page >= pagination.pages}
//                                                 className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
//                                                     filters.page >= pagination.pages
//                                                         ? 'text-gray-300 cursor-not-allowed'
//                                                         : 'text-gray-500 hover:bg-gray-50'
//                                                 }`}
//                                             >
//                                                 <span className="sr-only">Next</span>
//                                                 <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
//                                                     <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
//                                                 </svg>
//                                             </button>
//                                         </nav>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}
//                     </>
//                 )}
//             </div>

//             {/* Log Details Modal */}
//             {showDetails && selectedLog && (
//                 <div className="fixed inset-0 z-50 overflow-y-auto">
//                     <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//                         {/* Background overlay */}
//                         <div 
//                             className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
//                             onClick={() => setShowDetails(false)}
//                         ></div>

//                         {/* Modal panel */}
//                         <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
//                             <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
//                                 <div className="sm:flex sm:items-start">
//                                     <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
//                                         <div className="flex justify-between items-center mb-6">
//                                             <h3 className="text-lg leading-6 font-medium text-gray-900">
//                                                 Log Details
//                                             </h3>
//                                             <button
//                                                 onClick={() => setShowDetails(false)}
//                                                 className="text-gray-400 hover:text-gray-500"
//                                             >
//                                                 <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                                                 </svg>
//                                             </button>
//                                         </div>

//                                         {/* Basic Info Grid */}
//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Log Type</div>
//                                                 <div className="mt-1 text-sm text-gray-900">{selectedLog.logType}</div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Gateway</div>
//                                                 <div className={`mt-1 text-sm font-medium ${getGatewayClass(selectedLog.gateway)} px-2 py-1 rounded inline-block`}>
//                                                     {selectedLog.gateway}
//                                                 </div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Order ID</div>
//                                                 <div className="mt-1 text-sm font-mono text-gray-900">{selectedLog.orderId || 'N/A'}</div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Transaction ID</div>
//                                                 <div className="mt-1 text-sm font-mono text-gray-900">{selectedLog.transactionId || 'N/A'}</div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Amount</div>
//                                                 <div className="mt-1 text-lg font-semibold text-green-600">
//                                                     {formatCurrency(selectedLog.amount || 0)}
//                                                 </div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Status</div>
//                                                 <div className={`mt-1 text-sm font-medium ${getStatusClass(selectedLog.status)} px-2 py-1 rounded inline-block`}>
//                                                     {selectedLog.status || 'N/A'}
//                                                 </div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Created At</div>
//                                                 <div className="mt-1 text-sm text-gray-900">{formatDate(selectedLog.createdAt)}</div>
//                                             </div>
//                                             <div className="bg-gray-50 p-4 rounded-lg">
//                                                 <div className="text-sm font-medium text-gray-500">Fund Status</div>
//                                                 <div className="mt-1 text-sm text-gray-900">
//                                                     {selectedLog.fundStatus === 1 ? 'Success' : 
//                                                      selectedLog.fundStatus === 2 ? 'Failed' : 'Pending'}
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* Request Data */}
//                                         {/* {selectedLog.requestData && Object.keys(selectedLog.requestData).length > 0 && (
//                                             <div className="mb-6">
//                                                 <div className="flex items-center justify-between mb-2">
//                                                     <h4 className="text-md font-medium text-gray-700">Request Data</h4>
//                                                 </div>
//                                                 <div className="bg-gray-50 rounded-lg p-4">
//                                                     <pre className="text-sm text-gray-800 overflow-auto max-h-60 font-mono">
//                                                         {renderJson(selectedLog.requestData)}
//                                                     </pre>
//                                                 </div>
//                                             </div>
//                                         )} */}

//                                         {/* Response Data */}
//                                         {selectedLog.responseData && Object.keys(selectedLog.responseData).length > 0 && (
//                                             <div className="mb-6">
//                                                 <div className="flex items-center justify-between mb-2">
//                                                     <h4 className="text-md font-medium text-gray-700">Response Data</h4>
//                                                 </div>
//                                                 <div className="bg-gray-50 rounded-lg p-4">
//                                                     <pre className="text-sm text-gray-800 overflow-auto max-h-60 font-mono">
//                                                         {renderJson(selectedLog.responseData)}
//                                                     </pre>
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {/* Raw Response */}
//                                         {selectedLog.rawResponse && Object.keys(selectedLog.rawResponse).length > 0 && (
//                                             <div className="mb-6">
//                                                 <div className="flex items-center justify-between mb-2">
//                                                     <h4 className="text-md font-medium text-gray-700">Raw Response</h4>
//                                                 </div>
//                                                 <div className="bg-gray-50 rounded-lg p-4">
//                                                     <pre className="text-sm text-gray-800 overflow-auto max-h-60 font-mono">
//                                                         {renderJson(selectedLog.rawResponse)}
//                                                     </pre>
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {/* Webhook Payload */}
//                                         {selectedLog.webhookPayload && Object.keys(selectedLog.webhookPayload).length > 0 && (
//                                             <div className="mb-6">
//                                                 <div className="flex items-center justify-between mb-2">
//                                                     <h4 className="text-md font-medium text-gray-700">Webhook Payload</h4>
//                                                 </div>
//                                                 <div className="bg-gray-50 rounded-lg p-4">
//                                                     <pre className="text-sm text-gray-800 overflow-auto max-h-60 font-mono">
//                                                         {renderJson(selectedLog.webhookPayload)}
//                                                     </pre>
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {/* Error Details */}
//                                         {/* {selectedLog.error && (
//                                             <div className="mb-6">
//                                                 <div className="flex items-center justify-between mb-2">
//                                                     <h4 className="text-md font-medium text-red-700">Error Details</h4>
//                                                 </div>
//                                                 <div className="bg-red-50 rounded-lg p-4">
//                                                     <div className="mb-3">
//                                                         <div className="text-sm font-medium text-red-800">Message:</div>
//                                                         <div className="text-sm text-red-700 mt-1">{selectedLog.error.message}</div>
//                                                     </div>
//                                                     {selectedLog.error.code && (
//                                                         <div className="mb-3">
//                                                             <div className="text-sm font-medium text-red-800">Code:</div>
//                                                             <div className="text-sm text-red-700 mt-1">{selectedLog.error.code}</div>
//                                                         </div>
//                                                     )}
//                                                     {selectedLog.error.stack && (
//                                                         <div>
//                                                             <div className="text-sm font-medium text-red-800">Stack Trace:</div>
//                                                             <pre className="text-sm text-red-700 mt-1 overflow-auto max-h-60 font-mono">
//                                                                 {selectedLog.error.stack}
//                                                             </pre>
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         )} */}
//                                         {selectedLog.responseData?.error && (
//                                             <div className="mb-6">
//                                                 <h4 className="text-md font-medium text-red-700 mb-2">
//                                                     Error Details
//                                                 </h4>

//                                                 <div className="bg-red-50 rounded-lg p-4">
//                                                     <div className="mb-3">
//                                                         <div className="text-sm font-medium text-red-800">Message</div>
//                                                         <div className="text-sm text-red-700 mt-1">
//                                                             {selectedLog.responseData.error}
//                                                         </div>
//                                                     </div>

//                                                     {selectedLog.responseData.stack && (
//                                                         <div>
//                                                             <div className="text-sm font-medium text-red-800">Stack Trace</div>
//                                                             <pre className="text-sm text-red-700 mt-1 overflow-auto max-h-60 font-mono">
//                                                                 {selectedLog.responseData.stack}
//                                                             </pre>
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                             <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
//                                 <button
//                                     type="button"
//                                     onClick={() => setShowDetails(false)}
//                                     className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
//                                 >
//                                     Close
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default GatewayLogs;