import React, { useState, useEffect } from 'react';
import AxiosHandle from '../utils/axiosHandle';
import Swal from 'sweetalert2';

const Withdrawal = () => {
    const [amount, setAmount] = useState('');
    const [bankAccount, setBankAccount] = useState('');
    const [ifscCode, setIfscCode] = useState('');
    const [accountHolderName, setAccountHolderName] = useState('');
    const [loading, setLoading] = useState(false);
    const [walletBalance, setWalletBalance] = useState(0);

    useEffect(() => {
        fetchWalletBalance();
    }, []);

    const fetchWalletBalance = async () => {
        try {
            // API to get wallet balance
            const response = await AxiosHandle.get('/user/wallet-balance');
            if (response.success) {
                setWalletBalance(response.data.balance);
            }
        } catch (error) {
            console.error('Balance fetch error:', error);
        }
    };

    const handleWithdrawal = async (e) => {
        e.preventDefault();
        
        if (!amount || amount < 100) {
            Swal.fire('Error', 'Minimum withdrawal amount is ₹100', 'error');
            return;
        }

        if (amount > walletBalance) {
            Swal.fire('Error', 'Insufficient balance', 'error');
            return;
        }

        if (!bankAccount || !ifscCode || !accountHolderName) {
            Swal.fire('Error', 'Please fill all bank details', 'error');
            return;
        }

        setLoading(true);

        try {
            const response = await AxiosHandle.post('/user/request-withdrawal', {
                amount: parseFloat(amount),
                bankAccount: bankAccount,
                ifscCode: ifscCode,
                accountHolderName: accountHolderName
            }, 'Processing withdrawal request');

            if (response.success) {
                Swal.fire('Success', 'Withdrawal request submitted successfully! It will be processed after admin approval.', 'success');
                setAmount('');
                fetchWalletBalance(); // Refresh balance
            } else {
                Swal.fire('Error', response.message, 'error');
            }
        } catch (error) {
            console.error('Withdrawal error:', error);
            Swal.fire('Error', 'Withdrawal request failed. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6">Withdraw Funds</h2>
            
            <div className="mb-4 p-4 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-700">Available Balance: ₹{walletBalance}</p>
            </div>
            
            <form onSubmit={handleWithdrawal}>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amount (₹)
                    </label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="Enter amount"
                        min="100"
                        max={walletBalance}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Holder Name
                    </label>
                    <input
                        type="text"
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderName(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="Enter account holder name"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bank Account Number
                    </label>
                    <input
                        type="text"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="Enter bank account number"
                        required
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        IFSC Code
                    </label>
                    <input
                        type="text"
                        value={ifscCode}
                        onChange={(e) => setIfscCode(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="Enter IFSC code"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-md disabled:bg-green-300"
                >
                    {loading ? 'Processing...' : 'Request Withdrawal'}
                </button>
            </form>

            <div className="mt-6 p-4 bg-yellow-50 rounded-md">
                <h3 className="font-semibold text-yellow-800 mb-2">Important Notes:</h3>
                <ul className="text-sm text-yellow-700 list-disc list-inside">
                    <li>Withdrawal requests require admin approval</li>
                    <li>Amount will be deducted immediately and processed within 24 hours</li>
                    <li>If withdrawal fails, amount will be refunded to your wallet</li>
                    <li>Minimum withdrawal amount: ₹100</li>
                </ul>
            </div>
        </div>
    );
};

export default Withdrawal;