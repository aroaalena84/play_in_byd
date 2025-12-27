// import React, { useState } from "react";
// import { options } from "../../utils/otherFix_values";
// import { ChevronDown, ChevronUp, PencilLine, Trash2 } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import Pagination from "../../components/pagination";
// import Swal from "sweetalert2";
// import Success_top_right_message from "../../utils/success_top_right_message";
// import Fail_top_right_message from "../../utils/fail_top_right_message";
// import parseCustomDateTimeToInputValue from "../../utils/parseCustomDateTimeToInputValue";
// // import CustomLoader from "../../components/CustomLoader";

// type ShowEntries_state = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// }

// type CompleteDataState = {
//   data: any[],
//   recordsFiltered: number,
//   limit: number
// };

// const Notice_management: React.FC = () => {

//   const [completeData_state, setCompleteData_state] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     data: []
//   })

//   const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
//     notice_management: 1,
//   });

//   const [customLoader_state, setCustomLoader_state] = useState(false)

//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
//     start: 0,
//     length: 10,
//     searchValue: '',
//     fieldIndex: 0,
//     order: -1
//   });

//   let fetchData_obj = {
//     // firstTime_data: async (currentPage_state: number) => {
//     //   alert('notice management called')
//     //   setCustomLoader_state(false)
//     //   let response = await axiosHandle.post('admin/notice-list-grid-data', { ...showEntries_state, start: currentPage_state, accessing: '11' }, 'notice management')
//     //   setCompleteData_state(response)
//     //   setCustomLoader_state(true)
//     // },

//     update_notice_management_status: async (noticeDB_id: string) => {
//       let response = await axiosHandle.post('admin/block-data-function', { userDB_id: noticeDB_id, collectionName: 'notice', document_fieldName: 'status', accessing: '11' }, 'notice management')
//       if (response.success) {
//         setCompleteData_state((prev) => {
//           const updatedData = prev.data.map((item) => {
//             if (item._id === noticeDB_id) {
//               return {
//                 ...item,
//                 status: item.status === 1 ? 0 : 1,
//                 last_update: response.last_update
//               };
//             }
//             return item;
//           });

//           return {
//             ...prev,
//             data: updatedData,
//           };
//         });
//         setCustomLoader_state(true) //

//       }
//     },

//     add_notice_management: async () => {
//       const { value: formData } = await Swal.fire({
//         title: '<strong class="text-lg">Add Notice</strong>',
//         html: `
//           <div class="text-left space-y-4">
//             <div>
//               <label class="block text-sm font-medium text-gray-700 mb-1">Notice Title</label>
//               <input id="title_en" type="text" placeholder="Enter Notice Title"
//                 class="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
//             </div>
//             <div>
//               <label class="block text-sm font-medium text-gray-700 mb-1">Content</label>
//               <textarea id="content_en" rows="3" placeholder="Enter Content in English"
//                 class="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200"></textarea>
//             </div>
//             <div>
//               <label class="block text-sm font-medium text-gray-700 mb-1">Create At</label>
//               <input id="create_at" type="date" class="w-full border border-gray-300 rounded px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring focus:ring-blue-200" />
//             </div>

//             <div>
//               <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
//               <div class="flex gap-4">
//                 <label class="inline-flex items-center text-sm text-gray-700">
//                   <input type="radio" name="status" value="1" required class="status-radio focus:ring-blue-500" />
//                   <span class="ml-1">Active</span>
//                 </label>
//                 <label class="inline-flex items-center text-sm text-gray-700">
//                   <input type="radio" name="status" value="0" class="status-radio focus:ring-red-500" />
//                   <span class="ml-1">Inactive</span>
//                 </label>
//               </div>
//             </div>
//           </div>
//         `,
//         showCancelButton: true,
//         confirmButtonText: 'Submit',
//         focusConfirm: false,
//         customClass: {
//           popup: 'p-6 rounded-lg shadow-lg max-w-xl',
//           confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium',
//           cancelButton: 'bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded text-sm font-medium',
//         },
//         preConfirm: () => {
//           const title_en = (document.getElementById('title_en') as HTMLInputElement)?.value?.trim();
//           const content_en = (document.getElementById('content_en') as HTMLTextAreaElement)?.value?.trim();
//           const create_at = (document.getElementById('create_at') as HTMLTextAreaElement)?.value?.trim();
//           const status = (document.querySelector('input[name="status"]:checked') as HTMLInputElement)?.value;

