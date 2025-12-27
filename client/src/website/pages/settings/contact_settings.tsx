import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Swal from "sweetalert2";
import Success_top_right_message from "../../utils/success_top_right_message";

const Contact_us_details: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [formData, setFormData] = useState({
    whatsapp: "",
    callNumber: "",
    telegramGroup: "",
    otherUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Handling change for', e.target.name, 'with value', e.target.value);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const isValidPhone = (v: string) => /^\d{10}$/.test(v.trim());
  const isValidUrlOrEmpty = (v: string) => {
    if (!v) return true;
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  };

  // Try to parse server response into our form fields (flexible)
  const parseServerData = (data: any) => {
    if (!data) return;

    // Server may return nested 'data' or root keys; be flexible
    // const src = data?.data || data?.contact_settings || data || {};
    const src = data?.data || data?.contact_data || data || {};

    console.log(`(((((((()))))) ~ contact_settings.tsx:45 ~ parseServerData ~ src:`, src);

    setFormData({
      whatsapp: (src.whatsapp_no ?? src.whatsapp_no ?? src.whatsapp ?? src.whatsapp_no)?.toString?.() ?? "",
      callNumber: (src.mobile_1 ?? src.mobile_1 ?? src.callNumber ?? src.mobile)?.toString?.() ?? "",
      telegramGroup: (src.telegram_username ?? src.telegramGroup ?? src.telegram ?? "") as string,
      otherUrl: (src.other ?? src.other ?? "") as string,
    });
  };

  // Fetch existing contact settings on mount.
  useEffect(() => {
    const fetchContactSettings = async () => {
      setFetching(true);
        try {
          const resGet = await axiosHandle.get("admin/get-contact-settings", "contact settings", '8-8');
          if (resGet && (resGet.success || Object.keys(resGet).length)) {
            parseServerData(resGet);
            setFetching(false);
            return;
          }
        } catch (err) {

        console.log(`(((((((()))))) ~ contact_settings.tsx:68 ~ fetchContactSettings ~ err:`, err);
        }

  
      }
    fetchContactSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // basic validation
    if (!formData.callNumber && !formData.whatsapp && !formData.telegramGroup && !formData.otherUrl) {
      return Swal.fire("Warning", "Please provide at least one contact detail", "warning");
    }

    if (formData.callNumber && !isValidPhone(formData.callNumber)) {
      return Swal.fire("Warning", "Call number must be exactly 10 digits", "warning");
    }

    if (formData.whatsapp && !isValidPhone(formData.whatsapp)) {
      return Swal.fire("Warning", "Whatsapp number must be exactly 10 digits", "warning");
    }

    if (!isValidUrlOrEmpty(formData.telegramGroup)) {
      return Swal.fire("Warning", "Telegram group URL is invalid. Include protocol (https://)", "warning");
    }

    // if (!isValidUrlOrEmpty(formData.whatsappGroup)) {
    if (!isValidUrlOrEmpty(formData.otherUrl)) {
      return Swal.fire("Warning", "Whatsapp group URL is invalid. Include protocol (https://)", "warning");
    }

    // Map form to backend fields (upsert will write these)
    const payload = {
      mobile_1: formData.callNumber || "",
      telegram_username: formData.telegramGroup || "",
      whatsapp_no: formData.whatsapp || "",
      // backend doesn't have an explicit whatsapp_group in your posted schema,
      // but sending it will be harmless; server will ignore unknown fields
      // whatsapp_group: formData.whatsappGroup || "",
      otherUrl: formData.otherUrl || "",
      // Fill the other expected keys with empty strings so upsert doesn't set undefined
      landline_1: "",
      landline_2: "",
      email_1: "",
      email_2: "",
      facebook: "",
      twitter: "",
      youtube: "",
      google_plus: "",
      instagram: "",
      latitude: "",
      longitude: "",
      address: "",
      accessing : '8-8'
    };

    try {
      setLoading(true);
      const response = await axiosHandle.post("admin/add-contact-settings", payload, "contact settings");

      if (response && response.success) {
        Success_top_right_message(response.msg || "Contact settings updated successfully");
      } else {
        Swal.fire("Failed", response?.msg || "Failed to update contact settings", "error");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.msg || err?.message || "Something went wrong";
      Swal.fire("Error", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto bg-white p-6 rounded-xl shadow">
      <h2 className="text-xl font-semibold mb-4">Contact Us</h2>

      {fetching ? (
        <div className="py-8 text-center text-gray-500">Loading contact settings...</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Whatsapp */}
          <div>
            <label className="block text-sm font-semibold mb-1">Whatsapp (10 digits)</label>
            <input
              type="text"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              // placeholder="987XXXXX22"
              disabled={loading}
            />
          </div>

          {/* Call number */}
          <div>
            <label className="block text-sm font-semibold mb-1">Call number (10 digits)</label>
            <input
              type="text"
              name="callNumber"
              value={formData.callNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              // placeholder="987XXXXX10"
              disabled={loading}
            />
          </div>

          {/* Telegram group */}
          <div>
            <label className="block text-sm font-semibold mb-1">Telegram group (URL)</label>
            <input
              type="url"
              name="telegramGroup"
              value={formData.telegramGroup}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              // placeholder="https://t.me/your-group"
              disabled={loading}
            />
          </div>

          {/* Whatsapp group */}
          <div>
            {/* <label className="block text-sm font-semibold mb-1">Whatsapp group (URL)</label> */}
            <label className="block text-sm font-semibold mb-1">Other (URL)</label>
            <input
              type="url"
              // name="whatsappGroup"
              name="otherUrl"
              value={formData.otherUrl}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              // placeholder="https://chat.whatsapp.com/your-group"
              disabled={loading}
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className={`bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 w-full ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update"}
          </button>
        </form>
      )}
    </div>
  );
};

export default Contact_us_details;
