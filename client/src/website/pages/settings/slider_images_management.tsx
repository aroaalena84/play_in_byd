// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import AxiosHandle from '../../utils/axiosHandle';
// import Swal from 'sweetalert2';
// import Pagination from '../../components/pagination';
// import { ChevronDown, ChevronUp } from 'lucide-react';
// import { options } from '../../utils/otherFix_values';
// import Success_top_right_message from '../../utils/success_top_right_message';
// // import CustomLoader from '../../components/CustomLoader';

// type ShowEntries_state = {
//   start: number;
//   length: number;
//   searchValue: string;
//   fieldIndex: number;
//   order: number;
// }

// type SliderImage = {
//   _id: string;
//   id: number;
//   filename: string;
//   filePath?: string; // This might be constructed from the filename
//   status: number;
//   insert_date?: string;
//   display_order?: number;
// };

// type CompleteDataState = {
//   data: SliderImage[],
//   recordsFiltered: number,
//   limit: number
// };

// const SliderImagesManagement: React.FC = () => {
//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);
//   const [customLoader_state, setCustomLoader_state] = useState(false);
//   const [completeData_state, setCompleteData_state] = useState<CompleteDataState>({
//     recordsFiltered: 0,
//     limit: 10,
//     data: []
//   });
//   const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
//     slider_image_management: 1,
//   });
//   const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
//     start: 0,
//     length: 10,
//     searchValue: '',
//     fieldIndex: 0,
//     order: -1
//   });

//   const orderDir_handler = (index: number) => {
//     setShowEntries_state(prev => ({
//       ...prev,
//       order: prev.order === 1 ? -1 : 1,
//       fieldIndex: index - 1
//     }));
//   };

//   // Function to construct the full image URL
//   const getImageUrl = (filename: string) => {
//     // Adjust this path based on your server configuration
//     return `http://localhost:3001/uploads/slider-images/${filename}`;
//   };

//   const fetchData_obj = {
//     firstTime_data: async (currentPage_state: number) => {
//       setCustomLoader_state(false);
//       const response = await axiosHandle.post(
//         // 'admin/slider-images-list-grid-data', 
//         'admin/slider-images-list-grid-data', 
//         { ...showEntries_state, start: currentPage_state, accessing: '12' }, 
//         'slider images management'
//       );
//       setCompleteData_state(response);
//       setCustomLoader_state(true);
//     },
    
//     add_slider_image: async () => {
//       const { value: formValues } = await Swal.fire({
//         title: 'Add Slider Image',
//         html: `
//           <div class="text-left space-y-4 text-sm">
//             <div>
//               <label class="block font-semibold text-gray-700 mb-1">
//                 Slider Image 
//                 <span class="text-red-500 text-xs font-normal">(Only .jpeg, .jpg, .png)</span>
//               </label>
//               <input 
//                 type="file" 
//                 id="slider_image" 
//                 accept=".jpeg,.jpg,.png"
//                 class="block w-full text-sm text-gray-700 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
//               />
//             </div>

//             <div>
//               <label class="block font-semibold text-gray-700 mb-1">
//                 Display Order
//               </label>
//               <input 
//                 type="number" 
//                 id="display_order" 
//                 placeholder="Enter order"
//                 class="block w-full text-sm text-gray-700 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
//               />
//             </div>
//           </div>
//         `,
//         focusConfirm: false,
//         showCancelButton: true,
//         confirmButtonText: 'Submit',
//         preConfirm: () => {
//           const sliderImageInput = document.getElementById('slider_image') as HTMLInputElement;
//           const displayOrderInput = document.getElementById('display_order') as HTMLInputElement;
//           const sliderImage = sliderImageInput?.files?.[0];
//           const displayOrder = displayOrderInput?.value || '';

//           const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
//           const maxSize = 500 * 1024;

//           if (!sliderImage || !allowedTypes.includes(sliderImage.type)) {
//             Swal.showValidationMessage(`Please upload a valid image (.jpeg, .jpg, .png)`);
//             return false;
//           }

//           if (sliderImage.size > maxSize) {
//             Swal.showValidationMessage(`Image size must be less than 500KB`);
//             return false;
//           }

//           if (!displayOrder) {
//             Swal.showValidationMessage(`Display order is required`);
//             return false;
//           }

