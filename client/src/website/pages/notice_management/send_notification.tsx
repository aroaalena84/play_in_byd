// Not using

// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import AxiosHandle from "../../utils/axiosHandle";
// import Success_top_right_message from "../../utils/success_top_right_message";
// import Fail_top_right_message from "../../utils/fail_top_right_message";

// function Send_notification() {
//   const [form, setForm] = useState({
//     user: "",
//     title_en: "",
//     content_en: "",
//   });

//   const [errors, setErrors] = useState({
//     users: "",
//     title_en: "",
//     content_en: "",
//   });


//   const navigate = useNavigate();
//   const axiosHandle = new AxiosHandle(navigate);

//   interface UserData {
//     [key: string]: string | number;
//   }
//   const [completeData_state, setCompleteData_state] = useState<UserData[]>([])

//   let fetchData_obj = {
//     firstTime_data: async () => {
//       let response = await axiosHandle.get('admin/get-send-notification-users-data', 'send notification', '11')
//       setCompleteData_state(response?.data)
//     },

//     sendNotification: async (formData: object) => {
//       try {
//         const response = await axiosHandle.post(
//           'admin/send-notification',
//           { ...formData, accessing: '11' },
//           'send notification'
//         );

//         if (response?.success) {
//           Success_top_right_message(response.msg || "Notification sent successfully.");
//         } else {
//           Fail_top_right_message(response?.msg || "Failed to send notification.");
//         }
//       } catch (error: any) {
//         console.error("Notification Error:", error);
//         Fail_top_right_message(error?.response?.data?.msg || "Something went wrong while sending the notification.");
//       }
//     }

//   }

//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
//   ) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     const newErrors = {
//       users: form.user ? "" : "Please select a user",
//       title_en: form.title_en.trim() ? "" : "Title is required",
//       content_en: form.content_en.trim() ? "" : "Content is required",
//     };

//     setErrors(newErrors);

//     // If any error exists, do not submit
//     if (Object.values(newErrors).some((msg) => msg)) return;
//     fetchData_obj.sendNotification(form)
//   };

//   useEffect(() => {
//     fetchData_obj.firstTime_data()
//   }, [])

//   return (
//     <div className="flex justify-center items-center p-6">
//       <form
//         onSubmit={handleSubmit}
//         className="bg-white p-6 rounded-lg shadow-md w-full max-w-xl"
//       >
//         <h2 className="text-lg font-semibold mb-4">Send Notification ttt</h2>

//         <div className="mb-4">
//           <label className="block mb-1 font-medium text-sm">User List</label>
//           <select
//             name="user"
//             value={form.user}
//             onChange={handleChange}
//             className="w-full border rounded px-3 py-2 text-sm"
//           >
//             <option value="" disabled hidden>Select User</option>
//             <option value="all">All Users</option>
//             {completeData_state.map((v, i) => (
//               <option key={i} value={`${v.user_name}(${v.mobile})`}>
//                 {`${v.user_name} ( ${v.mobile} )`}
//               </option>
//             ))}
//           </select>
//           {errors.users && <p className="text-red-500 text-xs mt-1">{errors.users}</p>}
//         </div>

//         <div className="mb-4">
//           <label className="block mb-1 font-medium text-sm">Notice Title</label>
//           <input
//             type="text"
//             name="title_en"
//             value={form.title_en}
//             onChange={handleChange}
//             className="w-full border rounded px-3 py-2 text-sm"
//             placeholder="Enter Title"
//           />
//           {errors.title_en && <p className="text-red-500 text-xs mt-1">{errors.title_en}</p>}
//         </div>

//         <div className="mb-4">
//           <label className="block mb-1 font-medium text-sm">Notification Content</label>
//           <textarea
//             name="content_en"
//             value={form.content_en}
//             onChange={handleChange}
//             className="w-full border rounded px-3 py-2 text-sm"
//             rows={4}
//           ></textarea>
//           {errors.content_en && <p className="text-red-500 text-xs mt-1">{errors.content_en}</p>}
//         </div>

//         <button
//           type="submit"
//           className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 text-sm cursor-pointer"
//         >
//           Submit
//         </button>
//       </form>
//     </div>
//   );
// }

// export default Send_notification;
