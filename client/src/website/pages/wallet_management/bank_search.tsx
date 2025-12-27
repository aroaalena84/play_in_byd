import { useState } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";


const Bank_search: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);
  const [searchValue, setSearchValue] = useState("");
  const [currentDetailsData, setCurrentDetailsData] = useState<any[]>([]);
  const [oldDetailsData, setOldDetailsData] = useState<any[]>([]);

  // Filter data based on search
  const filteredCurrentDetails = currentDetailsData.filter(item =>
    item.accountNumber?.toString().includes(searchValue) ||
    item.username?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.mobileNumber?.toString().includes(searchValue) ||
    item.accountHolderName?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.ifscCode?.includes(searchValue)
  );

  const filteredOldDetails = oldDetailsData.filter(item =>
    item.accountNumber?.toString().includes(searchValue) ||
    item.username?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.mobileNumber?.toString().includes(searchValue) ||
    item.accountHolderName?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.ifscCode?.includes(searchValue)
  );

  console.log("filteredOldDetails",filteredOldDetails)

  const getDetails = async (searchValue: string) => {
    try {
      const resp = await axiosHandle.post(
        "admin/get-all-user-bank-details",
        { searchValue: searchValue,
          accessing: "7-6"
         },
        "get all users details"
      );
      
      if (resp && resp.success) {
        // Transform the API response to match your table structure
        const transformedData = resp.bank_details.map((bankDetail: any) => ({
          // Extract username from nested userDB_id object
          username: bankDetail.userDB_id?.user_name || "N/A",
          // Use mobile from userDB_id or fallback to payment numbers
          mobileNumber: bankDetail.userDB_id?.mobile || bankDetail.paytm_number || bankDetail.phone_pay_number || "N/A",
          accountNumber: bankDetail.ac_number || "N/A",
          accountHolderName: bankDetail.ac_holder_name || "N/A",
          ifscCode: bankDetail.ifsc_code || "N/A",
          // Additional fields from the API that might be useful
          bankName: bankDetail.bank_name || "N/A",
          branchAddress: bankDetail.branch_address || "N/A",
          originalData: bankDetail
        }));
        
        setCurrentDetailsData(transformedData);
        // For now, setting empty array for old details since we don't have that API
        setOldDetailsData([]);
      } else {
        // If response is not successful, clear both data arrays
                            Swal.fire('Failed', resp?.msg || 'unable to get bank details', 'error');

        setCurrentDetailsData([]);
        setOldDetailsData([]);
      }
    } catch (err:any) {
      Swal.fire('Failed', err?.response?.data?.msg || 'unable to get bank details', 'error');

      console.log("Error fetching bank details:", err);
      setCurrentDetailsData([]);
      setOldDetailsData([]);
    }
  };

  const handleSearch = () => {
    if (searchValue.trim()) {
      getDetails(searchValue);
    } else {
      // If search is empty, clear both data arrays
      setCurrentDetailsData([]);
      setOldDetailsData([]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Bank Search</h2>
        </div>

        {/* Search Section */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search by Account Number, Username, or Mobile
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter account number... "
                />
                <button
                  onClick={handleSearch}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium transition-colors duration-200"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Current Details Section */}
        <div className="mb-8">
          <h3 className="text-md font-semibold text-gray-800 mb-4">Current Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Username
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Mobile Number
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Account Number
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Account Holder Name
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    IFSC Code
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Bank Name
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCurrentDetails.length > 0 ? (
                  filteredCurrentDetails.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-3 py-3">{item.username}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.mobileNumber}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.accountNumber}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.accountHolderName}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.ifscCode}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.bankName}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-gray-500">
                      No data found, search for data.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Old Details Section */}
        {/* <div>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Old Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Username
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Mobile Number
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Account Number
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Account Holder Name
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    IFSC Code
                  </th>
                  <th className="border border-gray-300 px-3 py-3 text-left font-medium text-gray-700">
                    Bank Name
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOldDetails.length > 0 ? (
                  filteredOldDetails.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-3 py-3">{item.username}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.mobileNumber}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.accountNumber}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.accountHolderName}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.ifscCode}</td>
                      <td className="border border-gray-200 px-3 py-3">{item.bankName}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-gray-500">
                      No old details available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Bank_search;