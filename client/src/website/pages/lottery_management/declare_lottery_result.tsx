
function Declare_lottery_result() {
    return (
        <main className="mx-auto space-y-6 p-4 ">
            {/* Select Game Section */}
            <section className="bg-white rounded-xl p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Select Game</h2>
                <div className="flex flex-wrap md:flex-nowrap items-center space-y-5 md:space-y-0 md:space-x-10">
                    {/* Result Date */}
                    <div className="flex w-full flex-col">
                        <h3 className="text-sm font-medium text-gray-700 mb-1">Result Date</h3>
                        <input
                            type="date"
                            name="date"
                            id="date"
                            className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Ticket Name */}
                    <div className="flex w-full flex-col">
                        <h3 className="text-sm font-medium text-gray-700 mb-1">Ticket Name</h3>
                        <select
                            id="ticket-name"
                            name="ticket-name"
                            className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            defaultValue=""
                        >
                            <option value="" disabled>
                                Select Name
                            </option>
                        </select>
                    </div>

                    {/* Go Button */}
                    <button
                        className="border-2 w-2xl self-end border-blue-600 bg-blue-600 text-white text-sm font-semibold rounded px-6 py-1 hover:bg-blue-700 transition"
                    >
                        Go
                    </button>
                </div>
            </section>


            {/* Game Result History Section */}
            <section className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-full overflow-x-auto">
                <h3 className="font-semibold text-gray-800 text-sm">Game Result History</h3>
                <div>
                    <label htmlFor="history-date" className="text-gray-800 text-sm font-normal block mb-2">
                        Select Result Date
                    </label>
                    <input
                        type="date"
                        id="history-date"
                        name="history-date"
                        defaultValue="2025-06-03"
                        className="border border-gray-300 rounded px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <table className="w-full border border-gray-200 text-left text-xs text-gray-700">
                    <thead className="bg-white border-b border-gray-200">
                        <tr>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 w-8">#</th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[110px]">
                                Ticket Name
                            </th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[90px]">
                                Result Date
                            </th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[120px]">
                                Declare Date
                            </th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[120px]">
                                First Rank
                            </th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[120px]">
                                Second Rank
                            </th>
                            <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[120px]">
                                Third Rank
                            </th>
                            {/* <th className="border-r border-gray-200 px-3 py-2 font-semibold text-gray-800 min-w-[80px]">
                Open Pana
              </th>
              <th className="px-3 py-2 font-semibold text-gray-800 min-w-[80px]">
                Close Pana
              </th> */}
                        </tr>
                    </thead>
                    <tbody>
                        {/* Table rows go here */}
                    </tbody>
                </table>
            </section>
        </main>
    )
}

export default Declare_lottery_result
