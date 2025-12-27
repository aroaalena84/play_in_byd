import React, { useState } from "react";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface Timing {
  start: string;
  end: string;
}

const Withdraw_deposit_timing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"withdraw" | "deposit">("withdraw");

  const [withdrawTimings, setWithdrawTimings] = useState<Record<string, Timing>>(
    () =>
      days.reduce(
        (acc, day) => ({
          ...acc,
          [day]: { start: "09:00", end: "17:00" },
        }),
        {}
      )
  );

  const [depositTimings, setDepositTimings] = useState<Record<string, Timing>>(
    () =>
      days.reduce(
        (acc, day) => ({
          ...acc,
          [day]: { start: "09:00", end: "17:00" },
        }),
        {}
      )
  );

  const handleChange = (
    day: string,
    field: "start" | "end",
    value: string
  ) => {
    if (activeTab === "withdraw") {
      setWithdrawTimings({
        ...withdrawTimings,
        [day]: { ...withdrawTimings[day], [field]: value },
      });
    } else {
      setDepositTimings({
        ...depositTimings,
        [day]: { ...depositTimings[day], [field]: value },
      });
    }
  };

  const handleSubmit = () => {
    if (activeTab === "withdraw") {
      console.log("Withdraw Timings:", withdrawTimings);
    } else {
      console.log("Deposit Timings:", depositTimings);
    }
    alert("Timings saved successfully!");
  };

  const timings = activeTab === "withdraw" ? withdrawTimings : depositTimings;

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded-xl shadow">
      {/* Tabs */}
      <div className="flex border-b mb-4">
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "withdraw"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("withdraw")}
        >
          Withdraw Timings
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "deposit"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("deposit")}
        >
          Deposit Timings
        </button>
      </div>

      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="space-y-4"
      >
        {days.map((day) => (
          <div key={day} className="flex items-center justify-between gap-6">
            <div className="w-32 font-medium">{day}</div>
            <div className="flex-1 flex items-center gap-4">
              <div>
                <label className="block text-sm font-semibold">Start Time:</label>
                <input
                  type="time"
                  value={timings[day].start}
                  onChange={(e) => handleChange(day, "start", e.target.value)}
                  className="border rounded px-2 py-1 w-40"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold">End Time:</label>
                <input
                  type="time"
                  value={timings[day].end}
                  onChange={(e) => handleChange(day, "end", e.target.value)}
                  className="border rounded px-2 py-1 w-40"
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default Withdraw_deposit_timing;
