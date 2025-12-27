import React, { useState } from 'react';
import AxiosHandle from '../utils/axiosHandle';
import Swal from 'sweetalert2';

const Deposit = () => {
    const [amount, setAmount] = useState('');
    const [payerVpa, setPayerVpa] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerMobile, setCustomerMobile] = useState('');
    const [loading, setLoading] = useState(false);
    const [transaction, setTransaction] = useState(null);

    const handleDeposit = async (e) => {
        e.preventDefault();
        
        if (!amount || amount < 100) {
            Swal.fire('Error', 'Minimum deposit amount is ₹100', 'error');
            return;
        }

        if (!payerVpa) {
            Swal.fire('Error', 'Please enter your UPI ID', 'error');
            return;
        }

        setLoading(true);

        try {
            const response = await AxiosHandle.post('/user/process-deposit', {
                amount: parseFloat(amount),
                payerVpa: payerVpa,
                customerEmail: customerEmail,
                customerMobile: customerMobile
            }, 'Processing deposit');

            if (response.success) {
                setTransaction(response.data);
                
                // Open UPI app or show instructions
                if (response.data.paymentUrl) {
                    window.location.href = response.data.paymentUrl;
                    // Or show instructions for UPI app
                    Swal.fire({
                        title: 'Complete Payment',
                        html: `
                            <p>Please complete the payment in your UPI app</p>
                            <p>Transaction ID: ${response.data.transactionId}</p>
                            <p>Amount: ₹${amount}</p>
                            <p>We will notify you when payment is confirmed</p>
                        `,
                        icon: 'info'
                    });
                }
            } else {
                Swal.fire('Error', response.message, 'error');
            }
        } catch (error) {
            console.error('Deposit error:', error);
            Swal.fire('Error', 'Deposit failed. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const checkStatus = async () => {
        if (!transaction) return;

        try {
            const response = await AxiosHandle.get(`/user/check-deposit-status/${transaction.transactionId}`);
            
            if (response.success) {
                if (response.data.status === 'success') {
                    Swal.fire('Success', 'Payment completed successfully!', 'success');
                    setTransaction(null);
                } else if (response.data.status === 'failed') {
                    Swal.fire('Failed', 'Payment failed. Please try again.', 'error');
                    setTransaction(null);
                } else {
                    Swal.fire('Pending', 'Payment is still processing...', 'info');
                }
            }
        } catch (error) {
            console.error('Status check error:', error);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6">Add Funds</h2>
            
            <form onSubmit={handleDeposit}>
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
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        UPI ID
                    </label>
                    <input
                        type="text"
                        value={payerVpa}
                        onChange={(e) => setPayerVpa(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="yourname@upi"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email (Optional)
                    </label>
                    <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="your@email.com"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mobile Number (Optional)
                    </label>
                    <input
                        type="tel"
                        value={customerMobile}
                        onChange={(e) => setCustomerMobile(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        placeholder="9876543210"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-md disabled:bg-blue-300"
                >
                    {loading ? 'Processing...' : 'Proceed to Pay'}
                </button>
            </form>

            {transaction && (
                <div className="mt-6 p-4 bg-gray-50 rounded-md">
                    <h3 className="font-semibold mb-2">Transaction Details</h3>
                    <p>ID: {transaction.transactionId}</p>
                    <p>Status: Pending</p>
                    <button
                        onClick={checkStatus}
                        className="mt-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
                    >
                        Check Status
                    </button>
                </div>
            )}
        </div>
    );
};

export default Deposit;