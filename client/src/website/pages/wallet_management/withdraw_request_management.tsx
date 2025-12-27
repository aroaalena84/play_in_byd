// import { useEffect, useState } from "react";
// import AxiosHandle from "../../utils/axiosHandle";
// import { Link, useNavigate } from "react-router-dom";
// import Pagination from "../../components/pagination";
// import { options } from "../../utils/otherFix_values";
// import { ChevronDown, ChevronUp, Eye } from "lucide-react";
// import Swal from "sweetalert2";
// // import CustomLoader from "../../components/CustomLoader";

// type ShowEntries_state = {
//   [key: string]: {
//     start: number;
//     length: number;
//     searchValue: string;
//     fieldIndex: number,
//     order: number,
//   }
// }

// type DataFrom_database_state = {
//   [key: string]: {
//     data: [object] | [] | [any],
//     recordsFiltered: number,
//     limit: number
//   }
// }

// const Withdraw_request_management: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
//     withdrawal_history: {
//       start: 0,
//       length: 10,
//       searchValue: '',
//       fieldIndex: 0,
//       order: -1
//     }
//   });

//   const [dataFrom_database_state, setDataFrom_database_state] = useState<DataFrom_database_state>({
//     withdrawal_history: {
//       data: [],
//       recordsFiltered: 0,
//       limit: 0
//     }
//   });

//   const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
//     withdrawal_history: 1
//   });

//   const [customLoader_state, setCustomLoader_state] = useState(false)

//   const fetchData_withdrawal_history = async (currentPage_state: number) => {
//     try {
//       setCustomLoader_state(false)
//       const withdrawal_history_data = await axiosHandle.post("admin/get-dashboard-withdraw-report-details", { ...showEntries_state.withdrawal_history, start: currentPage_state, accessing: '6' }, 'withdraw request management');
//       setDataFrom_database_state((prev) => ({ ...prev, withdrawal_history: withdrawal_history_data }))
//       setCustomLoader_state(false )
//     } catch (err) {
//       console.log('error in withdraw request management axiosHandle for withdrawal_history')
//     }
//   };

//   const orderDir_handler = (index: number, section_name: string) => {
//     setShowEntries_state(prev => ({
//       ...prev,
//       [section_name]: {
//         ...prev[section_name],
//         order: prev[section_name].order === 1 ? -1 : 1,
//         fieldIndex: index - 1
//       }
//     }));
//   };

//   const searchValue_handler = (e: any, section_name: string) => {
//     setShowEntries_state(prev => ({
//       ...prev,
//       [section_name]: {
//         ...prev[section_name],
//         searchValue: e.target.value
//       }
//     }))
//   };

//   const options_select_handler = (e: any, section_name: string) => {
//     setShowEntries_state(prev => ({
//       ...prev,
//       [section_name]: {
//         ...prev[section_name],
//         length: Number(e.target.value)
//       }
//     }));
//   };

//   const withdrawal_history_eye_view_handler = async (depositDB_id: string) => {
//     try {
//       const response = await axiosHandle.get("admin/view-withdraw-request/" + depositDB_id, 'withdraw request management', '6');

//       if (!response.success || !response.withdrawRequestData.length) {
//         return Swal.fire("No Data Found", "Withdraw request not available", "error");
//       }

//       const data = response.withdrawRequestData[0];

//       // Determine payment method
//       let paymentMethodLabel = "Unknown";
//       let extraDetails = '';

