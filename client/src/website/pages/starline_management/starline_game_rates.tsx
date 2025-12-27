import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Success_top_right_message from "../../utils/success_top_right_message";
import Fail_top_right_message from "../../utils/fail_top_right_message";
import Swal from "sweetalert2";

const Starline_game_rates: React.FC = () => {
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    const [completeData_state, setCompleteData_state] = useState<any>({});
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const fetchData_obj = {
        firstTime_data: async () => {
            const response = await axiosHandle.get(
                "admin/get-starline-game-rates",
                "starline game rates",
                "10-2"
            );
            setCompleteData_state(response?.game_rates || {});
        },
        update_data: async () => {
            const response = await axiosHandle.post(
                "admin/add-starline-game-rates",
                { ...completeData_state, accessing: "10-2" },
                "starline game rates"
            );
            if (response.success) {
                Success_top_right_message("Game Rates updated successfully.");
            } else {
                Fail_top_right_message("Failed to update Game Rates. Please try again.");
            }
        },
    };

    useEffect(() => {
        fetchData_obj.firstTime_data();
    }, []);

    const handleChange = (key: string, value: string) => {
        setCompleteData_state((prev: any) => ({
            ...prev,
            [key]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [key]: "",
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: { [key: string]: string } = {};

        fields.forEach((field) => {
            const val1 = completeData_state?.[`${field}_val_1`] || "";
            const val2 = completeData_state?.[`${field}_val_2`] || "";

            if (!val1.trim()) {
                newErrors[`${field}_val_1`] = "Required";
            } else if (!/^\d+$/.test(val1)) {
                newErrors[`${field}_val_1`] = "Only digits allowed";
            }

            if (!val2.trim()) {
                newErrors[`${field}_val_2`] = "Required";
            } else if (!/^\d+$/.test(val2)) {
                newErrors[`${field}_val_2`] = "Only digits allowed";
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({}); // clear old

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

    const fields = ["single_digit", "single_pana", "double_pana", "tripple_pana"];

    return (
        <div className="flex items-center justify-center p-6">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-4xl">
                <h2 className="text-xl font-semibold mb-6">Add Game Rates</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {fields.map((field) => (
                        <React.Fragment key={field}>
                            <div className="flex flex-col">
                                <label className="block text-sm font-medium capitalize mb-1">
                                    {field.replace(/_/g, " ")} Value 1
                                </label>
                                <input
                                    onChange={(e) => handleChange(`${field}_val_1`, e.target.value)}
                                    value={completeData_state?.[`${field}_val_1`] || ""}
                                    type="text"
                                    className={`border ${errors[`${field}_val_1`] ? "border-red-500" : "border-gray-300"
                                        } rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-200`}
                                />
                                {errors[`${field}_val_1`] && (
                                    <span className="text-xs text-red-600 mt-1">{errors[`${field}_val_1`]}</span>
                                )}
                            </div>

                            <div className="flex flex-col">
                                <label className="block text-sm font-medium capitalize mb-1">
                                    {field.replace(/_/g, " ")} Value 2
                                </label>
                                <input
                                    onChange={(e) => handleChange(`${field}_val_2`, e.target.value)}
                                    value={completeData_state?.[`${field}_val_2`] || ""}
                                    type="text"
                                    className={`border ${errors[`${field}_val_2`] ? "border-red-500" : "border-gray-300"
                                        } rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-200`}
                                />
                                {errors[`${field}_val_2`] && (
                                    <span className="text-xs text-red-600 mt-1">{errors[`${field}_val_2`]}</span>
                                )}
                            </div>
                        </React.Fragment>
                    ))}

                    <div className="col-span-1 sm:col-span-2 flex justify-start mt-6">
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

export default Starline_game_rates;
