// import { useState } from "react";
// import { Trash } from "lucide-react";

// interface Notification {
//   id: number;
//   title: string;
//   message: string;
//   createdAt: string;
// }

// const BellNotifications: React.FC = () => {
//   const [data, setData] = useState<Notification[]>([
//     {
//       id: 1,
//       title: "DIWALI HOLIDAYS",
//       message: "Markets will be closed for 7 days due to Diwali holidays",
//       createdAt: "29-11-2024 12:33 PM",
//     },
//     {
//       id: 2,
//       title: "EXAMPLE NOTIFICATION",
//       message: "You can add any notification with content from admin panel",
//       createdAt: "29-11-2024 12:33 PM",
//     },
//     {
//       id: 3,
//       title: "KALYAN TIME CHANGE",
//       message: "Kalyan time has been updated, check timings in app.",
//       createdAt: "29-11-2024 12:32 PM",
//     },
//   ]);
//   const [loading, setLoading] = useState(true);
//   const handleDelete = (id: number) => {
//     setData((prev) => prev.filter((d) => d.id !== id));
//   };

//   return (
//     <div className="bg-white rounded-xl shadow-sm mt-6">
//       <div className="p-4 sm:p-6">
//         <div className="flex justify-between items-center mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">
//             Bell Notifications
//           </h2>
//           <button className="bg-blue-500 text-white px-4 py-1 rounded">
//             Add Notification
//           </button>
//         </div>

