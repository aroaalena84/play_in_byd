import React, { useState } from "react";

interface ResultFormData {
  date: string;
  game: string;
  declareNow: string;
  pana: string;
  digit: string;
}

const DeclareResult: React.FC = () => {
  const [formData, setFormData] = useState<ResultFormData>({
    date: new Date().toISOString().split("T")[0], // yyyy-mm-dd format
    game: "",
    declareNow: "Now",
    pana: "",
    digit: "",
  });

  const [results, setResults] = useState<
    { id: number; game: string; resultDate: string; result: string }[]
  >([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResults((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        game: formData.game,
        resultDate: formData.date,
        result: `${formData.pana}-${formData.digit}`,
      },
    ]);
    setFormData({ ...formData, digit: "" });
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow p-6 max-w-5xl mx-auto">
        <h2 className="text-lg font-semibold mb-4">Declare Result</h2>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          {/* Date */}
          <div>
            <label className="block text-sm font-medium">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Game */}
          <div>
            <label className="block text-sm font-medium">Game</label>
            <select
              name="game"
              value={formData.game}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">Select an option</option>
              <option value="Game 1">Game 1</option>
              <option value="Game 2">Game 2</option>
              <option value="Game 3">Game 3</option>
            </select>
          </div>

          {/* Declare Now */}
          <div>
            <label className="block text-sm font-medium">Declare Now?</label>
            <select
              name="declareNow"
              value={formData.declareNow}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="Now">Now</option>
              <option value="Later">Later</option>
            </select>
          </div>

          {/* Empty space for alignment */}
          <div></div>

          {/* Pana */}
          <div>
            <label className="block text-sm font-medium">Pana</label>
            <select
              name="pana"
              value={formData.pana}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">Select an option</option>
              <option value="Pana 1">Pana 1</option>
              <option value="Pana 2">Pana 2</option>
              <option value="Pana 3">Pana 3</option>
            </select>
          </div>

          {/* Digit */}
          <div>
            <label className="block text-sm font-medium">Digit</label>
            <input
              type="text"
              name="digit"
              value={formData.digit}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="Enter digit"
            />
          </div>

          {/* Save button */}
          <div className="col-span-2 flex items-end">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
            >
              SAVE
            </button>
          </div>
        </form>

        {/* Table */}
        <div className="mt-8">
          <h3 className="text-md font-semibold mb-3">Today Results</h3>
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 text-sm">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="px-3 py-2 border">#</th>
                  <th className="px-3 py-2 border">Game Name</th>
                  <th className="px-3 py-2 border">Result Date</th>
                  <th className="px-3 py-2 border">Result</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center px-3 py-4 text-gray-500"
                    >
                      No results yet
                    </td>
                  </tr>
                ) : (
                  results.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2 border">{r.id}</td>
                      <td className="px-3 py-2 border">{r.game}</td>
                      <td className="px-3 py-2 border">{r.resultDate}</td>
                      <td className="px-3 py-2 border">{r.result}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeclareResult;
