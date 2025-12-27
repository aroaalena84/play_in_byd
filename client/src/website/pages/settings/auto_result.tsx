import React, { useState } from "react";

interface AutoResultConfig {
    id: number;
    website: string;
    status: "Working" | "Not working";
    lastCheck: string;
    active: "Active" | "Inactive";
    sort: number;
}

const Auto_result: React.FC = () => {
    const [autoResult, setAutoResult] = useState<AutoResultConfig[]>([
        {
            id: 1,
            website: "https://dpbossss.services/",
            status: "Working",
            lastCheck: "08-11-2024 12:07 PM",
            active: "Active",
            sort: 1,
        },
        {
            id: 2,
            website: "https://spboss.blog/",
            status: "Not working",
            lastCheck: "08-11-2024 10:56 AM",
            active: "Inactive",
            sort: 2,
        },
    ]);

    const [enabled, setEnabled] = useState("Enable");

    const handleUpdateSort = (id: number, value: number) => {
        setAutoResult(
            autoResult.map((item) =>
                item.id === id ? { ...item, sort: value } : item
            )
        );
    };

    return (
        <div className="bg-white p-6 rounded shadow  mx-auto">
            <h2 className="text-lg font-semibold mb-4">Auto Result Configurations</h2>

            <div className="flex items-center gap-3 mb-6">
                <label className="font-medium">Enable/Disable Auto Result:</label>
                <select
                    value={enabled}
                    onChange={(e) => setEnabled(e.target.value)}
                    className="border px-3 py-2 rounded"
                >
                    <option value="Enable">Enable</option>
                    <option value="Disable">Disable</option>
                </select>
                <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Update
                </button>
            </div>

            <table className="w-full border-collapse border border-gray-300 text-sm">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="border px-3 py-2">ID</th>
                        <th className="border px-3 py-2">Website</th>
                        <th className="border px-3 py-2">Status</th>
                        <th className="border px-3 py-2">Last check</th>
                        <th className="border px-3 py-2">Active</th>
                        <th className="border px-3 py-2">Sort</th>
                        <th className="border px-3 py-2">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {autoResult.map((row) => (
                        <tr key={row.id} className="odd:bg-white even:bg-gray-50">
                            <td className="border px-3 py-2 text-center">{row.id}</td>
                            <td className="border px-3 py-2 text-blue-600 underline text-center">
                                <a href={row.website} target="_blank" rel="noreferrer">
                                    {row.website}
                                </a>
                            </td>
                            <td className="border px-3 py-2 text-center">
                                {row.status === "Working" ? (
                                    <span className="bg-green-500 text-white px-3 py-1 rounded">
                                        Working
                                    </span>
                                ) : (
                                    <span className="bg-red-500 text-white px-3 py-1 rounded">
                                        Not working
                                    </span>
                                )}
                            </td>
                            <td className="border px-3 py-2 text-center">{row.lastCheck}</td>
                            <td className="border px-3 py-2 text-center">
                                {row.active === "Active" ? (
                                    <span className="bg-green-500 text-white px-3 py-1 rounded">
                                        Active
                                    </span>
                                ) : (
                                    <span className="bg-red-500 text-white px-3 py-1 rounded">
                                        Inactive
                                    </span>
                                )}
                            </td>
                            <td className="border px-3 py-2 text-center">
                                <input
                                    type="number"
                                    value={row.sort}
                                    onChange={(e) => handleUpdateSort(row.id, Number(e.target.value))}
                                    className="border px-2 py-1 rounded w-16 text-center"
                                />
                            </td>
                            <td className="border px-3 py-2 text-center">
                                <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
                                    Update
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Auto_result;