//           return { sliderImage, displayOrder };
//         },
//       });

//       if (formValues) {
//         const formData = new FormData();
//         formData.append('sliderImage', formValues.sliderImage);
//         formData.append('display_order', formValues.displayOrder);
//         formData.append('redirect_url', '');
//         formData.append('status', '1');

//         try {
//           const response = await axiosHandle.post(
//             'admin/add-slider-image',
//             formData,
//             'slider images management'
//           );

//           if (response.success) {
//             Swal.fire({
//               icon: 'success',
//               title: 'Success!',
//               text: 'Slider image added successfully.',
//             });
//             fetchData_obj.firstTime_data(currentPage_state.slider_image_management);
//           } else {
//             throw new Error(response.msg || 'Upload failed');
//           }
//         } catch (error: any) {
//           Swal.fire({
//             icon: 'error',
//             title: 'Error!',
//             text: error.response?.data?.msg || 'Something went wrong.',
//           });
//         }
//       }
//     },

//     update_slider_image: async (slider_imageDB_id: string) => {
//       const response = await axiosHandle.post(
//         'admin/block-data-function', 
//         { 
//           userDB_id: slider_imageDB_id, 
//           collectionName: 'slider_images', 
//           document_fieldName: 'status', 
//           accessing: '8-11' 
//         }, 
//         'slider images management'
//       );
      
//       if (response.success) {
//         setCompleteData_state((prev) => {
//           const updatedData = prev.data.map((item) => {
//             if (item._id === slider_imageDB_id) {
//               return {
//                 ...item,
//                 status: item.status === 1 ? 0 : 1,
//               };
//             }
//             return item;
//           });

//           return {
//             ...prev,
//             data: updatedData,
//           };
//         });
//       }
//     },

//     delete_slider_image: async (slider_imageDB_id: string) => {
//       const confirm = await Swal.fire({
//         title: 'Are you sure?',
//         text: 'Do you really want to delete this slider image?',
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#d33',
//         cancelButtonColor: '#3085d6',
//         confirmButtonText: 'Yes, delete it!',
//         cancelButtonText: 'Cancel'
//       });

//       if (confirm.isConfirmed) {
//         const response = await axiosHandle.post(
//           'admin/delete-slider-image',
//           { imageDB_id: slider_imageDB_id, accessing: '12' },
//           'slider images management'
//         );

//         if (response.success) {
//           setCompleteData_state((prev) => {
//             const updatedData = prev.data.filter((item) => item._id !== slider_imageDB_id);
//             return {
//               ...prev,
//               data: updatedData,
//             };
//           });
//           Success_top_right_message(response.msg);
//         } else {
//           Swal.fire({
//             icon: 'error',
//             title: 'Delete Failed',
//             text: response.msg,
//           });
//         }
//       }
//     }
//   };

//   useEffect(() => {
//     fetchData_obj.firstTime_data(currentPage_state.slider_image_management);
//   }, [showEntries_state]);

//   useEffect(() => {
//     fetchData_obj.firstTime_data(currentPage_state.slider_image_management);
//   }, [currentPage_state]);

//   return (
//     <div className="p-6 bg-white rounded shadow">
//       <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 w-full">
//         <h2 className="text-xl font-semibold text-gray-800">Slider Image Management</h2>
//         <button
//           onClick={fetchData_obj.add_slider_image}
//           className="bg-blue-600 text-white px-4 py-2 cursor-pointer rounded hover:bg-blue-700 transition text-sm w-full sm:w-auto"
//         >
//           Add Slider Image
//         </button>
//       </div>

//       {/* Controls */}
//       <div className="flex justify-between items-center mb-4 flex-wrap">
//         <div className="flex items-center text-sm text-gray-600 mt-4">
//           <label htmlFor="entries" className="mr-2">Show</label>
//           <select
//             id="entries"
//             className="border border-gray-300 rounded px-2 py-1"
//             onChange={(e) =>
//               setShowEntries_state((prev) => ({
//                 ...prev,
//                 length: Number(e.target.value),
//               }))
//             }
//           >
//             {options.map((value, index) => (
//               <option key={index} value={value.option}>
//                 {value.option}
//               </option>
//             ))}
//           </select>
//           <span className="ml-2">entries</span>
//         </div>

