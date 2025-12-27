import { useState } from 'react';

interface Ticket {
  username: string;
  txnId: number;
  lotteryName: string;
  ticketNumber: number;
  amount: number;
  purchaseDate: string;
}

const sampleData: Ticket[] = [
  { username: 'VIKI', txnId: 8036172, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12380, amount: 99, purchaseDate: '2023-04-18 16:35:13' },
  { username: 'VIKI', txnId: 824091, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12655, amount: 99, purchaseDate: '2023-04-17 22:10:46' },
  { username: 'VIKI', txnId: 2205725, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12281, amount: 99, purchaseDate: '2023-04-17 22:10:38' },
  { username: 'VIKI', txnId: 9438942, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12218, amount: 99, purchaseDate: '2023-04-17 22:10:27' },
  { username: 'VIKI', txnId: 5379357, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12193, amount: 99, purchaseDate: '2023-04-10 15:22:32' },
  { username: 'VIKI', txnId: 9519861, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12182, amount: 99, purchaseDate: '2023-04-09 22:28:52' },
  { username: 'VIKI', txnId: 1119956, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12184, amount: 99, purchaseDate: '2023-04-09 22:28:36' },
  { username: 'VIKI', txnId: 6936035, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12181, amount: 99, purchaseDate: '2023-04-09 22:28:21' },
  { username: 'VIKI', txnId: 6354184, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 12180, amount: 99, purchaseDate: '2023-04-09 22:28:17' },
  { username: 'VIKI', txnId: 8690001, lotteryName: 'APRIL MONTHLY DRAW', ticketNumber: 14539, amount: 99, purchaseDate: '2023-04-09 22:27:56' },
  // Add more items to simulate multiple pages
];

function TicketHistory() {
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');

  const filteredData = sampleData.filter(item =>
    item.username.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / entriesPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-lg font-semibold mb-4">Ticket History</h2>

      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2 text-gray-600">
          <label>Show</label>
          <select
            value={entriesPerPage}
            onChange={(e) => {
              setEntriesPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 border border-gray-300 py-1 rounded"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span>entries</span>
        </div>
        <div>
          <label className="mr-2 text-gray-600">Search:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-2 border border-gray-300 py-1 rounded"
          />
        </div>
      </div>

      <table className="min-w-full rounded-lg shadow">
        <thead>
          <tr className="bg-gray-100 text-gray-500 text-sm text-left">
            <th className="p-2">#</th>
            <th className="p-2">Username</th>
            <th className="p-2">Txn Id</th>
            <th className="p-2">Lottery Name</th>
            <th className="p-2">Ticket Number</th>
            <th className="p-2">Amount</th>
            <th className="p-2">Purchase Date</th>
          </tr>
        </thead>
        <tbody className="text-sm divide-y divide-gray-200">
          {paginatedData.map((item, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="p-2">{(currentPage - 1) * entriesPerPage + index + 1}</td>
              <td className="p-2 text-blue-600 cursor-pointer hover:underline">{item.username}</td>
              <td className="p-2">{item.txnId}</td>
              <td className="p-2">{item.lotteryName}</td>
              <td className="p-2">{item.ticketNumber}</td>
              <td className="p-2">{item.amount}</td>
              <td className="p-2">{item.purchaseDate}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between text-gray-500 items-center mt-4 text-sm">
        <span>
          Showing {Math.min((currentPage - 1) * entriesPerPage + 1, filteredData.length)} to{' '}
          {Math.min(currentPage * entriesPerPage, filteredData.length)} of {filteredData.length} entries
        </span>

        <div className="flex items-center gap-1">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className={`px-2 py-1 border rounded ${currentPage === 1 ? 'text-gray-400' : 'text-blue-600'}`}
          >
            Previous
          </button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded border ${currentPage === i + 1 ? 'bg-blue-500 text-white' : 'text-blue-600'
                }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className={`px-2 py-1 border rounded ${currentPage === totalPages ? 'text-gray-400' : 'text-blue-600'}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default TicketHistory;