//       if (data.payment_method === 1) {
//         paymentMethodLabel = "A/c Transfer";
//         extraDetails = `
//                   <tr><td class="py-2 font-semibold">Bank Name</td><td class="py-2">${data.bank_name || 'N/A'}</td></tr>
//                   <tr><td class="py-2 font-semibold">A/C Holder Name</td><td class="py-2">${data.ac_holder_name || 'N/A'}</td></tr>
//                   <tr><td class="py-2 font-semibold">IFSC Code</td><td class="py-2">${data.ifsc_code || 'N/A'}</td></tr>
//                   <tr><td class="py-2 font-semibold">Branch Address</td><td class="py-2">${data.branch_address || 'N/A'}</td></tr>
//                   <tr><td class="py-2 font-semibold">Account Number</td><td class="py-2">${data.ac_number || 'N/A'}</td></tr>
//               `;
//       } else if (data.payment_method === 2) {
//         paymentMethodLabel = "Paytm";
//         extraDetails = `
//                   <tr><td class="py-2 font-semibold">Paytm Number</td><td class="py-2">${data.paytm_number || 'N/A'}</td></tr>
//               `;
//       } else {
//         paymentMethodLabel = "Google Pay";
//         extraDetails = `
//                   <tr><td class="py-2 font-semibold">Google Pay Number</td><td class="py-2">${data.paytm_number || 'N/A'}</td></tr>
//               `;
//       }

//       Swal.fire({
//         title: 'Withdraw Request Detail',
//         html: `
//                   <div class="text-left text-sm w-full">
//                       <table class="w-full border-separate border-spacing-y-1">
//                           <tbody>
//                               <tr class="border-t">
//                                   <td class="py-2 font-semibold w-1/4">User Name</td>
//                                   <td class="py-2 w-1/4">${data.user_name || 'N/A'}</td>
//                                   <td class="py-2 font-semibold w-1/4">Request Amount</td>
//                                   <td class="py-2 w-1/4">₹${data.amount || 'N/A'}</td>
//                               </tr>
//                               <tr class="border-t">
//                                   <td class="py-2 font-semibold">Request Number</td>
//                                   <td class="py-2">${data.tx_request_number || 'N/A'}</td>
//                                   <td class="py-2 font-semibold">Payment Method</td>
//                                   <td class="py-2">
//                                       <span class="bg-blue-100 text-blue-600 text-xs font-semibold px-3 py-1 rounded-md">
//                                           ${paymentMethodLabel}
//                                       </span>
//                                   </td>
//                               </tr>
//                               ${extraDetails}
//                               <tr class="border-t">
//                                   <td class="py-2 font-semibold">Request Date</td>
//                                   <td class="py-2">${data.insert_date}</td>
//                                   <td class="py-2 font-semibold">Request Accept Date</td>
//                                   <td class="py-2">${data.accepte_date}</td>
//                               </tr>
//                               <tr class="border-t">
//                                   <td class="py-2 font-semibold">Payment Receipt</td>
//                                   <td class="py-2 px-1">
//                                 ${data.receipt_url ? `<a href=${data.receipt_url} target="_blank" rel="noopener noreferrer">
//                                     <img src=${data.receipt_url} alt="receipt" className="h-12 rounded border" />
//                                 </a>`: 'N/A'}
//                                 </td>
//                                   <td class="py-2 font-semibold">Remark</td>
//                                   <td class="py-2">${data.remark || 'N/A'}</td>
//                               </tr>
//                           </tbody>
//                       </table>
//                   </div>
//               `,
//         showCloseButton: true,
//         showConfirmButton: false,
//         width: '900px',
//         customClass: {
//           popup: 'rounded-lg',
//         },
//       });

//     } catch (error) {
//       console.error(error);
//       Swal.fire("Error", "Something went wrong while fetching request details", "error");
//     }
//   };

//   const sectionAction_handler = (action: string, DB_id: string) => {
//     if (action === 'accept') {
//       Swal.fire({
//         title: 'Approve Withdraw Request',
//         html: `
//                 <div class="text-sm text-left space-y-4">
//                     <table class="w-full border-separate border-spacing-y-1">
//                         <tbody>
//                             <tr>
//                                 <td class="py-1 font-semibold">User Name</td>
//                                 <td class="py-1">Princеs</td>
//                                 <td class="py-1 font-semibold">Mobile</td>
//                                 <td class="py-1">1234567892</td>
//                             </tr>
//                             <tr>
//                                 <td class="py-1 font-semibold">Request Number</td>
//                                 <td class="py-1">4824260</td>
//                                 <td class="py-1 font-semibold">Request Amount</td>
//                                 <td class="py-1">1000</td>
//                             </tr>
//                         </tbody>
//                     </table>