//         <div className="flex items-center text-sm mt-4">
//           <label htmlFor="search" className="text-sm mr-2 text-gray-600">Search:</label>
//           <input
//             id="search"
//             type="text"
//             placeholder="Search here..."
//             className="border border-gray-300 rounded px-2 py-1"
//             onChange={(e) =>
//               setShowEntries_state((prev) => ({
//                 ...prev,
//                 searchValue: e.target.value,
//               }))
//             }
//           />
//         </div>
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full table-auto border-collapse text-sm min-w-[800px]">
//           <thead>
//             <tr className="bg-gray-100">
//               {[
//                 "#",
//                 "Slider Image",
//                 "Display Order",
//                 "Creation Date",
//                 "Status",
//                 "Action",
//               ].map((label, i) => (
//                 <th
//                   key={i}
//                   className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 
//                     ${["#", "Action", "Slider Image"].includes(label) ? '' : 'cursor-pointer min-w-[120px]'}`}
//                   onClick={
//                     !["#", "Action", "Slider Image"].includes(label)
//                       ? () => orderDir_handler(i)
//                       : undefined
//                   }
//                 >
//                   <div className="flex items-center gap-1">
//                     {label}
//                     {!["#", "Action", "Slider Image"].includes(label) &&
//                       (showEntries_state?.order === 1 ? (
//                         <ChevronUp size={16} />
//                       ) : (
//                         <ChevronDown size={16} />
//                       ))}
//                   </div>
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {customLoader_state ? (
//               completeData_state.data.map((item, index) => (
//                 <tr key={item._id} className="hover:bg-gray-50">
//                   <td className="border border-gray-200 px-2.5 py-3">{index + 1}</td>
                  
//                   {/* Image */}
//                   <td className="border border-gray-200 px-2.5 py-3">
//                     <a href={getImageUrl(item.filename)} target="_blank" rel="noopener noreferrer">
//                       <img
//                         src={getImageUrl(item.filename)}
//                         alt={`Slider ${item.id}`}
//                         className="w-24 h-12 object-cover rounded mx-auto shadow"
//                       />
//                     </a>
//                   </td>

//                   {/* Display Order */}
//                   <td className="border border-gray-200 px-2.5 py-3">
//                     {item.display_order || 'N/A'}
//                   </td>

//                   {/* Creation Date */}
//                   <td className="border border-gray-200 px-2.5 py-3">
//                     {item.insert_date || 'N/A'}
//                   </td>

//                   {/* Status */}
//                   <td className="border border-gray-200 px-2.5 py-3">
//                     <span
//                       className={`px-2 py-1 rounded text-xs font-semibold  
//                         ${item.status === 1 ? 'text-green-600' : 'text-red-600'}`}
//                     >
//                       {item.status === 1 ? 'Active' : 'Inactive'}
//                     </span>
//                   </td>

//                   {/* Actions */}
//                   <td className="border border-gray-200 px-2.5 py-3 min-w-[180px]">
//                     <div className="flex items-center gap-2 flex-wrap">
//                       <button
//                         onClick={() => fetchData_obj.delete_slider_image(item._id)}
//                         className="border border-red-500 cursor-pointer text-red-500 hover:bg-red-500 hover:text-white px-2 py-1 rounded text-xs transition"
//                       >
//                         Delete
//                       </button>
//                       <button
//                         onClick={() => fetchData_obj.update_slider_image(item._id)}
//                         className={`px-2 py-1 rounded text-xs text-white transition cursor-pointer
//                           ${item.status === 0 ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'}`}
//                       >
//                         {item.status === 1 ? 'Inactivate' : 'Activate'}
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={6} className="text-center py-6">
//                   {/* <CustomLoader height="500px" /> */}
//                   <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                   </div>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       {completeData_state?.recordsFiltered > completeData_state?.limit && (
//         <Pagination 
//           recordsFiltered={completeData_state?.recordsFiltered} 
//           limit={completeData_state?.limit} 
//           totalPages={Math.ceil(completeData_state?.recordsFiltered / completeData_state?.limit)} 
//           currentPage_state={currentPage_state['slider_image_management']} 
//           property_name='slider_image_management' 
//           setCurrentPage_state={setCurrentPage_state} 
//         />
//       )}
//     </div>
//   );
// };

// export default SliderImagesManagement;