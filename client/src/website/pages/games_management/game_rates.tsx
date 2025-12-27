import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Success_top_right_message from "../../utils/success_top_right_message";
import Fail_top_right_message from "../../utils/fail_top_right_message";
import Swal from "sweetalert2";

const Game_rates: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [completeData_state, setCompleteData_state] = useState<any>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const fields = [
    "single_digit",
    "jodi_digit",
    "red_bracket",
    "group_jodi",
    "single_pana",
    "double_pana",
    "tripple_pana",
    "half_sangam",
    "full_sangam",
  ];

  const fetchData_obj = {
    firstTime_data: async () => {
      const response = await axiosHandle.get('admin/get-game-rates', 'game rates', '4-3');
      setCompleteData_state(response?.game_rates || {});
    },
    update_data: async () => {
      const response = await axiosHandle.post('admin/add-game-rates', { ...completeData_state, accessing: '4-3' }, 'game rates');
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

    // Clear error on change
    setErrors((prev) => ({
      ...prev,
      [key]: ''
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { [key: string]: string } = {};

    fields.forEach((field) => {
      const val1 = completeData_state?.[`${field}_val_1`] || '';
      const val2 = completeData_state?.[`${field}_val_2`] || '';

      if (!val1.trim()) {
        newErrors[`${field}_val_1`] = 'Required';
      } else if (!/^\d+$/.test(val1)) {
        newErrors[`${field}_val_1`] = 'Only digits allowed';
      }

      if (!val2.trim()) {
        newErrors[`${field}_val_2`] = 'Required';
      } else if (!/^\d+$/.test(val2)) {
        newErrors[`${field}_val_2`] = 'Only digits allowed';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return; // Do not proceed to Swal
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
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    fetchData_obj.update_data();
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">Add Game Rates</h2>

      <div className="bg-white p-4 rounded-lg shadow-md w-full">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((field) => (
            <React.Fragment key={field}>
              <div className="w-full">
                <label className="block text-sm font-medium capitalize mb-1">
                  {field.replace(/_/g, " ")} Value 1
                </label>
                <input
                  onChange={(e) => handleChange(`${field}_val_1`, e.target.value)}
                  value={completeData_state?.[`${field}_val_1`] || ''}
                  type="text"
                  className={`w-full border ${errors[`${field}_val_1`] ? 'border-red-500' : 'border-gray-300'} rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200`}
                />
                {errors[`${field}_val_1`] && (
                  <p className="text-xs text-red-600 mt-1">{errors[`${field}_val_1`]}</p>
                )}
              </div>

              <div className="w-full">
                <label className="block text-sm font-medium capitalize mb-1">
                  {field.replace(/_/g, " ")} Value 2
                </label>
                <input
                  onChange={(e) => handleChange(`${field}_val_2`, e.target.value)}
                  value={completeData_state?.[`${field}_val_2`] || ''}
                  type="text"
                  className={`w-full border ${errors[`${field}_val_2`] ? 'border-red-500' : 'border-gray-300'} rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200`}
                />
                {errors[`${field}_val_2`] && (
                  <p className="text-xs text-red-600 mt-1">{errors[`${field}_val_2`]}</p>
                )}
              </div>
            </React.Fragment>
          ))}

          <div className="col-span-1 md:col-span-2 flex justify-start mt-4 sm:mt-6">
            <button
              type="submit"
              className="bg-blue-600 cursor-pointer text-white px-6 py-2 rounded hover:bg-blue-700 transition text-sm font-medium"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Game_rates;