//                     <div>
//                         <label class="font-semibold text-gray-700">
//                             Payment Receipt Image 
//                             <span class="text-red-600 text-xs">(Allow Only .jpeg, .jpg, .png)</span>
//                         </label>
//                         <input type="file" id="receiptImage" accept=".jpeg,.jpg,.png" class="w-full mt-1 p-1 border rounded text-sm" />
//                     </div>

//                     <div>
//                         <label class="font-semibold text-gray-700">Remark</label>
//                         <input type="text" id="remark" placeholder="Enter Remark" class="w-full mt-1 p-2 border rounded text-sm" />
//                     </div>
//                 </div>
//             `,
//         showCancelButton: true,
//         confirmButtonText: 'Submit',
//         cancelButtonText: 'Cancel',
//         focusConfirm: false,
//         preConfirm: () => {
//           const fileInput = document.getElementById('receiptImage') as HTMLInputElement;
//           const remarkInput = (document.getElementById('remark') as HTMLInputElement)?.value || '';

//           const file = fileInput?.files?.[0];
//           if (!file) {
//             Swal.showValidationMessage('Please select a payment receipt image.');
//             return false;
//           }

//           const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
//           if (!allowedTypes.includes(file.type)) {
//             Swal.showValidationMessage('Only .jpeg, .jpg, .png files are allowed.');
//             return false;
//           }

//           return {
//             file,
//             remark: remarkInput.trim(),
//           };
//         },
//         customClass: {
//           popup: 'rounded-lg',
//         },
//         width: '600px',
//       }).then(async (result) => {
//         if (result.isConfirmed) {
//           const { file, remark } = result.value || {};

//           // Basic validation
//           if (!file || !remark?.trim()) {
//             return Swal.fire("Error", "Both remark and a valid image file are required.", "error");
//           }

//           const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
//           if (!allowedTypes.includes(file.type)) {
//             return Swal.fire("Invalid File", "Only .jpeg, .jpg, .png files are allowed.", "warning");
//           }

//           try {
//             const formData = new FormData();
//             formData.append('file', file);
//             formData.append('remark', remark);
//             formData.append('withdraw_reqDB_id', DB_id);
//             formData.append('accessing', '6');

//             // Optional: Show loading
//             Swal.fire({
//               title: "Processing...",
//               text: "Please wait while we approve the request.",
//               allowOutsideClick: false,
//               didOpen: () => Swal.showLoading(),
//             });

//             const response = await axiosHandle.post(
//               "admin/approve-withdraw-request",
//               formData,
//               'withdraw request management'
//             );

//             if (response.success) {
//               Swal.fire('Approved ✅', 'The withdrawal request has been approved successfully.', 'success');
//               fetchData_withdrawal_history(currentPage_state.withdrawal_history)
//             } else {
//               Swal.fire("Failed", response.msg || "Approval failed.", "error");
//             }

//           } catch (error) {
//             console.error("Approval Error:", error);
//             Swal.fire("Error", "Something went wrong while approving the request.", "error");
//           }
//         }
//       });
//     } else if (action === 'reject') {
//       Swal.fire({
//         title: 'Reject Withdraw Request',
//         html: `
//             <div class="text-left text-sm mt-2 space-y-2">
//                 <label class="font-semibold text-gray-700">Remark</label>
//                 <input 
//                     type="text" 
//                     id="reject_remark" 
//                     placeholder="Enter Remark"
//                     class="w-full mt-1 p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring focus:border-blue-400"
//                 />
//             </div>
//         `,
//         showCancelButton: true,
//         confirmButtonText: 'Submit',
//         cancelButtonText: 'Cancel',
//         focusConfirm: false,
//         preConfirm: () => {
//           const remark = (document.getElementById('reject_remark') as HTMLInputElement)?.value.trim();
//           if (!remark) {
//             Swal.showValidationMessage('Please enter a remark.');
//             return false;
//           }
//           return { remark };
//         },
//         customClass: {
//           popup: 'rounded-lg',
//           confirmButton: 'bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded mt-4 cursor-pointer',
//           cancelButton: 'bg-gray-300 text-gray-800 px-4 py-2 rounded mt-4 ml-2 cursor-pointer',
//         },
//         buttonsStyling: false,
//         width: '500px',
//       }).then(async (result) => {
//         if (result.isConfirmed && result.value) {
//           try {
//             const response = await axiosHandle.post(
//               "admin/reject-withdraw-request",
//               {
//                 withdraw_reqDB_id: DB_id,
//                 remark: result.value.remark,
//                 accessing: '6'
//               },
//               'withdraw request management'
//             );