//           if (!title_en || !content_en || !status) {
//             Swal.showValidationMessage('Please fill all fields and select status.');
//             return false;
//           }

//           const payload = {
//             notice_title: title_en,
//             notice_msg: content_en,
//             status,
//             create_at,
//             accessing: '11',
//           };

//           return payload;
//         }
//       });
//       if (formData) {
//         try {
//           const response = await axiosHandle.post('admin/add-notice', formData, 'notice management');

//           if (response.success) {
//             Success_top_right_message(response.msg);
//             setCompleteData_state((prev) => ({
//               ...prev,
//               data: [
//                 ...prev.data,
//                 {
//                   notice_title: formData.notice_title,
//                   notice_msg: formData.notice_msg,
//                   status: Number(formData.status),
//                   insert_date: response.insert_date,
//                   last_update: response.last_update,
//                   _id: response._id,
//                 },
//               ],
//             }));
//           } else {
//             Fail_top_right_message(response.msg || 'Failed to add notice');
//           }
//         } catch (error: any) {
//           console.error('Error while adding notice:', error);
//           Fail_top_right_message(error?.response?.data?.msg || 'Something went wrong');
//         }
//       }

//     },

//     update_notice_management: async (noticeDB_id: string) => {
//       const selectedNotice = completeData_state.data.find((item: any) => item._id === noticeDB_id);
//       if (!selectedNotice) {
//         return Swal.fire('Error', 'Notice data not found', 'error');
//       }
//       const { value: formData } = await Swal.fire({
//         title: '<strong class="text-lg">Update Notice</strong>',
//         html: `
//             <div class="text-left space-y-4">
//               <div>
//                 <label class="block text-sm font-medium text-gray-700 mb-1">Title (English)</label>
//                 <input id="title_en" type="text" value="${selectedNotice.notice_title}" class="block w-full border border-gray-300 rounded px-3 py-1.5 text-sm" />
//               </div>
//               <div>
//                 <label class="block text-sm font-medium text-gray-700 mb-1">Content (English)</label>
//                 <textarea id="content_en" class="block w-full border border-gray-300 rounded px-3 py-1.5 text-sm">${selectedNotice.notice_msg}</textarea>
//               </div>
//               <div>
//                 <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
//                 <div class="flex items-center space-x-4">
//                   <label class="inline-flex items-center text-sm text-gray-700">
//                     <input type="radio" name="status" value="1" ${selectedNotice.status === 1 ? 'checked' : ''} />
//                     <span class="ml-1">Active</span>
//                   </label>
//                   <label class="inline-flex items-center text-sm text-gray-700">
//                     <input type="radio" name="status" value="0" ${selectedNotice.status === 0 ? 'checked' : ''} />
//                     <span class="ml-1">Inactive</span>
//                   </label>
//                 </div>
//               </div>
//               <div>
//                 <label class="block text-sm font-medium text-gray-700 mb-1">Create Date</label>
//                 <input type="datetime-local" id="create_at" value="${parseCustomDateTimeToInputValue(selectedNotice.insert_date)}" class="block w-full border border-gray-300 rounded px-3 py-1.5 text-sm" />
//               </div>
//             </div>
//           `,
//         showCancelButton: true,
//         confirmButtonText: 'Update',
//         customClass: {
//           popup: 'p-6 rounded-lg shadow max-w-xl',
//           confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium',
//           cancelButton: 'bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded text-sm font-medium',
//         },
//         preConfirm: () => {
//           const title_en = (document.getElementById('title_en') as HTMLInputElement)?.value?.trim();
//           const content_en = (document.getElementById('content_en') as HTMLTextAreaElement)?.value?.trim();
//           const status = (document.querySelector('input[name="status"]:checked') as HTMLInputElement)?.value;
//           const create_at = (document.getElementById('create_at') as HTMLInputElement)?.value;

