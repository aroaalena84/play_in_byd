import React, { useState } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const SendNotification: React.FC = () => {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const handleSend = async () => {
    if (!title.trim() || !desc.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please enter both title and description.",
      });
      return;
    }

    setLoading(true);

    try {
      const resp = await axiosHandle.post(
        "admin/send-notification", 
        {
          title: title.trim(),
          message: desc.trim() // Use 'message' as backend expects
        },
        "sending notification",
        "9-2" // accessing parameter
      );

      console.log("🚀 ~ handleSend ~ resp:", resp);

      if (resp.success) {
        Swal.fire({
          icon: "success",
          title: "Notification Sent",
          text: `Sent to ${resp.data?.tokensSent || resp.data?.totalTokens || 0} users successfully!`,
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
        });

        // Reset form
        setTitle("");
        setDesc("");
      } else {
        throw new Error(resp.error || resp.msg || "Failed to send notification");
      }
    } catch (err: any) {
      console.log("Error in sending notification", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.response?.data?.msg || err?.message || "Failed to send notification",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Send Live Notification
        </h2>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm mb-1">Notification Title:</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter notification title"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">
              Notification Description:
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Enter notification description"
            />
          </div>

          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded w-fit hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send to All Users"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendNotification;
















// import React, { useState } from "react";
// import AxiosHandle from "../../utils/axiosHandle";
// import Swal from "sweetalert2";
// // import { useNavigate } from "react-router-dom";

// const SendNotification: React.FC = () => {
//   const [title, setTitle] = useState("");
//   const [desc, setDesc] = useState("");
//   // const [userType, setUserType] = useState("all");
//   const [loading, setLoading] = useState(false);

//   // const navigate = useNavigate();
//   // const axiosHandle = new AxiosHandle(navigate);

//   const handleSend = async () => {

//     if (!title.trim() || !desc.trim()) {
//       Swal.fire({
//         icon: "warning",
//         title: "Missing Fields",
//         text: "Please enter both title and description.",
//       });
//       return;
//     }

//     setLoading(true);

//     try {
//       const resp = await fetch("/admin/send-notification", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           title: title.trim(),
//           message: desc.trim()
//         })
//       });

//       const data = await resp.json();
//       console.log("🚀 ~ handleSend ~ data:", data)

//       if (data.success) {
//         Swal.fire({
//           icon: "success",
//           title: "Notification Sent",
//           toast: true,
//           position: "top-end",
//         });

//         setTitle("");
//         setDesc("");
//       } else {
//         throw new Error(data.msg);
//       }
//     } catch (err) {
//       Swal.fire({
//         icon: "error",
//         title: "Error",
//         // text: err?.message || "Failed to send notification"
//         text: "Failed to send notification"
//       });
//     }

//     setLoading(false);



//     // if (!title.trim() || !desc.trim()) {
//     //   Swal.fire({
//     //     icon: "warning",
//     //     title: "Missing Fields",
//     //     text: "Please enter both title and description.",
//     //   });
//     //   return;
//     // }

//     // setLoading(true);

//     // try {
//     // const payload = {
//     //   title: title.trim(),
//     //   desc: desc.trim(),
//     //   // user: userType,
//     // };

//     // const resp = await axiosHandle.post(
//     //   "admin/send-notification", // ✅ make sure this matches backend route
//     //   payload,
//     //   "sending notification",
//     //   "9-2"
//     // );

//     // if (resp?.success) {
//     // Swal.fire({
//     //   toast: true,
//     //   position: "top-end",
//     //   icon: "success",
//     //   title: resp.msg || "Notification sent successfully!",
//     //   showConfirmButton: false,
//     //   timer: 3000,
//     //   timerProgressBar: true,
//     // });

//     // Reset form
//     // setTitle("");
//     // setDesc("");
//     // setUserType("all");
//     // } else {
//     //   throw new Error(resp?.msg || "Failed to send notification");
//     // }
//     // } catch (err: any) {
//     //   console.log("Error in sending notification", err);
//     //   Swal.fire({
//     //     icon: "error",
//     //     title: "Error",
//     //     text:
//     //       err?.response?.data?.msg ||
//     //       err?.message ||
//     //       "Failed to send notification",
//     //   });
//     // } finally {
//     //   setLoading(false);
//     // }
//   };

//   return (
//     <div className="bg-white rounded-xl shadow-sm mt-6">
//       <div className="p-4 sm:p-6">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4">
//           Send Live Notification
//         </h2>

//         <div className="flex flex-col gap-4">
//           <div>
//             <label className="block text-sm mb-1">Notification Title:</label>
//             <input
//               type="text"
//               className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               placeholder="Enter notification title"
//             />
//           </div>

//           <div>
//             <label className="block text-sm mb-1">
//               Notification Description:
//             </label>
//             <textarea
//               rows={3}
//               className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
//               value={desc}
//               onChange={(e) => setDesc(e.target.value)}
//               placeholder="Enter notification description"
//             />
//           </div>

//           {/* <div>
//             <label className="block text-sm mb-1">Select Target:</label>
//             <select
//               className="border border-gray-300 rounded px-3 py-2 text-sm w-full"
//               value={userType}
//               onChange={(e) => setUserType(e.target.value)}
//             >
//               <option value="all">All Users</option>
//               <option value="active">Active Users</option>
//               <option value="inactive">Inactive Users</option>
//             </select>
//           </div>  */}

//           <button
//             onClick={handleSend}
//             disabled={loading}
//             className="bg-blue-600 text-white px-4 py-2 rounded w-fit hover:bg-blue-700 disabled:opacity-50"
//           >
//             {loading ? "Sending..." : "Send All Users"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SendNotification;
