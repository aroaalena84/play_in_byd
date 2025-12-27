import React, { useEffect, useState } from "react";
import AxiosHandle from '../../utils/axiosHandle';
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

interface DollarBazarSettings {
    gatewayId: string;
    name: string;
    status: boolean;

    // PayIn Credentials
    payinApiKey: string;
    payinSalt: string;
    payinClientId: string;
    payinBaseUrl: string;

    // Payout Credentials
    payoutApiKey: string;
    payoutSalt: string;
    payoutClientId: string;
    payoutBaseUrl: string;

    // Common Settings
    minAmount: number;
    maxAmount: number;
    processingFee: number;
    // REMOVE: testMode: boolean;
}


interface ProtonPaySettings {
    gatewayId: string;
    name: string;
    status: boolean;

    // API Credentials
    // apiKey: string; // X-Key
    merchantKey: string;
    merchantCode: string;

    // URLs
    baseUrl: string;
    returnUrl: string;
    notifyUrl: string;

    // Limits
    minPayin: number; // Minimum payin amount in rupees
    maxPayin: number; // Maximum payin amount in rupees

    // Limits
    minPayOut: number; // Minimum payOut amount in rupees
    maxPayOut: number; // Maximum payOut amount in rupees

    // Note: Proton Pay handles processing fee on their side
}


interface IndiConnectSettings {
    gatewayId: string;
    name: string;
    status: boolean;

    // API Credentials
    serviceKey: string;
    providerCode: string;

    // URLs
    baseUrl: string;

    // Limits
    minPayIn: number; // Minimum payin amount in rupees
    maxPayIn: number; // Maximum payin amount in rupees

    // Limits
    minPayOut: number; // Minimum payOut amount in rupees
    maxPayOut: number; // Maximum payOut amount in rupees

    // Note: Indi Connect handles processing fee on their side
}


// Update your interface first
interface PayMinatiSettings {
    gatewayId: string;
    name: string;
    status: boolean;

    // API Credentials (from PHP: $getApiKey->data)
    secretKey: string;
    ivKey: string;

    // API URLs
    baseUrl: string;
    webhookUrl: string;

    // Limits (in rupees)
    minAmount: number;
    maxAmount: number;
}