//           if (!title_en || !content_en || !status || !create_at) {
//             Swal.showValidationMessage('Please fill in all fields.');
//             return false;
//           }

//           return {
//             notice_title: title_en,
//             notice_msg: content_en,
//             status: parseInt(status),
//             create_at,
//           };
//         },
//       });

//       if (formData) {
//         try {
//           const payload = { ...formData, accessing: '11' };
//           const response = await axiosHandle.post(`admin/update-notice/${noticeDB_id}`, payload, 'notice management');
//           if (response.success) {
//             // ✅ Update the notice in state
//             const updatedData = completeData_state.data.map((item: any) =>
//               item._id === noticeDB_id
//                 ? {
//                   ...item,
//                   notice_title: formData.notice_title,
//                   notice_msg: formData.notice_msg,
//                   status: formData.status,
//                   last_update: response.last_update,
//                 }
//                 : item
//             );

//             setCompleteData_state(prev => ({
//               ...prev,
//               data: updatedData,
//             }));

//             Success_top_right_message(response.msg);
//           } else {
//             Swal.fire('Failed', response.msg, 'error');
//           }
//         } catch (err: any) {
//           Swal.fire('Error', err.response?.data?.msg || 'Something went wrong', 'error');
//         }
//       }
//     },

//     delete_notice_management: async (noticeDB_id: string) => {
//       const confirm = await Swal.fire({
//         title: 'Are you sure?',
//         text: 'Do you want to delete this Notice?',
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#d33',
//         cancelButtonColor: '#3085d6',
//         confirmButtonText: 'Yes, delete it!',
//         cancelButtonText: 'Cancel'
//       });

//       if (!confirm.isConfirmed) return;

//       const response = await axiosHandle.post(
//         `admin/delete-notice`,
//         { noticeDB_id, accessing: '11' },
//         'notice management'
//       );

//       if (response.success) {
//         const index = completeData_state.data.findIndex((item: any) => item._id === noticeDB_id);
//         if (index !== -1) {
//           setCompleteData_state((prev) => ({
//             ...prev,
//             data: prev.data.filter((v) => v._id !== noticeDB_id),
//           }));
//         }
//         Success_top_right_message(response.msg);
//       } else {
//         Swal.fire('Failed', response.msg, 'error');
//       }
//     }
//   }

//   const orderDir_handler = (index: number) => {
//     setShowEntries_state(prev => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index - 1
//     }));
//   };

//   // useEffect(() => {
//   //   fetchData_obj.firstTime_data(currentPage_state.notice_management)
//   // }, [showEntries_state]);

//   // useEffect(() => {
//   //   fetchData_obj.firstTime_data(currentPage_state.notice_management)
//   // }, [currentPage_state])

//   return (
//     <div className="p-6">
//       <div className="bg-white shadow-md rounded-lg p-6">
//         <div className="flex justify-between items-center mb-4">
//           <h2 className="text-lg font-semibold">Notice Management</h2>
//           <button onClick={fetchData_obj.add_notice_management} className="bg-blue-500 cursor-pointer text-white px-4 py-2 rounded hover:bg-blue-600">
//             Add Notice
//           </button>
//         </div>

//         {/* Controls */}
//         <div className="flex justify-between items-center mb-4 flex-wrap">
//           <div className="flex items-center text-sm text-gray-600 mt-4">
//             <label htmlFor="entries" className="mr-2">Show</label>
//             <select
//               id="entries"
//               className="border border-gray-300 rounded px-2 py-1"
//               onChange={(e) =>
//                 setShowEntries_state((prev) => ({
//                   ...prev,
//                   length: Number(e.target.value),
//                 }))
//               }
//             >
//               {options.map((value, index) => (
//                 <option key={index} value={value.option}>
//                   {value.option}
//                 </option>
//               ))}
//             </select>
//             <span className="ml-2">entries</span>
//           </div>

