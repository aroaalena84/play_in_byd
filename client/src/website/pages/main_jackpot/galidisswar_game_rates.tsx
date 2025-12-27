import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Success_top_right_message from "../../utils/success_top_right_message";
import Fail_top_right_message from "../../utils/fail_top_right_message";
import Swal from "sweetalert2";

const Galidisswar_game_rates: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [completeData_state, setCompleteData_state] = useState<any>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const fetchData_obj = {
    firstTime_data: async () => {
      const response = await axiosHandle.get('admin/get-galidisswar-game-rates', 'galidisswar game rates', '11-2');
      setCompleteData_state(response?.game_rates || {});
    },
    update_data: async () => {
      const response = await axiosHandle.post('admin/add-galidisswar-game-rates', { ...completeData_state, accessing: '11-2' }, 'galidisswar game rates');
      if (response.success) {
        Success_top_right_message('Game Rates updated successfully.');
      } else {
        Fail_top_right_message('Failed to update Game Rates. Please try again.');
      }
    }
  };

  useEffect(() => {
    fetchData_obj.firstTime_data();
  }, []);

  const handleChange = (key: string, value: string) => {
    setCompleteData_state((prev: any) => ({
      ...prev,
      [key]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: ''
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { [key: string]: string } = {};

    fields.forEach((field) => {
      const value = completeData_state?.[field] || '';

      if (!value.trim()) {
        newErrors[field] = 'Required';
      } else if (!/^\d+$/.test(value)) {
        newErrors[field] = 'Only digits allowed';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return; // Don't show Swal
    }

    setErrors({}); // Clear old errors

    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to update the game rates?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, update it!",
      cancelButtonText: "Cancel"
    });

    if (!confirm.isConfirmed) return;

    fetchData_obj.update_data();
  };

  const fields = [
    "red_bracket_val_1",
    "red_bracket_val_2",
    "group_jodi_val_1",
    "group_jodi_val_2",
    "jodi_digit_val_1",
    "jodi_digit_val_2",
  ];

  return (
    <div className="flex items-center justify-center px-4 py-6">
      <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md w-full max-w-4xl">
        <h2 className="text-lg sm:text-xl font-semibold mb-6 text-center sm:text-left">Add Game Rates</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div key={field} className="w-full">
              <label className="block text-sm font-medium capitalize mb-1">
                {field.replace(/_val_\d/, "").replace(/_/g, " ")}{" "}
                {field.includes("val_1") ? "Value 1" : "Value 2"}
              </label>
              <input
                onChange={(e) => handleChange(field, e.target.value)}
                value={completeData_state?.[field] || ''}
                type="text"
                className={`w-full border ${errors[field] ? 'border-red-500' : 'border-gray-300'} rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200`}
              />
              {errors[field] && (
                <p className="text-xs text-red-600 mt-1">{errors[field]}</p>
              )}
            </div>
          ))}

          <div className="col-span-1 sm:col-span-2 flex justify-center sm:justify-start mt-6">
            <button
              type="submit"
              className="bg-blue-600 cursor-pointer text-white px-6 py-2 rounded hover:bg-blue-700 transition text-sm font-medium w-full sm:w-auto"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Galidisswar_game_rates;