//             if (response.success) {
//               Swal.fire('Rejected ✅', 'The withdrawal request has been rejected successfully.', 'success');
//               fetchData_withdrawal_history(currentPage_state.withdrawal_history);
//             } else {
//               Swal.fire("Failed ❌", response.msg || "Rejection failed.", "error");
//             }
//           } catch (error) {
//             console.error('Reject Error:', error);
//             Swal.fire("Error", "Something went wrong while rejecting the request.", "error");
//           }
//         }
//       });
//     }

//   }


//   useEffect(() => {
//     fetchData_withdrawal_history(currentPage_state.user_management)
//   }, [showEntries_state]);

//   useEffect(() => {
//     fetchData_withdrawal_history(currentPage_state.user_management)
//   }, [currentPage_state])


//   return (
//     <div className="bg-white rounded-xl shadow-sm mt-6">
//       <div className="p-4 sm:p-6">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4 sm:mb-6">
//           Withdrawal
//         </h2>

//         {/* Controls */}
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
//           <div className="flex items-center gap-2">
//             <span className="text-sm text-gray-600">Show</span>
//             <select
//               className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               value={showEntries_state.withdrawal_history.length}
//               onChange={(e) => options_select_handler(e, "withdrawal_history")}
//             >
//               {
//                 options.map((v, i) => <option key={i} value={v.option}>{v.option}</option>)
//               }
//             </select>
//             <span className="text-sm text-gray-600">entries</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <span className="text-sm text-gray-600">Search:</span>
//             <input
//               type="text"
//               className="border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               value={showEntries_state.withdrawal_history.searchValue}
//               onChange={(e) => searchValue_handler(e, "withdrawal_history")}
//               placeholder="Search user..."
//             />
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full border-collapse">
//             <thead>
//               <tr className="bg-gray-100">
//                 {[
//                   "#",
//                   "User Name",
//                   "Amount",
//                   "Request No.",
//                   "payment_method",
//                   "Remark",
//                   "Payment Receipt",
//                   "Withdraw Type",
//                   "Date",
//                   "Status",
//                   "View",
//                   "Action",
//                 ].map((label, i) => (
//                   <th
//                     key={i}
//                     className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${(label === '#' || label === 'View' || label === 'Action') ? '' : 'cursor-pointer'}`}
//                     onClick={
//                       (label !== "#" && label !== "Status" && label !== "Transfer" && label !== 'Action')
//                         ? () => orderDir_handler(i, 'withdrawal_history')
//                         : undefined
//                     }
//                   >
//                     <div className="flex items-center gap-1">
//                       {label}{" "}
//                       {(label !== "#" && label !== "Status" && label !== "Transfer" && label !== 'Action') && (
//                         showEntries_state?.withdrawal_history.order === 1 ? (<ChevronUp size={16} />
//                         ) : (
//                           <ChevronDown size={16} />
//                         )
//                       )}
//                     </div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {customLoader_state ? (
//                 dataFrom_database_state.withdrawal_history.data.map((user, index) => (
//                   <tr key={user._id} className="hover:bg-gray-50">
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">{index + 1}</td>
//                     <td className="border min-w-48 border-gray-200 px-2.5 py-3 text-sm text-blue-600 font-medium">
//                       <Link to={`/dashboard/view-user/${user.userDB_id}`} className="hover:underline">
//                         {user.user_name}
//                       </Link>
//                     </td>
//                     <td className="border select-text border-gray-200 px-2.5 py-3 text-sm">
//                       {user.request_status === 0 && Number(user.amount || 0) > Number(user.wallet_balance || 0) && (
//                         <p className="text-red-600 bg-red-50 border border-red-300 rounded-md px-2 text-[9px] mb-1 font-semibold w-fit">
//                           - ₹{(Number(user.amount) - Number(user.wallet_balance)).toFixed(2)}
//                         </p>
//                       )}
//                       <p>₹{Number(user.amount || 0).toFixed(2)}</p>
//                     </td>
//                     <td className="border select-text border-gray-200 px-2.5 py-3 text-sm">{user.tx_request_number}</td>
//                     <td className="border select-text min-w-44 border-gray-200 px-2.5 py-3 text-sm">{user.payment_method}</td>
//                     <td className="border select-text min-w-44 border-gray-200 px-2.5 py-3 text-sm">{user?.remark ? user?.remark : '-'}</td>
//                     <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3 text-sm">
//                       {user.receipt_url ? (
//                         <a href={user.receipt_url} target="_blank" rel="noopener noreferrer">
//                           <img src={user.receipt_url} alt="receipt" className="h-12 rounded border" />
//                         </a>
//                       ) : (
//                         "-"
//                       )}
//                     </td>
//                     <td className="select-text border min-w-48 border-gray-200 px-2.5 py-3 text-sm">{user.withdraw_type === 0 ? 'Manual' : 'Auto'}</td>
//                     <td className="border select-text min-w-44 border-gray-200 px-2.5 py-3 text-sm">{user.insert_date}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                       {user.fund_status === 0 && (
//                         <span className="text-indigo-600 font-bold px-2 py-1 rounded text-xs">Pending</span>
//                       )}
//                       {user.fund_status === 1 && (
//                         <span className="text-green-600 font-bold px-2 py-1 rounded text-xs">Accepted</span>
//                       )}
//                       {user.fund_status === 2 && (
//                         <span className="text-red-600 font-bold px-2 py-1 rounded text-xs">Rejected</span>
//                       )}
//                     </td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                       <button onClick={() => withdrawal_history_eye_view_handler(user._id)} className="text-blue-500 cursor-pointer hover:text-blue-700">
//                         <Eye size={16} />
//                       </button>
//                     </td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                       <div className="flex space-x-2">
//                         <button
//                           disabled={user.isAction === 0 || user.withdraw_type === 1 || Number(user.request_amount || 0) > Number(user.wallet_balance || 0)}
//                           onClick={() => sectionAction_handler('accept', user._id)}
//                           className={`border px-2 py-1 rounded text-xs ${user.isAction === 0 || user.withdraw_type === 1 || Number(user.request_amount || 0) > Number(user.wallet_balance || 0)
//                             ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed'
//                             : 'border-green-500 text-green-500 hover:bg-green-100 cursor-pointer'
//                             }`}
//                         >
//                           Accept
//                         </button>
//                         <button
//                           disabled={user.isAction === 0 || user.withdraw_type === 1}
//                           onClick={() => sectionAction_handler('reject', user._id)}
//                           className={`border px-2 py-1 rounded text-xs ${user.isAction === 0 || user.withdraw_type === 1
//                             ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed'
//                             : 'border-yellow-500 text-yellow-500 hover:bg-yellow-100 cursor-pointer'
//                             }`}
//                         >
//                           Reject
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={10} className="text-center py-6">
//                     {/* <CustomLoader height="500px" /> */}
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                   </div>
//                   </td>
//                 </tr>
//               )}
//             </tbody>

//           </table>
//         </div>

//         {/* Pagination */}
//         {dataFrom_database_state?.withdrawal_history?.recordsFiltered > dataFrom_database_state?.withdrawal_history?.limit && <Pagination recordsFiltered={dataFrom_database_state?.withdrawal_history?.recordsFiltered} limit={dataFrom_database_state?.withdrawal_history?.limit} totalPages={(function () {
//           const length = dataFrom_database_state?.withdrawal_history?.limit
//           const totalRecords = dataFrom_database_state?.withdrawal_history?.recordsFiltered
//           const totalPages = Math.ceil(totalRecords / length)
//           return totalPages
//         })()} currentPage_state={currentPage_state.withdrawal_history} property_name="withdrawal_history" setCurrentPage_state={setCurrentPage_state} />}
//       </div>
//     </div>
//   )
// }

// export default Withdraw_request_management