//         <div className="overflow-x-auto">
//           <table className="w-full border-collapse text-sm">
//             <thead>
//               <tr className="bg-gray-100">
//                 {["ID", "Title", "Notification", "Created at", "Action"].map(
//                   (h) => (
//                     <th
//                       key={h}
//                       className="border border-gray-300 px-3 py-2 text-left font-medium text-gray-700"
//                     >
//                       {h}
//                     </th>
//                   )
//                 )}
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 data.length > 0 ? (
//                   data.map((n) => (
//                     <tr key={n.id} className="hover:bg-gray-50">
//                       <td className="border px-3 py-2">{n.id}</td>
//                       <td className="border px-3 py-2">{n.title}</td>
//                       <td className="border px-3 py-2">{n.message}</td>
//                       <td className="border px-3 py-2">{n.createdAt}</td>
//                       <td className="border px-3 py-2">
//                         <button
//                           onClick={() => handleDelete(n.id)}
//                           className="bg-red-500 text-white p-1 rounded hover:bg-red-600"
//                         >
//                           <Trash size={16} />
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan={5} className="text-center py-6 text-gray-500">
//                       No notifications available
//                     </td>
//                   </tr>
//                 )
//               ) : (
//                 <tr>
//                   <td colSpan={12} className="text-center py-6">
//                     <div className="flex items-center justify-center h-64">
//                       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//                     </div>
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BellNotifications;

import { useEffect, useState } from "react";
import { Trash, X } from "lucide-react";
import axios from "axios";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";

interface Notification {
  _id: number;
  notice_title: string;
  notice_msg: string;
  insert_date: string;
}

// dummy data
// [
//     {
//       id: 1,
//       title: "DIWALI HOLIDAYS",
//       message: "Markets will be closed for 7 days due to Diwali holidays",
//       createdAt: "29-11-2024 12:33 PM",
//     },
//     {
//       id: 2,
//       title: "EXAMPLE NOTIFICATION",
//       message: "You can add any notification with content from admin panel",
//       createdAt: "29-11-2024 12:33 PM",
//     },
//     {
//       id: 3,
//       title: "KALYAN TIME CHANGE",
//       message: "Kalyan time has been updated, check timings in app.",
//       createdAt: "29-11-2024 12:32 PM",
//     },
//   ]
const BellNotices: React.FC = () => {
  const [data, setData] = useState<Notification[]>([]);
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);
  // NOTE: preserving your original loading behavior
  const [loading] = useState(true);

  // Modal state
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ title?: string; message?: string }>(
    {}
  );

  const handleDelete = async (id: number) => {
    // setData((prev) => prev.filter((d) => d.id !== id));
    try {
      const response = await axiosHandle.post(
        "admin/delete-notice",
        { noticeDB_id: id, accessing: "9-1" },
        "delete notice"
      );
      if (response.success) {
        console.log(response.msg);
        getNotifications();
      }
    } catch (err) {
      console.log("failed to delete-", err);
    }
  };

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setErrors({});
  };

  const formatNow = () => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    const hh = String(h).padStart(2, "0");
    return `${dd}-${mm}-${yyyy} ${hh}:${m} ${ampm}`;
  };

  // const validate = () => {
  //   const e: { title?: string; message?: string } = {};
  //   if (!title.trim()) e.title = "Title is required";
  //   if (!message.trim()) e.message = "Message is required";
  //   setErrors(e);
  //   return Object.keys(e).length === 0;
  // };

  const getNotifications = async () => {
    // alert("get notice called")
    try {
      const payload = {
        accessing: "9-1",
      };
      const resp = await axiosHandle.post(
        "admin/bell-notification-list",
        payload,
        "list notice data"
      );
      //  console.log("resposnse -",resp)
      if (resp && resp.data) {
        console.log("ddata -", resp.data);
        setData(resp.data);
      }
    } catch (err) { }
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const t = title.trim();
    const m = message.trim();

    // simple required validation
    const errs: { title?: string; message?: string } = {};
    if (!t) errs.title = "Title is required";
    if (!m) errs.message = "Message is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      const payload = {
        notice_title: t,
        notice_msg: m,
        acccessing: "9-2",
        // status: 1, // default active (adjust if needed)
        // create_at: new Date().toISOString(), // backend will parse to IST
      };

      const { data: resp } = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}admin/add-bell-notification`,
        payload,
        { withCredentials: true }
      );

      if (resp?.success) {
        // NOTE: If you want to store Mongo _id, update your Notification type accordingly.
        const newItem = {
          id: Date.now(), // or use resp._id and change your type
          notice_title: resp?.notice_title,
          notice_msg: resp?.notice_msg,
          insert_date: resp.insert_date ?? formatNow(),
        };

        setData((prev) => [newItem as any, ...prev]);
        setIsOpen(false);
        resetForm();
        getNotifications()
      } else {
        console.error(resp?.msg || "Failed to add notice");
      }
    } catch (error: any) {
      console.error(
        error?.response?.data?.msg || error.message || "Request failed"
      );
    }
  };

  const handleOpen = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleCancel = () => {
    setIsOpen(false);
    resetForm();
  };

  useEffect(() => {
    getNotifications();
  }, []);

  useEffect(() => {
    console.log("Data", data);
  }, [data]);

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Bell Notices</h2>
          <button
            onClick={handleOpen}
            className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
          >
            Add Notice
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {["ID", "Title", "Description", "Created at", "Action"].map(
                  (h) => (
                    <th
                      key={h}
                      className="border border-gray-300 px-3 py-2 text-left font-medium text-gray-700"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                data.length > 0 ? (
                  data.map((n, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="border px-3 py-2">{idx + 1}</td>
                      <td className="border px-3 py-2">{n.notice_title}</td>
                      <td className="border px-3 py-2">{n.notice_msg}</td>
                      <td className="border px-3 py-2">{n.insert_date}</td>
                      <td className="border px-3 py-2">
                        {/* <button
                          onClick={() => handleDelete(n._id)}
                          className="bg-red-500 text-white p-1 rounded hover:bg-red-600"
                          aria-label={`Delete notification ${idx}`}
                        >
                          <Trash size={16} />
                        </button> */}
                        <button
                          onClick={() => {
                            const confirmed = window.confirm("Are you sure you want to delete this notification?");
                            if (confirmed) {
                              handleDelete(n._id);
                            }
                          }}
                          className="bg-red-500 text-white p-1 rounded hover:bg-red-600 transition"
                          aria-label={`Delete notification ${idx}`}
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-gray-500">
                      No notice available
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={12} className="text-center py-6">
                    <div className="flex items-center justify-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={handleCancel}
          />

          {/* Dialog */}
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                Add Notice
              </h3>
              <button
                onClick={handleCancel}
                className="p-1 rounded hover:bg-gray-100"
                aria-label="Close"
              >
                <X size={18} />

              </button>
            </div>

            {/* Body / Form */}
            <form onSubmit={handleAddSubmit} className="p-5">
              <div className="text-left space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notice Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Notice Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200"
                  />
                  {errors.title && (
                    <p className="text-xs text-red-600 mt-1">{errors.title}</p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notice Message
                  </label>
                  <textarea
                    required
                    placeholder="Enter Notice Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200"
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-blue-500 text-white hover:bg-blue-600"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BellNotices;
