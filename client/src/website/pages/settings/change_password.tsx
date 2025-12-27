import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Swal from "sweetalert2";
import Success_top_right_message from "../../utils/success_top_right_message";

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/; // same rule as backend

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validations
    if (!oldPassword || !newPassword || !confirmPassword) {
      Swal.fire("Warning", "Please fill all fields", "warning");
      return;
    }

    if (newPassword !== confirmPassword) {
      Swal.fire("Warning", "New password and Confirm password do not match", "warning");
      return;
    }

    if (newPassword.length < 8) {
      Swal.fire("Warning", "Password must be at least 8 characters long", "warning");
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      Swal.fire(
        "Warning",
        "Password must include uppercase, lowercase, number, and special character",
        "warning"
      );
      return;
    }

    // Prepare payload exactly as backend expects
    const payload = {
      oldpass: oldPassword,
      newpass: newPassword,
      retypepass: confirmPassword,
      accessing: "8-1"
    };

    try {
      setLoading(true);
      // NOTE: using same route pattern you used elsewhere. If your server expects 'update-password' (without admin prefix)
      // change the route to 'update-password'. Most of your other admin routes use 'admin/...', so we use 'admin/update-password'.
      const response = await axiosHandle.post("admin/change-password", payload, "change password");

      if (response && response.success) {
        Success_top_right_message(response.msg || "Password updated successfully");
        // Reset fields
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        // server responded but success:false
        Swal.fire("Failed", response?.msg || "Could not update password", "error");
      }
    } catch (err: any) {
      // show meaningful error (keeps consistent with your other components)
      const errMsg = err?.response?.data?.msg || err?.message || "Something went wrong";
      Swal.fire("Error", errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium text-sm mb-1">Old Password:</label>
          <input
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter old password"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block font-medium text-sm mb-1">New Password:</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter new password"
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            Must be at least 8 chars, include uppercase, lowercase, number & special character.
          </p>
        </div>
        <div>
          <label className="block font-medium text-sm mb-1">Confirm Password:</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Confirm new password"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white px-4 py-2 rounded transition ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;