const PaymentGatewaySettings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'dollar_bazar' | 'proton_pay' | 'indi_connect' | 'pay_minati'>('dollar_bazar');
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(false);
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);


    // Dollar Bazar State
    const [dollarBazarSettings, setDollarBazarSettings] = useState<DollarBazarSettings>({
        gatewayId: 'dollar_bazar',
        name: 'Dollar Bazar',
        status: false,

        // PayIn Credentials
        payinApiKey: '',
        payinSalt: '',
        payinClientId: '',
        payinBaseUrl: '',

        // Payout Credentials
        payoutApiKey: '',
        payoutSalt: '',
        payoutClientId: '',
        payoutBaseUrl: '',

        // Common Settings
        minAmount: 0,
        maxAmount: 0,
        processingFee: 0
    });

    // Proton Pay State
    const [protonPaySettings, setProtonPaySettings] = useState<ProtonPaySettings>({
        gatewayId: 'proton_pay',
        name: 'Proton Pay',
        status: false,

        // API Credentials
        // apiKey: '',
        merchantKey: '',
        merchantCode: '',

        // URLs
        baseUrl: 'https://api.protonpay.io',
        returnUrl: '',
        notifyUrl: '',

        // Deposit Limits
        minPayin: 0, // Default from Proton Pay
        maxPayin: 0, // Default from Proton Pay

        // Withdrawal Limits
        minPayOut: 0,
        maxPayOut: 0
    });

    // indiConnect State
    const [indiConnectSettings, setIndiConnectSettings] = useState<IndiConnectSettings>({
        gatewayId: 'indi_connect',
        name: 'IndiConnect',
        status: false,

        // URLs
        baseUrl: '',

        // API Credentials
        providerCode: '',
        serviceKey: '',

        // Deposit Limits
        minPayIn: 100,
        maxPayIn: 500,

        // Withdrawal Limits
        minPayOut: 100,
        maxPayOut: 200
    });

    // Update your initial state
    const [payManitySettings, setPayManitySettings] = useState<PayMinatiSettings>({
        gatewayId: 'pay_minati',
        name: 'PayMinati',
        status: false,

        // API Credentials
        secretKey:'',
        ivKey: '',

        // API URLs
        baseUrl: '',
        webhookUrl: '',

        // Limits
        minAmount: 100,
        maxAmount: 200
    });








    // Fetch Dollar Bazar Settings
    const fetchDollarBazarSettings = async () => {
        try {
            setFetchLoading(true);
            const resp = await axiosHandle.get(
                'admin/get-dollar-bazar-settings',
                'get dollar bazar settings',
                '8-6'
            );

            if (resp && resp.success && resp.data) {
                setDollarBazarSettings(resp.data);
            }
        } catch (err: any) {
            console.log("Error getting Dollar Bazar settings:", err);
            if (err?.response?.status !== 404) {
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "Failed to load Dollar Bazar settings",
                });
            }
        } finally {
            setFetchLoading(false);
        }
    };

    // Fetch Proton Pay Settings
    const fetchProtonPaySettings = async () => {
        try {
            setFetchLoading(true);
            const resp = await axiosHandle.get(
                'admin/get-proton-pay-settings',
                'get proton pay settings',
                '8-6'
            );

            if (resp && resp.success && resp.data) {
                setProtonPaySettings(resp.data);
            }
        } catch (err: any) {
            console.log("Error getting Proton Pay settings:", err);
            if (err?.response?.status !== 404) {
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "Failed to load Proton Pay settings",
                });
            }
        } finally {
            setFetchLoading(false);
        }
    };

    // Fetch IndiConnect Settings
    const fetchIndiConnectSettings = async () => {
        try {
            setFetchLoading(true);
            const resp = await axiosHandle.get(
                'admin/get-indi-connect-settings',
                'get IndiConnect settings',
                '8-6'
            );

            if (resp && resp.success && resp.data) {
                setIndiConnectSettings(resp.data);
            }
        } catch (err: any) {
            console.log("Error getting IndiConnect settings:", err);
            if (err?.response?.status !== 404) {
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "Failed to load IndiConnect settings",
                });
            }
        } finally {
            setFetchLoading(false);
        }
    };

    // Update your fetch function
    const fetchPayMinatiSettings = async () => {
        try {
            setFetchLoading(true);
            const resp = await axiosHandle.get(
                'admin/get-payminati-settings',
                'get PayMinati settings',
                '8-6'
            );

            if (resp && resp.success && resp.data) {
                // Transform old data to new format if needed
                const data = resp.data;
                setPayManitySettings({
                    gatewayId: data.gatewayId || 'pay_minati',
                    name: data.name || 'PayMinati',
                    status: data.status || false,

                    // Map old fields to new ones
                    secretKey: data.secretKey || data.serviceKey || '',

                    ivKey: data.ivKey || '',

                    baseUrl: data.baseUrl || '',
                    webhookUrl: data.webhookUrl || '',

                    // Map old amount fields
                    minAmount: data.minAmount || 100,
                    maxAmount: data.maxAmount || 200
                });
            }
        } catch (err: any) {
            console.log("Error getting PayMinati settings:", err);
            if (err?.response?.status !== 404) {
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "Failed to load PayMinati settings",
                });
            }
        } finally {
            setFetchLoading(false);
        }
    };










    // Update Dollar Bazar Settings
    const updateDollarBazarSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            const resp = await axiosHandle.post(
                'admin/update-dollar-bazar-settings',
                {
                    ...dollarBazarSettings,
                    accessing: '8-6'
                },
                'updating dollar bazar settings'
            );

            if (resp.success) {
                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "success",
                    title: "Dollar Bazar Settings Updated!",
                    showConfirmButton: false,
                    timer: 3000,
                });
            } else {
                throw new Error(resp.message);
            }
        } catch (err: any) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: err?.message || "Failed to update settings",
            });
        } finally {
            setLoading(false);
        }
    };

    // Update Proton Pay Settings
    const updateProtonPaySettings = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            const resp = await axiosHandle.post(
                'admin/update-proton-pay-settings',
                {
                    ...protonPaySettings,
                    accessing: '8-6'
                },
                'updating proton pay settings'
            );

            if (resp.success) {
                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "success",
                    title: "Proton Pay Settings Updated!",
                    showConfirmButton: false,
                    timer: 3000,
                });
            } else {
                throw new Error(resp.message);
            }
        } catch (err: any) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: err?.message || "Failed to update settings",
            });
        } finally {
            setLoading(false);
        }
    };

    // Update IndiConnect Settings
    const updateIndiConnectSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            const resp = await axiosHandle.post(
                'admin/update-indi-connect-settings',
                {
                    ...indiConnectSettings,
                    accessing: '8-6'
                },
                'updating IndiConnect settings'
            );

            if (resp.success) {
                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "success",
                    title: "IndiConnect Settings Updated!",
                    showConfirmButton: false,
                    timer: 3000,
                });
            } else {
                throw new Error(resp.message);
            }
        } catch (err: any) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: err?.message || "Failed to update settings",
            });
        } finally {
            setLoading(false);
        }
    };

    // Update your form submission
    const updatePayMinatiSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);

            // Auto-generate webhook URL based on current environment
            const webhookUrl = `${window.location.origin}/api/payment/payminati-webhook`;

            const resp = await axiosHandle.post(
                'admin/update-payminati-settings',
                {
                    ...payManitySettings,
                    webhookUrl: webhookUrl, // Add auto-generated webhook URL
                    accessing: '8-6'
                },
                'updating PayMinati settings'
            );

            if (resp.success) {
                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "success",
                    title: "PayMinati Settings Updated!",
                    text: `Webhook URL: ${webhookUrl}`,
                    showConfirmButton: false,
                    timer: 4000,
                });
            } else {
                throw new Error(resp.message);
            }
        } catch (err: any) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: err?.response?.data?.message || err?.message || "Failed to update settings",
            });
        } finally {
            setLoading(false);
        }
    };







    // Handle input changes
    const handleDollarBazarChange = (field: keyof DollarBazarSettings, value: any) => {
        setDollarBazarSettings(prev => ({
            ...prev,
            [field]: value
        }));
        console.log("dollarBazarSettings", dollarBazarSettings)
    };

    const handleProtonPayChange = (field: keyof ProtonPaySettings, value: any) => {
        setProtonPaySettings(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleIndiConnectChange = (field: keyof IndiConnectSettings, value: any) => {

        setIndiConnectSettings(prev => ({
            ...prev,
            [field]: value
        }));
        // console.log("indiconnect ", indiConnectSettings)

    };

    // Update your handleChange function
    const handlePayMinatiChange = (field: keyof PayMinatiSettings, value: any) => {
        setPayManitySettings(prev => ({
            ...prev,
            [field]: value
        }));
    };











    // Load settings when tab changes
    useEffect(() => {
        if (activeTab === 'dollar_bazar') {
            fetchDollarBazarSettings();
        } else if (activeTab === 'proton_pay') {
            fetchProtonPaySettings();
        } else if (activeTab === 'indi_connect') {
            fetchIndiConnectSettings();
        } else {
            fetchPayMinatiSettings();
        }
    }, [activeTab]);

    if (fetchLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-lg">Loading settings...</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Payment Gateway Settings</h1>

            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('dollar_bazar')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'dollar_bazar'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Dollar Bazar
                    </button>
                    <button
                        onClick={() => setActiveTab('proton_pay')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'proton_pay'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Proton Pay
                    </button>
                    <button
                        onClick={() => setActiveTab('indi_connect')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'indi_connect'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        IndiConnect
                    </button>
                    <button
                        onClick={() => setActiveTab('pay_minati')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'pay_minati'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        PayMinati
                    </button>
                </nav>
            </div>

            {/* Dollar Bazar Tab */}
            {activeTab === 'dollar_bazar' && (
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">Dollar Bazar Settings</h2>
                    </div>

                    <form onSubmit={updateDollarBazarSettings}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Status */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={dollarBazarSettings.status ? 'Enable' : 'Disable'}
                                    onChange={(e) => handleDollarBazarChange('status', e.target.value === 'Enable')}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                </select>
                            </div>

                            {/* PayIn Section Header */}
                            <div className="md:col-span-2 mt-6 mb-4">
                                <h3 className="text-lg font-semibold border-b pb-2">PayIn Credentials (Deposit)</h3>
                            </div>

                            {/* PayIn Base URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    PayIn Base URL
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payinBaseUrl}
                                    onChange={(e) => handleDollarBazarChange('payinBaseUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter PayIn Base URL"
                                />
                            </div>

                            {/* PayIn API Key */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    PayIn API Key
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payinApiKey}
                                    onChange={(e) => handleDollarBazarChange('payinApiKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter PayIn API Key"
                                />
                            </div>

                            {/* PayIn Salt */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    PayIn Salt
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payinSalt}
                                    onChange={(e) => handleDollarBazarChange('payinSalt', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter PayIn Salt"
                                />
                            </div>

                            {/* PayIn Client ID */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    PayIn Client ID
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payinClientId}
                                    onChange={(e) => handleDollarBazarChange('payinClientId', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter PayIn Client ID"
                                />
                            </div>


                            {/* Payout Section Header */}
                            <div className="md:col-span-2 mt-6 mb-4">
                                <h3 className="text-lg font-semibold border-b pb-2">Payout Credentials (Withdrawal)</h3>
                            </div>

                            {/* Payout Base URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payout Base URL
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payoutBaseUrl}
                                    onChange={(e) => handleDollarBazarChange('payoutBaseUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Payout Base URL"
                                />
                            </div>

                            {/* Payout API Key */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payout API Key
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payoutApiKey}
                                    onChange={(e) => handleDollarBazarChange('payoutApiKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Payout API Key"
                                />
                            </div>

                            {/* Payout Salt */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payout Salt
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payoutSalt}
                                    onChange={(e) => handleDollarBazarChange('payoutSalt', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Payout Salt"
                                />
                            </div>

                            {/* Payout Client ID */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payout Client ID
                                </label>
                                <input
                                    type="text"
                                    value={dollarBazarSettings.payoutClientId}
                                    onChange={(e) => handleDollarBazarChange('payoutClientId', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Payout Client ID"
                                />
                            </div>


                            {/* Common Settings Header */}
                            <div className="md:col-span-2 mt-6 mb-4">
                                <h3 className="text-lg font-semibold border-b pb-2">Transaction Limits</h3>
                            </div>

                            {/* Min Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimum Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={dollarBazarSettings.minAmount}
                                    onChange={(e) => handleDollarBazarChange('minAmount', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="1"
                                />
                            </div>

                            {/* Max Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maximum Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={dollarBazarSettings.maxAmount}
                                    onChange={(e) => handleDollarBazarChange('maxAmount', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="1"
                                />
                            </div>

                            {/* Processing Fee */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Processing Fee (%)
                                </label>
                                <input
                                    type="number"
                                    value={dollarBazarSettings.processingFee}
                                    onChange={(e) => handleDollarBazarChange('processingFee', parseFloat(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    step="0.1"
                                    min="0"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
                        >
                            {loading ? 'Saving...' : 'Save Dollar Bazar Settings'}
                        </button>
                    </form>
                </div>
            )}

            {/* Proton Pay Tab */}
            {activeTab === 'proton_pay' && (
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">Proton Pay Settings</h2>
                    </div>

                    <form onSubmit={updateProtonPaySettings}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Status */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={protonPaySettings.status ? 'Enable' : 'Disable'}
                                    onChange={(e) => handleProtonPayChange('status', e.target.value === 'Enable')}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                </select>
                            </div>

                            {/* Base URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Base URL
                                </label>
                                <input
                                    type="text"
                                    value={protonPaySettings.baseUrl}
                                    onChange={(e) => handleProtonPayChange('baseUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Base URL"
                                />
                            </div>

                            {/* Merchant Code */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Merchant Code
                                </label>
                                <input
                                    type="text"
                                    value={protonPaySettings.merchantCode}
                                    onChange={(e) => handleProtonPayChange('merchantCode', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Merchant Code"
                                />
                            </div>

                            {/* Merchant Key */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Merchant Key
                                </label>
                                <input
                                    type="text"
                                    value={protonPaySettings.merchantKey}
                                    onChange={(e) => handleProtonPayChange('merchantKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Merchant Key"
                                />
                            </div>

                            {/* Min Payin Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimum Payin Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={protonPaySettings.minPayin}
                                    onChange={(e) => handleProtonPayChange('minPayin', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="10"
                                    step="0.01"
                                />
                            </div>

                            {/* Max Payin Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maximum Payin Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={protonPaySettings.maxPayin}
                                    onChange={(e) => handleProtonPayChange('maxPayin', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="10"
                                    step="0.01"
                                />
                            </div>
                            {/* Min PayOut Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimum PayOut Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={protonPaySettings.minPayOut}
                                    onChange={(e) => handleProtonPayChange('minPayOut', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="10"
                                    step="0.01"
                                />
                            </div>

                            {/* Max PayOut Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maximum PayOut Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={protonPaySettings.maxPayOut}
                                    onChange={(e) => handleProtonPayChange('maxPayOut', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="10"
                                    step="0.01"
                                />
                            </div>

                            {/* Return URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Return URL (Must be HTTPS)
                                </label>
                                <input
                                    type="text"
                                    value={protonPaySettings.returnUrl}
                                    onChange={(e) => handleProtonPayChange('returnUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="https://yourdomain.com/return"
                                />
                            </div>

                            {/* Notify URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Notify URL (Must be HTTPS)
                                </label>
                                <input
                                    type="text"
                                    value={protonPaySettings.notifyUrl}
                                    onChange={(e) => handleProtonPayChange('notifyUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="https://yourdomain.com/notify"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
                        >
                            {loading ? 'Saving...' : 'Save Proton Pay Settings'}
                        </button>
                    </form>
                </div>
            )}

            {/* IndiConnect Tab */}
            {activeTab === 'indi_connect' && (
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">IndiConnect Settings</h2>
                    </div>

                    <form onSubmit={updateIndiConnectSettings}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* IndiConnect Status */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={indiConnectSettings.status ? 'Enable' : 'Disable'}
                                    onChange={(e) => handleIndiConnectChange('status', e.target.value === 'Enable')}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                </select>
                            </div>

                            {/* IndiConnect Base URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Base URL
                                </label>
                                <input
                                    type="text"
                                    value={indiConnectSettings.baseUrl}
                                    onChange={(e) => handleIndiConnectChange('baseUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Base URL"
                                />
                            </div>

                            {/* IndiConnect Provider Code */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Provider Code
                                </label>
                                <input
                                    type="text"
                                    value={indiConnectSettings.providerCode}
                                    onChange={(e) => handleIndiConnectChange('providerCode', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Provider Code"
                                />
                            </div>

                            {/* IndiConnect Service Key */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Service Key
                                </label>
                                <input
                                    type="text"
                                    value={indiConnectSettings.serviceKey}
                                    onChange={(e) => handleIndiConnectChange('serviceKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter Merchant Key"
                                />
                            </div>

                            {/* IndiConnect Min Payin Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimum Payin Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={indiConnectSettings.minPayIn}
                                    onChange={(e) => handleIndiConnectChange('minPayIn', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="10"
                                    step="1"
                                />
                            </div>

                            {/* IndiConnect Max Payin Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maximum Payin Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={indiConnectSettings.maxPayIn}
                                    onChange={(e) => handleIndiConnectChange('maxPayIn', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="0"
                                    step="1"
                                />
                            </div>
                            {/* IndiConnect Min PayOut Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Minimum PayOut Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={indiConnectSettings.minPayOut}
                                    onChange={(e) => handleIndiConnectChange('minPayOut', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="0"
                                    step="0"
                                />
                            </div>

                            {/* IndiConnect Max PayOut Amount */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maximum PayOut Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={indiConnectSettings.maxPayOut}
                                    onChange={(e) => handleIndiConnectChange('maxPayOut', parseInt(e.target.value))}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    min="0"
                                    step="0"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
                        >
                            {loading ? 'Saving...' : 'Save IndiConnect Settings'}
                        </button>
                    </form>
                </div>
            )}

            {/* PayMinati Tab */}
            {activeTab === 'pay_minati' && (
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">PayMinati Settings</h2>
                    </div>

                    <form onSubmit={updatePayMinatiSettings}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* PayMinati Status */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={payManitySettings.status ? 'Enable' : 'Disable'}
                                    onChange={(e) => handlePayMinatiChange('status', e.target.value === 'Enable')}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                </select>
                            </div>

                            

                            {/* Base URL */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Base URL
                                </label>
                                <input
                                    type="text"
                                    value={payManitySettings.baseUrl || ''}
                                    onChange={(e) => handlePayMinatiChange('baseUrl', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder=""
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Leave as default unless you have a different endpoint
                                </p>
                            </div>

                            {/* IV Key (Optional - from PHP defaults) */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    IV Key (Initialization Vector)
                                </label>
                                <input
                                    type="text"
                                    value={payManitySettings.ivKey || '75c90789-fd8b-4a67-92e0-3c4fecaaab8d'}
                                    onChange={(e) => handlePayMinatiChange('ivKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter IV Key"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Default: 75c90789-fd8b-4a67-92e0-3c4fecaaab8d
                                </p>
                            </div>

                            {/* Secret Key (MOST IMPORTANT) */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Secret Key *
                                </label>
                                <input
                                    type="password"
                                    value={payManitySettings.secretKey || ''}
                                    onChange={(e) => handlePayMinatiChange('secretKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter PayMinati Secret Key"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    This is the "payminati-secret-key" from PHP code's $getApiKey-&gt;data
                                </p>
                            </div>

                            {/* Webhook URL (Important for receiving payments) */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Webhook URL (Auto-generated)
                                </label>
                                <div className="bg-gray-50 p-3 rounded border border-gray-200">
                                    <code className="text-sm text-gray-600 break-all">
                                        {`${window.location.origin}/api/payment/payminati-webhook`}
                                    </code>
                                    <p className="text-xs text-gray-500 mt-1">
                                        This URL must be accessible to PayMinati's servers
                                    </p>
                                </div>
                            </div>

                            {/* Encryption Key (Optional - from PHP defaults) */}
                            {/* <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Encryption Key (AES Key)
                                </label>
                                <input
                                    type="text"
                                    value={payManitySettings.encryptionKey || 'zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE='}
                                    onChange={(e) => handlePayMinatiChange('encryptionKey', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                    placeholder="Enter AES Encryption Key (Base64)"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Default: zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE=
                                </p>
                            </div> */}

                            

                            {/* Payment Limits */}
                            <div className="border-t pt-4 md:col-span-2">
                                <h3 className="text-lg font-medium text-gray-700 mb-4">Payment Limits</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Minimum Amount (₹)
                                        </label>
                                        <input
                                            type="number"
                                            value={payManitySettings.minAmount || 1}
                                            onChange={(e) => handlePayMinatiChange('minAmount', parseInt(e.target.value) || 1)}
                                            className="w-full p-2 border border-gray-300 rounded-md"
                                            min="1"
                                            step="1"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Maximum Amount (₹)
                                        </label>
                                        <input
                                            type="number"
                                            value={payManitySettings.maxAmount || 100000}
                                            onChange={(e) => handlePayMinatiChange('maxAmount', parseInt(e.target.value) || 100000)}
                                            className="w-full p-2 border border-gray-300 rounded-md"
                                            min="10"
                                            step="10"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Info Box about removed fields */}
                            <div className="md:col-span-2 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-yellow-800">Important Note</h3>
                                        <div className="mt-2 text-sm text-yellow-700">
                                            <p>
                                                Removed unnecessary fields: <code>providerCode</code>, <code>serviceKey</code>,
                                                <code>minPayIn</code>, <code>maxPayIn</code>, <code>minPayOut</code>, <code>maxPayOut</code>
                                            </p>
                                            <p className="mt-1">
                                                PayMinati only needs <strong>Secret Key</strong> for authentication
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saving...
                                </>
                            ) : (
                                'Save PayMinati Settings'
                            )}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default PaymentGatewaySettings;














// import React, { useEffect, useState } from "react";
// import AxiosHandle from '../../utils/axiosHandle';
// import { useNavigate } from "react-router-dom";
// import Swal from "sweetalert2";

// interface DollarBazarSettings {
//     gatewayId: string;
//     name: string;
//     status: boolean;

//     // PayIn Credentials
//     payinApiKey: string;
//     payinSalt: string;
//     payinClientId: string;
//     payinBaseUrl: string;

//     // Payout Credentials
//     payoutApiKey: string;
//     payoutSalt: string;
//     payoutClientId: string;
//     payoutBaseUrl: string;

//     // Common Settings
//     minAmount: number;
//     maxAmount: number;
//     processingFee: number;
//     // REMOVE: testMode: boolean;
// }


// interface ProtonPaySettings {
//     gatewayId: string;
//     name: string;
//     status: boolean;

//     // API Credentials
//     // apiKey: string; // X-Key
//     merchantKey: string;
//     merchantCode: string;

//     // URLs
//     baseUrl: string;
//     returnUrl: string;
//     notifyUrl: string;

//     // Limits
//     minPayin: number; // Minimum payin amount in rupees
//     maxPayin: number; // Maximum payin amount in rupees

//     // Limits
//     minPayOut: number; // Minimum payOut amount in rupees
//     maxPayOut: number; // Maximum payOut amount in rupees

//     // Note: Proton Pay handles processing fee on their side
// }


// interface IndiConnectSettings {
//     gatewayId: string;
//     name: string;
//     status: boolean;

//     // API Credentials
//     serviceKey: string;
//     providerCode: string;

//     // URLs
//     baseUrl: string;

//     // Limits
//     minPayIn: number; // Minimum payin amount in rupees
//     maxPayIn: number; // Maximum payin amount in rupees

//     // Limits
//     minPayOut: number; // Minimum payOut amount in rupees
//     maxPayOut: number; // Maximum payOut amount in rupees

//     // Note: Indi Connect handles processing fee on their side
// }


// // Update your interface first
// interface PayMinatiSettings {
//     gatewayId: string;
//     name: string;
//     status: boolean;

//     // API Credentials (from PHP: $getApiKey->data)
//     secretKey: string;

//     // Encryption Keys (from PHP defaults)
//     encryptionKey: string;
//     ivKey: string;

//     // API URLs
//     baseUrl: string;
//     webhookUrl: string;

//     // Limits (in rupees)
//     minAmount: number;
//     maxAmount: number;
// }






// const PaymentGatewaySettings: React.FC = () => {
//     const [activeTab, setActiveTab] = useState<'dollar_bazar' | 'proton_pay' | 'indi_connect' | 'pay_minati'>('dollar_bazar');
//     const [loading, setLoading] = useState(false);
//     const [fetchLoading, setFetchLoading] = useState(false);
//     const navigate = useNavigate();
//     const axiosHandle = new AxiosHandle(navigate);


//     // Dollar Bazar State
//     const [dollarBazarSettings, setDollarBazarSettings] = useState<DollarBazarSettings>({
//         gatewayId: 'dollar_bazar',
//         name: 'Dollar Bazar',
//         status: false,

//         // PayIn Credentials
//         payinApiKey: '',
//         payinSalt: '',
//         payinClientId: '',
//         payinBaseUrl: '',

//         // Payout Credentials
//         payoutApiKey: '',
//         payoutSalt: '',
//         payoutClientId: '',
//         payoutBaseUrl: '',

//         // Common Settings
//         minAmount: 0,
//         maxAmount: 0,
//         processingFee: 0
//     });

//     // Proton Pay State
//     const [protonPaySettings, setProtonPaySettings] = useState<ProtonPaySettings>({
//         gatewayId: 'proton_pay',
//         name: 'Proton Pay',
//         status: false,

//         // API Credentials
//         // apiKey: '',
//         merchantKey: '',
//         merchantCode: '',

//         // URLs
//         baseUrl: 'https://api.protonpay.io',
//         returnUrl: '',
//         notifyUrl: '',

//         // Deposit Limits
//         minPayin: 0, // Default from Proton Pay
//         maxPayin: 0, // Default from Proton Pay

//         // Withdrawal Limits
//         minPayOut: 0,
//         maxPayOut: 0
//     });

//     // indiConnect State
//     const [indiConnectSettings, setIndiConnectSettings] = useState<IndiConnectSettings>({
//         gatewayId: 'indi_connect',
//         name: 'IndiConnect',
//         status: false,

//         // URLs
//         baseUrl: '',

//         // API Credentials
//         providerCode: '',
//         serviceKey: '',

//         // Deposit Limits
//         minPayIn: 0, // Default from IndiConnect
//         maxPayIn: 0, // Default from IndiConnect

//         // Withdrawal Limits
//         minPayOut: 0,
//         maxPayOut: 0
//     });

//     // Update your initial state
//     const [payManitySettings, setPayManitySettings] = useState<PayMinatiSettings>({
//         gatewayId: 'pay_minati',
//         name: 'PayMinati',
//         status: false,

//         // API Credentials
//         secretKey: '',

//         // Encryption Keys (from PHP defaults)
//         encryptionKey: 'zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE=',
//         ivKey: '75c90789-fd8b-4a67-92e0-3c4fecaaab8d',

//         // API URLs
//         baseUrl: 'https://api.payminati.com/v2/upi/payin',
//         webhookUrl: '',

//         // Limits
//         minAmount: 1,
//         maxAmount: 100000
//     });








//     // Fetch Dollar Bazar Settings
//     const fetchDollarBazarSettings = async () => {
//         try {
//             setFetchLoading(true);
//             const resp = await axiosHandle.get(
//                 'admin/get-dollar-bazar-settings',
//                 'get dollar bazar settings',
//                 '8-6'
//             );

//             if (resp && resp.success && resp.data) {
//                 setDollarBazarSettings(resp.data);
//             }
//         } catch (err: any) {
//             console.log("Error getting Dollar Bazar settings:", err);
//             if (err?.response?.status !== 404) {
//                 Swal.fire({
//                     icon: "error",
//                     title: "Error",
//                     text: "Failed to load Dollar Bazar settings",
//                 });
//             }
//         } finally {
//             setFetchLoading(false);
//         }
//     };

//     // Fetch Proton Pay Settings
//     const fetchProtonPaySettings = async () => {
//         try {
//             setFetchLoading(true);
//             const resp = await axiosHandle.get(
//                 'admin/get-proton-pay-settings',
//                 'get proton pay settings',
//                 '8-6'
//             );

//             if (resp && resp.success && resp.data) {
//                 setProtonPaySettings(resp.data);
//             }
//         } catch (err: any) {
//             console.log("Error getting Proton Pay settings:", err);
//             if (err?.response?.status !== 404) {
//                 Swal.fire({
//                     icon: "error",
//                     title: "Error",
//                     text: "Failed to load Proton Pay settings",
//                 });
//             }
//         } finally {
//             setFetchLoading(false);
//         }
//     };

//     // Fetch IndiConnect Settings
//     const fetchIndiConnectSettings = async () => {
//         try {
//             setFetchLoading(true);
//             const resp = await axiosHandle.get(
//                 'admin/get-indi-connect-settings',
//                 'get IndiConnect settings',
//                 '8-6'
//             );

//             if (resp && resp.success && resp.data) {
//                 setIndiConnectSettings(resp.data);
//             }
//         } catch (err: any) {
//             console.log("Error getting IndiConnect settings:", err);
//             if (err?.response?.status !== 404) {
//                 Swal.fire({
//                     icon: "error",
//                     title: "Error",
//                     text: "Failed to load IndiConnect settings",
//                 });
//             }
//         } finally {
//             setFetchLoading(false);
//         }
//     };

//     // Update your fetch function
//     const fetchPayMinatiSettings = async () => {
//         try {
//             setFetchLoading(true);
//             const resp = await axiosHandle.get(
//                 'admin/get-payminati-settings',
//                 'get PayMinati settings',
//                 '8-6'
//             );

//             if (resp && resp.success && resp.data) {
//                 // Transform old data to new format if needed
//                 const data = resp.data;
//                 setPayManitySettings({
//                     gatewayId: data.gatewayId || 'pay_minati',
//                     name: data.name || 'PayMinati',
//                     status: data.status || false,

//                     // Map old fields to new ones
//                     secretKey: data.secretKey || data.serviceKey || '',

//                     encryptionKey: data.encryptionKey || 'zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE=',
//                     ivKey: data.ivKey || '75c90789-fd8b-4a67-92e0-3c4fecaaab8d',

//                     baseUrl: data.baseUrl || 'https://api.payminati.com/v2/upi/payin',
//                     webhookUrl: data.webhookUrl || '',

//                     // Map old amount fields
//                     minAmount: data.minAmount || data.minPayIn || 1,
//                     maxAmount: data.maxAmount || data.maxPayIn || 100000
//                 });
//             }
//         } catch (err: any) {
//             console.log("Error getting PayMinati settings:", err);
//             if (err?.response?.status !== 404) {
//                 Swal.fire({
//                     icon: "error",
//                     title: "Error",
//                     text: "Failed to load PayMinati settings",
//                 });
//             }
//         } finally {
//             setFetchLoading(false);
//         }
//     };










//     // Update Dollar Bazar Settings
//     const updateDollarBazarSettings = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             setLoading(true);
//             const resp = await axiosHandle.post(
//                 'admin/update-dollar-bazar-settings',
//                 {
//                     ...dollarBazarSettings,
//                     accessing: '8-6'
//                 },
//                 'updating dollar bazar settings'
//             );

//             if (resp.success) {
//                 Swal.fire({
//                     toast: true,
//                     position: "top-end",
//                     icon: "success",
//                     title: "Dollar Bazar Settings Updated!",
//                     showConfirmButton: false,
//                     timer: 3000,
//                 });
//             } else {
//                 throw new Error(resp.message);
//             }
//         } catch (err: any) {
//             Swal.fire({
//                 icon: "error",
//                 title: "Error",
//                 text: err?.message || "Failed to update settings",
//             });
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Update Proton Pay Settings
//     const updateProtonPaySettings = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             setLoading(true);
//             const resp = await axiosHandle.post(
//                 'admin/update-proton-pay-settings',
//                 {
//                     ...protonPaySettings,
//                     accessing: '8-6'
//                 },
//                 'updating proton pay settings'
//             );

//             if (resp.success) {
//                 Swal.fire({
//                     toast: true,
//                     position: "top-end",
//                     icon: "success",
//                     title: "Proton Pay Settings Updated!",
//                     showConfirmButton: false,
//                     timer: 3000,
//                 });
//             } else {
//                 throw new Error(resp.message);
//             }
//         } catch (err: any) {
//             Swal.fire({
//                 icon: "error",
//                 title: "Error",
//                 text: err?.message || "Failed to update settings",
//             });
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Update IndiConnect Settings
//     const updateIndiConnectSettings = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             setLoading(true);
//             const resp = await axiosHandle.post(
//                 'admin/update-indi-connect-settings',
//                 {
//                     ...indiConnectSettings,
//                     accessing: '8-6'
//                 },
//                 'updating IndiConnect settings'
//             );

//             if (resp.success) {
//                 Swal.fire({
//                     toast: true,
//                     position: "top-end",
//                     icon: "success",
//                     title: "IndiConnect Settings Updated!",
//                     showConfirmButton: false,
//                     timer: 3000,
//                 });
//             } else {
//                 throw new Error(resp.message);
//             }
//         } catch (err: any) {
//             Swal.fire({
//                 icon: "error",
//                 title: "Error",
//                 text: err?.message || "Failed to update settings",
//             });
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Update your form submission
//     const updatePayMinatiSettings = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             setLoading(true);

//             // Auto-generate webhook URL based on current environment
//             const webhookUrl = `${window.location.origin}/api/payment/payminati-webhook`;

//             const resp = await axiosHandle.post(
//                 'admin/update-payminati-settings',
//                 {
//                     ...payManitySettings,
//                     webhookUrl: webhookUrl, // Add auto-generated webhook URL
//                     accessing: '8-6'
//                 },
//                 'updating PayMinati settings'
//             );

//             if (resp.success) {
//                 Swal.fire({
//                     toast: true,
//                     position: "top-end",
//                     icon: "success",
//                     title: "PayMinati Settings Updated!",
//                     text: `Webhook URL: ${webhookUrl}`,
//                     showConfirmButton: false,
//                     timer: 4000,
//                 });
//             } else {
//                 throw new Error(resp.message);
//             }
//         } catch (err: any) {
//             Swal.fire({
//                 icon: "error",
//                 title: "Error",
//                 text: err?.response?.data?.message || err?.message || "Failed to update settings",
//             });
//         } finally {
//             setLoading(false);
//         }
//     };







//     // Handle input changes
//     const handleDollarBazarChange = (field: keyof DollarBazarSettings, value: any) => {
//         setDollarBazarSettings(prev => ({
//             ...prev,
//             [field]: value
//         }));
//         console.log("dollarBazarSettings", dollarBazarSettings)
//     };

//     const handleProtonPayChange = (field: keyof ProtonPaySettings, value: any) => {
//         setProtonPaySettings(prev => ({
//             ...prev,
//             [field]: value
//         }));
//     };

//     const handleIndiConnectChange = (field: keyof IndiConnectSettings, value: any) => {

//         setIndiConnectSettings(prev => ({
//             ...prev,
//             [field]: value
//         }));
//         // console.log("indiconnect ", indiConnectSettings)

//     };

//     // Update your handleChange function
//     const handlePayMinatiChange = (field: keyof PayMinatiSettings, value: any) => {
//         setPayManitySettings(prev => ({
//             ...prev,
//             [field]: value
//         }));
//     };











//     // Load settings when tab changes
//     useEffect(() => {
//         if (activeTab === 'dollar_bazar') {
//             fetchDollarBazarSettings();
//         } else if (activeTab === 'proton_pay') {
//             fetchProtonPaySettings();
//         } else if (activeTab === 'indi_connect') {
//             fetchIndiConnectSettings();
//         } else {
//             fetchPayMinatiSettings();
//         }
//     }, [activeTab]);

//     if (fetchLoading) {
//         return (
//             <div className="flex justify-center items-center h-64">
//                 <div className="text-lg">Loading settings...</div>
//             </div>
//         );
//     }

//     return (
//         <div className="container mx-auto p-6">
//             <h1 className="text-2xl font-bold text-gray-800 mb-6">Payment Gateway Settings</h1>

//             {/* Tab Navigation */}
//             <div className="border-b border-gray-200 mb-6">
//                 <nav className="-mb-px flex space-x-8">
//                     <button
//                         onClick={() => setActiveTab('dollar_bazar')}
//                         className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'dollar_bazar'
//                             ? 'border-blue-500 text-blue-600'
//                             : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             }`}
//                     >
//                         Dollar Bazar
//                     </button>
//                     <button
//                         onClick={() => setActiveTab('proton_pay')}
//                         className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'proton_pay'
//                             ? 'border-blue-500 text-blue-600'
//                             : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             }`}
//                     >
//                         Proton Pay
//                     </button>
//                     <button
//                         onClick={() => setActiveTab('indi_connect')}
//                         className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'indi_connect'
//                             ? 'border-blue-500 text-blue-600'
//                             : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             }`}
//                     >
//                         IndiConnect
//                     </button>
//                     <button
//                         onClick={() => setActiveTab('pay_minati')}
//                         className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'pay_minati'
//                             ? 'border-blue-500 text-blue-600'
//                             : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             }`}
//                     >
//                         PayMinati
//                     </button>
//                 </nav>
//             </div>

//             {/* Dollar Bazar Tab */}
//             {activeTab === 'dollar_bazar' && (
//                 <div className="bg-white rounded-lg shadow p-6">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-xl font-semibold">Dollar Bazar Settings</h2>
//                     </div>

//                     <form onSubmit={updateDollarBazarSettings}>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             {/* Status */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Status
//                                 </label>
//                                 <select
//                                     value={dollarBazarSettings.status ? 'Enable' : 'Disable'}
//                                     onChange={(e) => handleDollarBazarChange('status', e.target.value === 'Enable')}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                 >
//                                     <option value="Enable">Enable</option>
//                                     <option value="Disable">Disable</option>
//                                 </select>
//                             </div>

//                             {/* PayIn Section Header */}
//                             <div className="md:col-span-2 mt-6 mb-4">
//                                 <h3 className="text-lg font-semibold border-b pb-2">PayIn Credentials (Deposit)</h3>
//                             </div>

//                             {/* PayIn Base URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     PayIn Base URL
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payinBaseUrl}
//                                     onChange={(e) => handleDollarBazarChange('payinBaseUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter PayIn Base URL"
//                                 />
//                             </div>

//                             {/* PayIn API Key */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     PayIn API Key
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payinApiKey}
//                                     onChange={(e) => handleDollarBazarChange('payinApiKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter PayIn API Key"
//                                 />
//                             </div>

//                             {/* PayIn Salt */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     PayIn Salt
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payinSalt}
//                                     onChange={(e) => handleDollarBazarChange('payinSalt', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter PayIn Salt"
//                                 />
//                             </div>

//                             {/* PayIn Client ID */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     PayIn Client ID
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payinClientId}
//                                     onChange={(e) => handleDollarBazarChange('payinClientId', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter PayIn Client ID"
//                                 />
//                             </div>


//                             {/* Payout Section Header */}
//                             <div className="md:col-span-2 mt-6 mb-4">
//                                 <h3 className="text-lg font-semibold border-b pb-2">Payout Credentials (Withdrawal)</h3>
//                             </div>

//                             {/* Payout Base URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Payout Base URL
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payoutBaseUrl}
//                                     onChange={(e) => handleDollarBazarChange('payoutBaseUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Payout Base URL"
//                                 />
//                             </div>

//                             {/* Payout API Key */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Payout API Key
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payoutApiKey}
//                                     onChange={(e) => handleDollarBazarChange('payoutApiKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Payout API Key"
//                                 />
//                             </div>

//                             {/* Payout Salt */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Payout Salt
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payoutSalt}
//                                     onChange={(e) => handleDollarBazarChange('payoutSalt', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Payout Salt"
//                                 />
//                             </div>

//                             {/* Payout Client ID */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Payout Client ID
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={dollarBazarSettings.payoutClientId}
//                                     onChange={(e) => handleDollarBazarChange('payoutClientId', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Payout Client ID"
//                                 />
//                             </div>


//                             {/* Common Settings Header */}
//                             <div className="md:col-span-2 mt-6 mb-4">
//                                 <h3 className="text-lg font-semibold border-b pb-2">Transaction Limits</h3>
//                             </div>

//                             {/* Min Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Minimum Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={dollarBazarSettings.minAmount}
//                                     onChange={(e) => handleDollarBazarChange('minAmount', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="1"
//                                 />
//                             </div>

//                             {/* Max Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Maximum Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={dollarBazarSettings.maxAmount}
//                                     onChange={(e) => handleDollarBazarChange('maxAmount', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="1"
//                                 />
//                             </div>

//                             {/* Processing Fee */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Processing Fee (%)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={dollarBazarSettings.processingFee}
//                                     onChange={(e) => handleDollarBazarChange('processingFee', parseFloat(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     step="0.1"
//                                     min="0"
//                                 />
//                             </div>
//                         </div>

//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
//                         >
//                             {loading ? 'Saving...' : 'Save Dollar Bazar Settings'}
//                         </button>
//                     </form>
//                 </div>
//             )}

//             {/* Proton Pay Tab */}
//             {activeTab === 'proton_pay' && (
//                 <div className="bg-white rounded-lg shadow p-6">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-xl font-semibold">Proton Pay Settings</h2>
//                     </div>

//                     <form onSubmit={updateProtonPaySettings}>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             {/* Status */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Status
//                                 </label>
//                                 <select
//                                     value={protonPaySettings.status ? 'Enable' : 'Disable'}
//                                     onChange={(e) => handleProtonPayChange('status', e.target.value === 'Enable')}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                 >
//                                     <option value="Enable">Enable</option>
//                                     <option value="Disable">Disable</option>
//                                 </select>
//                             </div>

//                             {/* Base URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Base URL
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={protonPaySettings.baseUrl}
//                                     onChange={(e) => handleProtonPayChange('baseUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Base URL"
//                                 />
//                             </div>

//                             {/* Merchant Code */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Merchant Code
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={protonPaySettings.merchantCode}
//                                     onChange={(e) => handleProtonPayChange('merchantCode', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Merchant Code"
//                                 />
//                             </div>

//                             {/* Merchant Key */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Merchant Key
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={protonPaySettings.merchantKey}
//                                     onChange={(e) => handleProtonPayChange('merchantKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Merchant Key"
//                                 />
//                             </div>

//                             {/* Min Payin Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Minimum Payin Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={protonPaySettings.minPayin}
//                                     onChange={(e) => handleProtonPayChange('minPayin', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="10"
//                                     step="0.01"
//                                 />
//                             </div>

//                             {/* Max Payin Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Maximum Payin Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={protonPaySettings.maxPayin}
//                                     onChange={(e) => handleProtonPayChange('maxPayin', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="10"
//                                     step="0.01"
//                                 />
//                             </div>
//                             {/* Min PayOut Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Minimum PayOut Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={protonPaySettings.minPayOut}
//                                     onChange={(e) => handleProtonPayChange('minPayOut', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="10"
//                                     step="0.01"
//                                 />
//                             </div>

//                             {/* Max PayOut Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Maximum PayOut Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={protonPaySettings.maxPayOut}
//                                     onChange={(e) => handleProtonPayChange('maxPayOut', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="10"
//                                     step="0.01"
//                                 />
//                             </div>

//                             {/* Return URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Return URL (Must be HTTPS)
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={protonPaySettings.returnUrl}
//                                     onChange={(e) => handleProtonPayChange('returnUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="https://yourdomain.com/return"
//                                 />
//                             </div>

//                             {/* Notify URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Notify URL (Must be HTTPS)
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={protonPaySettings.notifyUrl}
//                                     onChange={(e) => handleProtonPayChange('notifyUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="https://yourdomain.com/notify"
//                                 />
//                             </div>
//                         </div>

//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
//                         >
//                             {loading ? 'Saving...' : 'Save Proton Pay Settings'}
//                         </button>
//                     </form>
//                 </div>
//             )}

//             {/* IndiConnect Tab */}
//             {activeTab === 'indi_connect' && (
//                 <div className="bg-white rounded-lg shadow p-6">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-xl font-semibold">IndiConnect Settings</h2>
//                     </div>

//                     <form onSubmit={updateIndiConnectSettings}>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             {/* IndiConnect Status */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Status
//                                 </label>
//                                 <select
//                                     value={indiConnectSettings.status ? 'Enable' : 'Disable'}
//                                     onChange={(e) => handleIndiConnectChange('status', e.target.value === 'Enable')}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                 >
//                                     <option value="Enable">Enable</option>
//                                     <option value="Disable">Disable</option>
//                                 </select>
//                             </div>

//                             {/* IndiConnect Base URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Base URL
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={indiConnectSettings.baseUrl}
//                                     onChange={(e) => handleIndiConnectChange('baseUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Base URL"
//                                 />
//                             </div>

//                             {/* IndiConnect Provider Code */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Provider Code
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={indiConnectSettings.providerCode}
//                                     onChange={(e) => handleIndiConnectChange('providerCode', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Provider Code"
//                                 />
//                             </div>

//                             {/* IndiConnect Service Key */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Service Key
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={indiConnectSettings.serviceKey}
//                                     onChange={(e) => handleIndiConnectChange('serviceKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter Merchant Key"
//                                 />
//                             </div>

//                             {/* IndiConnect Min Payin Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Minimum Payin Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={indiConnectSettings.minPayIn}
//                                     onChange={(e) => handleIndiConnectChange('minPayIn', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="10"
//                                     step="1"
//                                 />
//                             </div>

//                             {/* IndiConnect Max Payin Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Maximum Payin Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={indiConnectSettings.maxPayIn}
//                                     onChange={(e) => handleIndiConnectChange('maxPayIn', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="0"
//                                     step="1"
//                                 />
//                             </div>
//                             {/* IndiConnect Min PayOut Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Minimum PayOut Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={indiConnectSettings.minPayOut}
//                                     onChange={(e) => handleIndiConnectChange('minPayOut', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="0"
//                                     step="0"
//                                 />
//                             </div>

//                             {/* IndiConnect Max PayOut Amount */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Maximum PayOut Amount (₹)
//                                 </label>
//                                 <input
//                                     type="number"
//                                     value={indiConnectSettings.maxPayOut}
//                                     onChange={(e) => handleIndiConnectChange('maxPayOut', parseInt(e.target.value))}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     min="0"
//                                     step="0"
//                                 />
//                             </div>
//                         </div>

//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md"
//                         >
//                             {loading ? 'Saving...' : 'Save IndiConnect Settings'}
//                         </button>
//                     </form>
//                 </div>
//             )}

//             {/* PayMinati Tab */}
//             {activeTab === 'pay_minati' && (
//                 <div className="bg-white rounded-lg shadow p-6">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-xl font-semibold">PayMinati Settings</h2>
//                     </div>

//                     <form onSubmit={updatePayMinatiSettings}>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             {/* PayMinati Status */}
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Status
//                                 </label>
//                                 <select
//                                     value={payManitySettings.status ? 'Enable' : 'Disable'}
//                                     onChange={(e) => handlePayMinatiChange('status', e.target.value === 'Enable')}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                 >
//                                     <option value="Enable">Enable</option>
//                                     <option value="Disable">Disable</option>
//                                 </select>
//                             </div>

//                             {/* Secret Key (MOST IMPORTANT) */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Secret Key *
//                                 </label>
//                                 <input
//                                     type="password"
//                                     value={payManitySettings.secretKey || ''}
//                                     onChange={(e) => handlePayMinatiChange('secretKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter PayMinati Secret Key"
//                                     required
//                                 />
//                                 <p className="text-xs text-gray-500 mt-1">
//                                     This is the "payminati-secret-key" from PHP code's $getApiKey-&gt;data
//                                 </p>
//                             </div>

//                             {/* Base URL */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Base URL
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={payManitySettings.baseUrl || 'https://api.payminati.com/v2/upi/payin'}
//                                     onChange={(e) => handlePayMinatiChange('baseUrl', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="https://api.payminati.com/v2/upi/payin"
//                                 />
//                                 <p className="text-xs text-gray-500 mt-1">
//                                     Leave as default unless you have a different endpoint
//                                 </p>
//                             </div>

//                             {/* Webhook URL (Important for receiving payments) */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Webhook URL (Auto-generated)
//                                 </label>
//                                 <div className="bg-gray-50 p-3 rounded border border-gray-200">
//                                     <code className="text-sm text-gray-600 break-all">
//                                         {`${window.location.origin}/api/payment/payminati-webhook`}
//                                     </code>
//                                     <p className="text-xs text-gray-500 mt-1">
//                                         This URL must be accessible to PayMinati's servers
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* Encryption Key (Optional - from PHP defaults) */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Encryption Key (AES Key)
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={payManitySettings.encryptionKey || 'zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE='}
//                                     onChange={(e) => handlePayMinatiChange('encryptionKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter AES Encryption Key (Base64)"
//                                 />
//                                 <p className="text-xs text-gray-500 mt-1">
//                                     Default: zQFjkxImXTkB4ldbLtSsv75K2/eudV7mSwo3P0FwrAE=
//                                 </p>
//                             </div>

//                             {/* IV Key (Optional - from PHP defaults) */}
//                             <div className="md:col-span-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     IV Key (Initialization Vector)
//                                 </label>
//                                 <input
//                                     type="text"
//                                     value={payManitySettings.ivKey || '75c90789-fd8b-4a67-92e0-3c4fecaaab8d'}
//                                     onChange={(e) => handlePayMinatiChange('ivKey', e.target.value)}
//                                     className="w-full p-2 border border-gray-300 rounded-md"
//                                     placeholder="Enter IV Key"
//                                 />
//                                 <p className="text-xs text-gray-500 mt-1">
//                                     Default: 75c90789-fd8b-4a67-92e0-3c4fecaaab8d
//                                 </p>
//                             </div>

//                             {/* Payment Limits */}
//                             <div className="border-t pt-4 md:col-span-2">
//                                 <h3 className="text-lg font-medium text-gray-700 mb-4">Payment Limits</h3>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                                     <div>
//                                         <label className="block text-sm font-medium text-gray-700 mb-2">
//                                             Minimum Amount (₹)
//                                         </label>
//                                         <input
//                                             type="number"
//                                             value={payManitySettings.minAmount || 1}
//                                             onChange={(e) => handlePayMinatiChange('minAmount', parseInt(e.target.value) || 1)}
//                                             className="w-full p-2 border border-gray-300 rounded-md"
//                                             min="1"
//                                             step="1"
//                                         />
//                                     </div>

//                                     <div>
//                                         <label className="block text-sm font-medium text-gray-700 mb-2">
//                                             Maximum Amount (₹)
//                                         </label>
//                                         <input
//                                             type="number"
//                                             value={payManitySettings.maxAmount || 100000}
//                                             onChange={(e) => handlePayMinatiChange('maxAmount', parseInt(e.target.value) || 100000)}
//                                             className="w-full p-2 border border-gray-300 rounded-md"
//                                             min="10"
//                                             step="10"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Info Box about removed fields */}
//                             <div className="md:col-span-2 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
//                                 <div className="flex">
//                                     <div className="flex-shrink-0">
//                                         <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
//                                             <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
//                                         </svg>
//                                     </div>
//                                     <div className="ml-3">
//                                         <h3 className="text-sm font-medium text-yellow-800">Important Note</h3>
//                                         <div className="mt-2 text-sm text-yellow-700">
//                                             <p>
//                                                 Removed unnecessary fields: <code>providerCode</code>, <code>serviceKey</code>,
//                                                 <code>minPayIn</code>, <code>maxPayIn</code>, <code>minPayOut</code>, <code>maxPayOut</code>
//                                             </p>
//                                             <p className="mt-1">
//                                                 PayMinati only needs <strong>Secret Key</strong> for authentication
//                                             </p>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>

//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2"
//                         >
//                             {loading ? (
//                                 <>
//                                     <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
//                                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                                     </svg>
//                                     Saving...
//                                 </>
//                             ) : (
//                                 'Save PayMinati Settings'
//                             )}
//                         </button>
//                     </form>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default PaymentGatewaySettings;