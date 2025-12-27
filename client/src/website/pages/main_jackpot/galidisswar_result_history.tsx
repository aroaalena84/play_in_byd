import { ChevronDown, ChevronUp } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { options } from "../../utils/otherFix_values";
import Pagination from "../../components/pagination";
// import CustomLoader from "../../components/CustomLoader";

type ShowEntries_state = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
}

type CompleteDataState = {
  data: any[],
  recordsFiltered: number,
  limit: number
};

const Galidisswar_result_history: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [completeData_state, setCompleteData_state] = useState<CompleteDataState>({
    recordsFiltered: 0,
    limit: 10,
    data: []
  })

  const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
    start: 0,
    length: 10,
    searchValue: '',
    fieldIndex: 0,
    order: -1
  });

  const [customLoader_state, setCustomLoader_state] = useState(false)

  const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
    game_result_history: 1,
  });

  let fetchData_obj = {
    firstTime_data: async (currentPage_state: number) => {
      setCustomLoader_state(false)
      let response = await axiosHandle.post('admin/galidisswar-result-history-list-grid-data', { ...showEntries_state, start: currentPage_state, accessing: '11-4' }, 'galidisswar result history');
      setCompleteData_state(response)
      setCustomLoader_state(true)
    },
  }

  const orderDir_handler = (index: number) => {
    setShowEntries_state(prev => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1
    }));
  };

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.game_result_history)
  }, [showEntries_state]);

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.game_result_history)
  }, [currentPage_state])


  return (
    <div className="min-h-screen ">
      <div className="mb-6 flex items-center justify-between ">
        <h1 className="font-bold text-gray-800">Game Result History </h1>
      </div>
      <div className="bg-white rounded-xl shadow-sm mt-6">
        <div className="p-4 sm:p-6">

          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
            {/* Entries Selector */}
            <div className="flex items-center text-sm text-gray-600">
              <label htmlFor="entries" className="mr-2">Show</label>
              <select
                id="entries"
                className="border border-gray-300 rounded px-2 py-1"
                onChange={(e) =>
                  setShowEntries_state((prev) => ({
                    ...prev,
                    length: Number(e.target.value),
                  }))
                }
              >
                {options.map((value, index) => (
                  <option key={index} value={value.option}>
                    {value.option}
                  </option>
                ))}
              </select>
              <span className="ml-2">entries</span>
            </div>

            {/* Search box */}
            <div className="flex items-center text-sm">
              <label htmlFor="search" className="mr-2 text-gray-600">Search:</label>
              <input
                id="search"
                type="text"
                placeholder="Search here..."
                className="border border-gray-300 rounded px-2 py-1 sm:w-auto"
                onChange={(e) =>
                  setShowEntries_state((prev) => ({
                    ...prev,
                    searchValue: e.target.value,
                  }))
                }
              />
            </div>
          </div>


          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-gray-100">
                  {["#", "Game Name", "Result Date", "Declare Date", "Number"].map((label, i) => (
                    <th
                      key={i}
                      className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 
              ${["#"].includes(label) ? '' : 'cursor-pointer min-w-[130px]'}`}
                      onClick={
                        !["#"].includes(label)
                          ? () => orderDir_handler(i)
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {!["#"].includes(label) && (
                          showEntries_state?.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customLoader_state ? (
                  completeData_state.data.map((history, index) => (
                    <tr key={history._id} className="hover:bg-gray-50 text-sm">
                      <td className="border border-gray-200 px-1.5 py-3">{index + 1}</td>
                      <td className="border border-gray-200 px-1.5 py-3">{history.game_name}</td>
                      <td className="border border-gray-200 px-1.5 py-3">{history.result_date}</td>
                      <td className="border border-gray-200 px-1.5 py-3">{history?.close_decleare_date}</td>
                      <td
                        className={`border border-gray-200 px-1.5 py-3 font-semibold ${history?.close_decleare_date === 'N/A'
                          ? 'text-red-600'
                          : 'text-green-700'
                          }`}
                      >
                        {history?.close_number}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={12} className="text-center py-6">
                      {/* <CustomLoader height="500px" /> */}
                                        <div className="flex items-center justify-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {completeData_state?.recordsFiltered > completeData_state?.limit && <Pagination recordsFiltered={completeData_state?.recordsFiltered} limit={completeData_state?.limit} totalPages={(function () {
            let length = completeData_state?.limit
            let totalRecords = completeData_state?.recordsFiltered
            let totalPages = Math.ceil(totalRecords / length)
            return totalPages
          })()} currentPage_state={currentPage_state['game_result_history']} property_name='game_result_history' setCurrentPage_state={setCurrentPage_state} />}
        </div>
      </div>
    </div>
  )
}

export default Galidisswar_result_history