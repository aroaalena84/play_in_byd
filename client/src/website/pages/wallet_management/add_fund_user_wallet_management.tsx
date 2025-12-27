// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import Swal from "sweetalert2";
// import Success_top_right_message from "../../utils/success_top_right_message";

// const Add_fund_user_wallet_management: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [userList_state, setUserList_state] = useState<any[]>([]);
//   const [isDropdownOpen_state, setIsDropdownOpen_state] = useState<boolean>(false);
//   const [amount_state, setAmount_state] = useState<string>('');
//   const [errorMsg_state, setErrorMsg_state] = useState<string>('');
//   const [selectedUser_state, setSelectedUser_state] = useState<any>(null);
//   const [searchText_state, setSearchText_state] = useState<string>('');


//   // Fetch users on mount
//   const fetchUserList_handler = async () => {
//     const response = await axiosHandle.get('admin/get-send-notification-users-data', 'add fund user wallet', '6');
//     setUserList_state(response?.data || []);
//   };

//   useEffect(() => {
//     fetchUserList_handler();
//   }, []);

//   // Submit Handler
//   const submit_handler = async () => {
//     setErrorMsg_state('');

//     if (!selectedUser_state?._id) return setErrorMsg_state('Please select a user.');
//     if (!amount_state || isNaN(Number(amount_state)) || Number(amount_state) <= 0) return setErrorMsg_state('Please enter a valid amount.');

//     const result = await Swal.fire({
//       title: 'Are you sure?',
//       html: `
//         <div class="text-left text-sm">
//           <p><strong>User Name:</strong> ${selectedUser_state.user_name}</p>
//           <p><strong>Mobile:</strong> ${selectedUser_state.mobile}</p>
//           <p><strong>Amount:</strong> ₹${amount_state}</p>
//         </div>
//       `,
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonColor: '#3085d6',
//       cancelButtonColor: '#d33',
//       confirmButtonText: 'Yes, transfer it!',
//       cancelButtonText: 'Cancel'
//     });

//     if (result.isConfirmed) {
//       try {
//         const response = await axiosHandle.post(
//           'admin/add-balance-user-wallet',
//           {
//             userDB_id: selectedUser_state._id,
//             amount: amount_state,
//             accessing: 'sub_admin'
//           },
//           'add fund user wallet'
//         );

//         if (response.success) {
//           Success_top_right_message('Amount added to user wallet.');
//           setAmount_state('');
//           setSelectedUser_state(null);
//         } else {
//           Swal.fire('Failed!', response.msg || 'Transaction failed.', 'error');
//         }
//       } catch (err) {
//         Swal.fire('Error', 'Something went wrong.', 'error');
//       }
//     }
//   };

//   const filteredUsers = userList_state.filter(user =>
//     `${user.user_name} ${user.mobile}`.toLowerCase().includes(searchText_state.toLowerCase())
//   );


//   return (
//     <div>
//       <div className="mx-auto bg-white rounded-lg shadow-sm p-6 mt-8">
//         <h2 className="text-xl font-semibold text-gray-800 mb-6">
//           Add Balance In User Wallet
//         </h2>

//         <div className="flex flex-wrap md:flex-nowrap items-center space-y-5 md:space-y-0 md:space-x-10">
//           {/* User Dropdown */}
//           <div className="mb-4 w-full">
//             <label className="block text-gray-700 text-sm font-medium mb-2">User List</label>
//             <div className="relative">
//               <button
//                 type="button"
//                 onClick={() => setIsDropdownOpen_state(!isDropdownOpen_state)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left text-gray-700 focus:outline-none flex items-center justify-between"
//               >
//                 <span>
//                   {selectedUser_state?.user_name
//                     ? `${selectedUser_state.user_name} (${selectedUser_state.mobile})`
//                     : 'Select User'}
//                 </span>
//                 <svg
//                   className={`w-4 h-4 transition-transform ${isDropdownOpen_state ? "rotate-180" : ""}`}
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                 </svg>
//               </button>

//               {isDropdownOpen_state && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-72 overflow-y-auto">

//                   {/* 🔍 Search Field */}
//                   <div className="p-2">
//                     <input
//                       type="text"
//                       placeholder="Search user..."
//                       value={searchText_state}
//                       onChange={(e) => setSearchText_state(e.target.value)}
//                       className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
//                     />
//                   </div>

//                   {/* User List */}
//                   {filteredUsers.length > 0 ? (
//                     filteredUsers.map((user, i) => (
//                       <button
//                         key={i}
//                         type="button"
//                         onClick={() => {
//                           setSelectedUser_state(user);
//                           setIsDropdownOpen_state(false);
//                           setSearchText_state('');
//                           setErrorMsg_state('');
//                         }}
//                         className="w-full px-3 py-2 text-left hover:bg-gray-50 text-sm focus:outline-none"
//                       >
//                         {user.user_name} ({user.mobile})
//                       </button>
//                     ))
//                   ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">No users found.</div>
//                   )}
//                 </div>
//               )}

//             </div>
//           </div>

//           {/* Amount Input */}
//           <div className="mb-6 w-full">
//             <label className="block text-gray-700 text-sm font-medium mb-2">Amount</label>
//             <input
//               type="number"
//               value={amount_state}
//               onChange={(e) => {
//                 setAmount_state(e.target.value);
//                 setErrorMsg_state('');
//               }}
//               placeholder="Enter Amount"
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Submit Button */}
//           <button
//             type="button"
//             onClick={submit_handler}
//             className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
//           >
//             Submit
//           </button>
//         </div>

//         {/* Error Message */}
//         {errorMsg_state && (
//           <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md text-sm">
//             {errorMsg_state}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Add_fund_user_wallet_management;
