import type React from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Success_top_right_message from "../../utils/success_top_right_message";
import { options } from "../../utils/otherFix_values";
import { ChevronDown, ChevronUp, PencilLine, Trash2 } from "lucide-react";
import Pagination from "../../components/pagination";
import Fail_top_right_message from "../../utils/fail_top_right_message";
import convertTo24Hour from "../../utils/convertTo24Hour";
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

const Game_name: React.FC = () => {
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
    fieldIndex: 1, // Default to open time sort
    order: 1 // Ascending
  });

  const [currentPage_state, setCurrentPage_state] = useState<{ [key: string]: number }>({
    game_name_management: 1,
  });

  const [customLoader_state, setCustomLoader_state] = useState(false)

  // Parse time function
  const parseTime = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    if (period === 'PM' && hour !== 12) {
      hour += 12;
    } else if (period === 'AM' && hour === 12) {
      hour = 0;
    }
    return hour * 60 + minute;
  };

  let fatchData_obj = {
    firstTime_data: async (pageNum: number) => {
      setCustomLoader_state(false)
      const start = (pageNum - 1) * showEntries_state.length;
      let response = await axiosHandle.post('admin/game-name-list-grid-data', {
        ...showEntries_state,
        start,
        accessing: '4-1'
      }, 'game names')
      if (response && response.success) {
        // Frontend sorting
        const sortedData = [...response.data].sort((a, b) => {
          if (showEntries_state.fieldIndex === 0) { // Game Name
            const dir = showEntries_state.order;
            return dir * a.game_name.localeCompare(b.game_name);
          }

          else if (showEntries_state.fieldIndex === 1) { // Open Time
            const timeA = parseTime(a.open_time);
            const timeB = parseTime(b.open_time);
            if (timeA === timeB) {
              return a.game_name.localeCompare(b.game_name); // Secondary sort by name asc
            }
            const dir = showEntries_state.order;
            return dir * (timeA - timeB);
          }
          else {
            // Default: Open Time asc, then name asc
            const timeA = parseTime(a.open_time);
            const timeB = parseTime(b.open_time);
            if (timeA === timeB) {
              return a.game_name.localeCompare(b.game_name);
            }
            return timeA - timeB;
          }
        });
        setCompleteData_state({ ...response, data: sortedData })
      }
      setCustomLoader_state(true)
    },
    update_game_name_status: async (gameDB_id: string) => {
      let response = await axiosHandle.post('admin/block-data-function', { userDB_id: gameDB_id, collectionName: 'game', document_fieldName: 'status', accessing: '4-1' }, 'game names')
      if (response.success) {
        fatchData_obj.firstTime_data(currentPage_state.game_name_management);
      }
    },

    add_or_update_game: async (gameData: any) => {
      const htmlContent = `
    <div class="text-left space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Game Name</label>
        <input id="game_name" value="${gameData?.game_name || ''}" type="text" placeholder="Enter Game Name"
          class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
      </div>
      <div class="flex gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Open Time</label>
          <input id="open_time" type="time"
            value="${gameData?.open_time ? convertTo24Hour(gameData?.open_time) : ''}"
            class="block w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Close Time</label>
          <input id="close_time" type="time"
            value="${gameData?.close_time ? convertTo24Hour(gameData?.close_time) : ''}"
            class="block w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
      </div>
    </div>
  `;

      const { value: formData } = await Swal.fire({
        title: `<strong class="text-lg">${gameData?.game_name ? 'Update Game' : 'Add Game'}</strong>`,
        html: htmlContent,
        showCancelButton: true,
        confirmButtonText: 'Submit',
        customClass: {
          popup: 'p-6 rounded-lg shadow-lg max-w-xl',
          confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium',
          cancelButton: 'bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded text-sm font-medium',
        },
        focusConfirm: false,
        preConfirm: () => {
          const game_name = (document.getElementById('game_name') as HTMLInputElement)?.value?.trim();
          const open_time = (document.getElementById('open_time') as HTMLInputElement)?.value?.trim();
          const close_time = (document.getElementById('close_time') as HTMLInputElement)?.value?.trim();

          if (!game_name || !open_time || !close_time) {
            Swal.showValidationMessage('All fields are required.');
            return false;
          }

          const open = new Date(`1970-01-01T${open_time}:00`);
          const close = new Date(`1970-01-01T${close_time}:00`);
          if (close <= open) {
            Swal.showValidationMessage('Close time must be after open time.');
            return false;
          }

          return {
            game_name,
            open_time,
            close_time,
          };
        }
      });

      if (formData) {
        const payload = {
          ...formData,
          accessing: '9',
          gameDB_id: gameData?._id || ""
        };

        try {
          const response = await axiosHandle.post('admin/add-update-game', payload, 'game names');

          if (response.success) {
            Success_top_right_message(response.msg);
            fatchData_obj.firstTime_data(currentPage_state.game_name_management);
          } else {
            Fail_top_right_message(response.msg);
          }
        } catch (err: any) {
          Fail_top_right_message(err?.response?.data?.msg || 'Failed to add/update game.');
        }
      }
    },

    market_off_day: async (gameDB_id: string) => {
      let response = await axiosHandle.get(`admin/game-name-list-grid-data-update/${gameDB_id}`, '4-1', 'game names');
      const resultData = response?.results || [];
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

      const htmlContent = `
          <div class="space-y-4 text-left max-h-[70vh] overflow-y-auto pr-1">
        ${days.map((day, index) => {
        const existing = resultData.find((item: any) => item.week_name?.toUpperCase() === day.toUpperCase());
        const isChecked = existing && existing.weekday_status === 1 ? 'checked' : '';
        const openTime = existing ? existing.open_time : '';
        const closeTime = existing ? existing.close_time : '';

        return `
                <div class="flex items-center gap-3">
                  <input type="checkbox" id="day-${index}" ${isChecked} class="h-4 w-4 text-blue-600" />
                  <label for="day-${index}" class="w-24 text-sm font-medium">${day}</label>
                  <div class="flex items-center gap-2">
                    <label class="text-xs text-gray-600">Open Time</label>
                    <input type="time" id="open-${index}" value="${openTime}" class="border rounded px-2 py-1 text-sm" />
                    <label class="text-xs text-gray-600">Close Time</label>
                    <input type="time" id="close-${index}" value="${closeTime}" class="border rounded px-2 py-1 text-sm" />
                  </div>
                </div>
              `;
      }).join('')}
          </div>
        `;

      const { value: formData } = await Swal.fire({
        title: '<strong class="text-lg">Market Off Day</strong>',
        html: htmlContent,
        showCancelButton: true,
        confirmButtonText: 'Update',
        customClass: {
          popup: 'p-6 rounded-lg shadow max-w-xl',
          confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium',
          cancelButton: 'bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded text-sm font-medium',
        },
        focusConfirm: false,
        preConfirm: () => {
          const result: any[] = [];
          const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

          for (let i = 0; i < 7; i++) {
            const isChecked = (document.getElementById(`day-${i}`) as HTMLInputElement)?.checked;
            const openTime = (document.getElementById(`open-${i}`) as HTMLInputElement)?.value;
            const closeTime = (document.getElementById(`close-${i}`) as HTMLInputElement)?.value;

            const dayName = dayNames[i];

            if (isChecked) {
              if (!openTime || !closeTime) {
                Swal.showValidationMessage(`Please provide open and close time for ${dayName}`);
                return false;
              }

              const open = new Date(`1970-01-01T${openTime}:00`);
              const close = new Date(`1970-01-01T${closeTime}:00`);

              if (close <= open) {
                Swal.showValidationMessage(`Close time must be after open time on ${dayName}`);
                return false;
              }

              result.push({
                name: dayName,
                open_time: openTime,
                close_time: closeTime,
                status: 1
              });
            } else {
              result.push({
                name: dayName,
                status: 0
              });
            }
          }

          return result;
        }
      });
      if (formData) {
        const payload = { ...formData, accessing: '9', gameDB_id };
        try {
          const response = await axiosHandle.post('admin/add-off-day', payload, 'game names');
          if (response.success) {
            fatchData_obj.firstTime_data(currentPage_state.game_name_management);
            Success_top_right_message(response.msg);
          } else {
            Swal.fire('Failed', response.msg, 'error');
          }
        } catch (err: any) {
          Swal.fire('Error', err.response?.data?.msg || 'Something went wrong', 'error');
        }
      }
    },

    delete_game: async (gameDB_id: string) => {
      const confirm = await Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to delete this Game?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      });

      if (!confirm.isConfirmed) return;

      const response = await axiosHandle.post(
        `admin/delete-game-name`,
        { gameDB_id, accessing: '9' },
        'game names'
      );

      if (response.success) {
        fatchData_obj.firstTime_data(currentPage_state.game_name_management);
        Success_top_right_message(response.msg);
      } else {
        Swal.fire('Failed', response.msg, 'error');
      }
    }
  }

  const orderDir_handler = (index: number) => {
    setShowEntries_state(prev => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1
    }));
    // Reset to page 1 on sort change
    setCurrentPage_state(prev => ({ ...prev, game_name_management: 1 }));
  };

  useEffect(() => {
    fatchData_obj.firstTime_data(currentPage_state.game_name_management)
  }, [showEntries_state]);

  useEffect(() => {
    fatchData_obj.firstTime_data(currentPage_state.game_name_management)
  }, [currentPage_state])

  return (
    <div className="mx-auto bg-white shadow rounded-lg p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Game Name List</h2>
        <button onClick={() => fatchData_obj.add_or_update_game('')} className="bg-blue-500 cursor-pointer hover:bg-blue-600 text-white px-4 py-2 rounded">
          Add Game
        </button>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-4 flex-wrap">
        <div className="flex items-center text-sm text-gray-600 mt-4">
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
        <div className="flex items-center text-sm mt-4">
          <label htmlFor="search" className="text-sm mr-2 text-gray-600">Search:</label>
          <input
            id="search"
            type="text"
            placeholder="Search here..."
            className="border border-gray-300 rounded px-2 py-1"
            onChange={(e) =>
              setShowEntries_state((prev) => ({
                ...prev,
                searchValue: e.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse min-w-[800px] text-sm text-left">
          <thead>
            <tr className="bg-gray-100">
              {[
                "#",
                "Game Name",
                "Today Open",
                "Today Close",
                "Status",
                "Market Status",
                "Action",
              ].map((label, i) => {
                const isSortable = i === 1 || i === 2;
                const currentFieldIndex = i - 1;
                const isCurrentSort = isSortable && showEntries_state.fieldIndex === currentFieldIndex;
                return (
                  <th
                    key={i}
                    className={`border border-gray-300 px-3 py-3 font-medium text-gray-700 ${isSortable ? "cursor-pointer min-w-[130px]" : "min-w-[100px]"}`}
                    onClick={isSortable ? () => orderDir_handler(i) : undefined}
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {isCurrentSort && (
                        showEntries_state.order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {customLoader_state ? (
              completeData_state.data.map((value, index) => (
                <tr key={value._id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-3">{((currentPage_state.game_name_management - 1) * showEntries_state.length) + index + 1}</td>
                  <td className="border border-gray-200 px-3 py-3 select-text">{value.game_name}</td>
                  <td className="border border-gray-200 px-3 py-3 select-text">{value.open_time}</td>
                  <td className="border border-gray-200 px-3 py-3 select-text">{value.close_time}</td>
                  <td className="border border-gray-200 px-3 py-3">
                    <span
                      className={`px-2 py-1 cursor-pointer rounded text-xs font-semibold ${value.status === 1
                        ? "text-green-600 bg-green-100"
                        : "text-red-600 bg-red-100"
                        }`}
                      onClick={() => fatchData_obj.update_game_name_status(value._id)}
                    >
                      {value.status === 1 ? "Activate" : "Inactivate"}
                    </span>
                  </td>
                  <td className="border border-gray-200 px-3 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${value.market_status === 1
                        ? "text-green-600 "
                        : "text-red-600 "
                        }`}
                    >
                      {value.market_status === 1 ? "Open Today" : "Close Today"}
                    </span>
                  </td>
                  <td className="border border-gray-200 px-3 py-3">
                    <div className="flex flex-wrap items-center gap-2 min-w-[220px]">
                      <button
                        className="px-3 cursor-pointer py-1 rounded text-xs font-semibold bg-blue-600 text-white hover:bg-blue-800 transition"
                        onClick={() => fatchData_obj.market_off_day(value._id)}
                      >
                        Market Off Day
                      </button>

                      <button
                        className="p-1 cursor-pointer rounded hover:bg-gray-200 transition"
                        onClick={() => fatchData_obj.add_or_update_game(value)}
                        title="Edit"
                      >
                        <PencilLine size={16} className="text-gray-600" />
                      </button>

                      <button
                        className="p-1 rounded cursor-pointer hover:bg-gray-200 transition"
                        onClick={() => fatchData_obj.delete_game(value._id)}
                        title="Delete"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-6">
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
      {completeData_state?.recordsFiltered > showEntries_state?.length && <Pagination recordsFiltered={completeData_state?.recordsFiltered} limit={showEntries_state?.length} totalPages={(function () {
        let length = showEntries_state?.length
        let totalRecords = completeData_state?.recordsFiltered
        let totalPages = Math.ceil(totalRecords / length)
        return totalPages
      })()} currentPage_state={currentPage_state['game_name_management']} property_name='game_name_management' setCurrentPage_state={setCurrentPage_state} />}
    </div>
  );
}

export default Game_name;