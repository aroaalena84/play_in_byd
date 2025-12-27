import { useState } from 'react';
import { X } from 'lucide-react';

function Lottery_list() {
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  // Sample lottery data
  const [lotteries] = useState([
    {
      id: 1,
      lotteryName: 'AMAN',
      hindiLotteryName: 'Lottery',
      noOfTickets: 1,
      ticketStartFrom: 5,
      todayOpen: '2025-06-04',
      todayClose: '2025-06-19',
      price: 1
    },
    {
      id: 2,
      lotteryName: 'LOTTERY',
      hindiLotteryName: 'Lottery',
      noOfTickets: 10,
      ticketStartFrom: 1002,
      todayOpen: '2024-10-20',
      todayClose: '2024-10-28',
      price: 6000
    }
  ]);

  const [formData, setFormData] = useState({
    lotteryName: '',
    lotteryNameHindi: '',
    totalTickets: '',
    startFrom: '',
    price: '',
    firstPrize: '',
    secondPrize: '',
    thirdPrize: '',
    openDate: '',
    closeDate: '',
    lotteryImage: null
  });

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: any) => {
    setFormData(prev => ({
      ...prev,
      lotteryImage: e.target.files[0]
    }));
  };

  const handleSubmit = () => {
    // Add lottery logic here
    console.log('Form submitted:', formData);
    setShowAddPanel(false);
    // Reset form
    setFormData({
      lotteryName: '',
      lotteryNameHindi: '',
      totalTickets: '',
      startFrom: '',
      price: '',
      firstPrize: '',
      secondPrize: '',
      thirdPrize: '',
      openDate: '',
      closeDate: '',
      lotteryImage: null
    });
  };

  const handleReset = () => {
    setFormData({
      lotteryName: '',
      lotteryNameHindi: '',
      totalTickets: '',
      startFrom: '',
      price: '',
      firstPrize: '',
      secondPrize: '',
      thirdPrize: '',
      openDate: '',
      closeDate: '',
      lotteryImage: null
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Lottery List</h1>
          <button
            onClick={() => setShowAddPanel(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Add Lottery
          </button>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-600">Show</span>
            <select
              value={entriesPerPage}
              onChange={(e) => setEntriesPerPage(Number(e.target.value))}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="text-gray-600">entries</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-600">Search:</span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm w-48"
              placeholder=""
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lottery Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hindi Lottery Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No. of Tickets</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket Start From</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Today Open</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Today Close</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lotteries.map((lottery, index) => (
                <tr key={lottery.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.lotteryName}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.hindiLotteryName}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.noOfTickets}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.ticketStartFrom}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.todayOpen}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.todayClose}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{lottery.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm text-gray-700">
            Showing 1 to 2 of 2 entries
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 bg-gray-200 text-gray-600 rounded text-sm">Previous</button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">1</button>
            <button className="px-3 py-1 bg-gray-200 text-gray-600 rounded text-sm">Next</button>
          </div>
        </div>
      </div>

      {/* Sliding Panel Overlay */}
      {showAddPanel && (
        <div className="fixed inset-0 bg-lightGrey bg-opacity-50 z-40" onClick={() => setShowAddPanel(false)} />
      )}

      {/* Sliding Panel */}
      <div className={`fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${showAddPanel ? 'translate-x-0' : 'translate-x-full'
        }`}>
        <div className="bg-gray-700 text-white p-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Add Lottery</h2>
          <button
            onClick={() => setShowAddPanel(false)}
            className="text-white hover:text-gray-300"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto h-full pb-24">
          <div className="space-y-4">
            {/* Lottery Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lottery Name
              </label>
              <input
                type="text"
                name="lotteryName"
                value={formData.lotteryName}
                onChange={handleInputChange}
                placeholder="Enter Lottery Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Lottery Name Hindi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lottery Name Hindi
              </label>
              <input
                type="text"
                name="lotteryNameHindi"
                value={formData.lotteryNameHindi}
                onChange={handleInputChange}
                placeholder="Enter Lottery Name Hindi"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Total Tickets */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Tickets
              </label>
              <input
                type="number"
                name="totalTickets"
                value={formData.totalTickets}
                onChange={handleInputChange}
                placeholder="Enter Total Tickets"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Start From */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start From
              </label>
              <input
                type="number"
                name="startFrom"
                value={formData.startFrom}
                onChange={handleInputChange}
                placeholder="Enter Start From"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="Enter Lottery Price"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* First Prize */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Prize
              </label>
              <input
                type="text"
                name="firstPrize"
                value={formData.firstPrize}
                onChange={handleInputChange}
                placeholder="First Prize"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Second Prize */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Second Prize
              </label>
              <input
                type="text"
                name="secondPrize"
                value={formData.secondPrize}
                onChange={handleInputChange}
                placeholder="Second Prize"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Third Prize */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Third Prize
              </label>
              <input
                type="text"
                name="thirdPrize"
                value={formData.thirdPrize}
                onChange={handleInputChange}
                placeholder="Third Prize"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Lottery Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lottery Image
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Open Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Open Date
              </label>
              <input
                type="date"
                name="openDate"
                value={formData.openDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Close Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Close Date
              </label>
              <input
                type="date"
                name="closeDate"
                value={formData.closeDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className='mt-2 flex gap-2 '>
            <button
              onClick={handleSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md font-medium transition-colors"
            >
              Submit
            </button>
            <button
              onClick={handleReset}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md font-medium transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Lottery_list;