//           {/* Search box */}
//           <div className="flex items-center text-sm mt-4">
//             <label htmlFor="search" className="text-sm mr-2 text-gray-600">Search:</label>
//             <input
//               id="search"
//               type="text"
//               placeholder="Search here..."
//               className="border border-gray-300 rounded px-2 py-1"
//               onChange={(e) =>
//                 setShowEntries_state((prev) => ({
//                   ...prev,
//                   searchValue: e.target.value,
//                 }))
//               }
//             />
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full table-auto border-collapse text-sm">
//             <thead className="bg-gray-100">
//               <tr>
//                 {[
//                   "#",
//                   "Notice Title",
//                   "Content",
//                   "Create At",
//                   "Last Update",
//                   "Status",
//                   "Action",
//                 ].map((label, i) => (
//                   <th
//                     key={i}
//                     className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["#", 'Action'].includes(label) ? '' : 'cursor-pointer min-w-[120px]'
//                       }`}
//                     onClick={
//                       !["#", 'Action'].includes(label)
//                         ? () => orderDir_handler(i)
//                         : undefined
//                     }
//                   >
//                     <div className="flex items-center gap-1">
//                       {label}
//                       {!["#", 'Action'].includes(label) && (
//                         showEntries_state?.order === 1 ? (
//                           <ChevronUp size={16} />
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
//                 completeData_state.data.map((notice, index) => (
//                   <tr key={notice._id} className="hover:bg-gray-50">
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">{index + 1}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{notice.notice_title}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{notice.notice_msg}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{notice.insert_date}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">{notice.last_update}</td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                       <span
//                         className={`px-2 py-1 rounded text-xs font-semibold ${notice.status === 1 ? "text-green-600" : "text-red-600"
//                           }`}
//                       >
//                         {notice.status === 1 ? "Activate" : "Inactivate"}
//                       </span>
//                     </td>
//                     <td className="border border-gray-200 px-2.5 py-3 text-sm">
//                       <div className="flex items-center space-x-3">
//                         {/* Toggle Button */}
//                         <button
//                           className={`px-2 py-1 rounded cursor-pointer text-xs font-semibold transition duration-150 ${notice.status === 1
//                             ? "bg-red-500 text-white hover:bg-red-600"
//                             : "bg-green-600 text-white hover:bg-green-700"
//                             }`}
//                           onClick={() => fetchData_obj.update_notice_management_status(notice._id)}
//                         >
//                           {notice.status === 1 ? "Inactivate" : "Activate"}
//                         </button>

//                         {/* Edit Button */}
//                         <button
//                           onClick={() => fetchData_obj.update_notice_management(notice._id)}
//                           className="p-1 cursor-pointer rounded hover:bg-gray-200 transition"
//                           title="Edit"
//                         >
//                           <PencilLine size={16} className="text-gray-600" />
//                         </button>

//                         {/* Delete Button */}
//                         <button
//                           onClick={() => fetchData_obj.delete_notice_management(notice._id)}
//                           className="p-1 cursor-pointer rounded hover:bg-gray-200 transition"
//                           title="Delete"
//                         >
//                           <Trash2 size={16} className="text-red-600" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={7} className="text-center py-6">
//                     {/* <CustomLoader height="500px" /> */}
//                     <div className="flex items-center justify-center h-64">
//                             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                         </div>
//                   </td>
//                 </tr>
//               )}
//             </tbody>

//           </table>
//         </div>

//         {/* Pagination */}
//         {completeData_state?.recordsFiltered > completeData_state?.limit && <Pagination recordsFiltered={completeData_state?.recordsFiltered} limit={completeData_state?.limit} totalPages={(function () {
//           let length = completeData_state?.limit
//           let totalRecords = completeData_state?.recordsFiltered
//           let totalPages = Math.ceil(totalRecords / length)
//           return totalPages
//         })()} currentPage_state={currentPage_state['notice_management']} property_name='notice_management' setCurrentPage_state={setCurrentPage_state} />}
//       </div>
//     </div>
//   );
// }

// export default Notice_management;
