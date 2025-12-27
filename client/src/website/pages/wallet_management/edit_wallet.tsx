// ✅ Updated EditWallet.tsx
import { useEffect, useState } from "react";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { Pencil, ChevronDown, ChevronUp } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";

// const ExportButton = (await import("../../components/ExportButton")).default;
import ExportButton from "../../components/ExportButton";


type ShowEntries_state = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
};
interface UserRow {
  _id: string;
  mobile: string;
  name: string;
  balance: number;
  withdrawLimit: number;
}

type CompleteDataState = {
  data: any[];
  recordsFiltered: number;
  limit: number;
};

const EditWallet: React.FC = () => {

  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);


  const [withdrawLimitData, setWithdrawLimitData] = useState<number>(0);
  const [withdrawLimitChangeRemark, setWithdrawLimitChangeRemark] = useState<string>('');

  const [completeData_state, setCompleteData_state] = useState<CompleteDataState>({
    recordsFiltered: 0,
    limit: 10,
    data: [],
  });


  const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    wallet_limit: 1,
  });

  const [sortConfig] = useState<{
    key: keyof UserRow;
    direction: "asc" | "desc";
  } | null>(null);

  const [customLoader_state, setCustomLoader_state] = useState(false);


  const userListData = async () => {
    setCustomLoader_state(true);
    const response = await axiosHandle.post(
      "admin/user-list-grid-data",
      { ...showEntries_state, start: currentPage_state, accessing: "7-2" },
      "user management"
    );
    console.log("response ", response);

    setCompleteData_state(response); setCustomLoader_state(false);
  }

  const getWithdrawLimit = async () => {
    const response = await axiosHandle.get(
      "admin/getFixValue",
      // { accessing: "7-2", WL: true },
      "user management",
      '7-2'
    );
    // console.log("Withdraw Limit response ", response.data);
    setWithdrawLimitData(response?.data?.withdrawLimit ?? 0);
    setWithdrawLimitChangeRemark(response?.data?.withdrawLimitChangeRemark ?? 0);
  }


  // ✅ Sorting
  // const handleSort = (key: keyof UserRow) => {
  //   let direction: "asc" | "desc" = "asc";
  //   if (sortConfig?.key === key && sortConfig.direction === "asc") {
  //     direction = "desc";
  //   }
  //   setSortConfig({ key, direction });
  // };
  // Sorting handler: set fieldIndex to header index and toggle order
  const orderDir_handler = (index: number) => {
    // index is header index in the rendered header array

    if (index !== 4) {
      setShowEntries_state((prev) => ({
        ...prev,
        order: prev.order === 1 ? -1 : 1,
        fieldIndex: index,
      }));
      console.log("fieldIndex-", showEntries_state.fieldIndex);
    };
  }

  const sortedData = [...completeData_state.data];
  if (sortConfig !== null) {
    console.log("sortConfig", sortConfig);
    sortedData.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  }

  // ✅ Search filter
  const filteredData = sortedData.filter((item) => {
    const searchValue = showEntries_state.searchValue.toLowerCase();

    return (
      String(item.mobile ?? "").toLowerCase().includes(searchValue) ||
      String(item.name ?? "").toLowerCase().includes(searchValue)
    );

  });

  // ✅ Pagination logic
  const start = (currentPage_state.wallet_limit - 1) * showEntries_state.length;
  const end = start + showEntries_state.length;
  const paginatedData = filteredData.slice(start, end);
  // console.log("paginatedData", paginatedData);

  const data_state = {
    data: [...paginatedData],
    recordsFiltered: filteredData.length,
    limit: showEntries_state.length,
  };

  console.log("data_state", data_state);
  // ✅ Compact Styled Swal Modal for Points with Note
  const handlePointsModal = (user: UserRow) => {
    Swal.fire({
      title: `
      <div class="text-base font-semibold text-gray-800">
        Update Balance for <span class="text-blue-600">${user.name}</span>
      </div>
    `,
      html: `
      <div class="space-y-3">
        <div>
          <label class="block text-xs text-gray-600 mb-1">Amount</label>
          <input type="number" id="pointsAmount" 
            class="w-full border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="Enter amount" />
        </div>
        <div>
          <label class="block text-xs text-gray-600 mb-1">Type</label>
          <select id="pointsType" 
            class="w-full border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 outline-none">
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>
        </div>
        <div>
          <label class="block text-xs text-gray-600 mb-1">Reason/Note</label>
          <textarea id="pointsNote" 
            class="w-full border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="Enter reason for this adjustment"
            rows="3"></textarea>
        </div>
      </div>
    `,
      width: "400px", // Slightly wider to accommodate note field
      padding: "1rem",
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Save",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-lg shadow-lg p-4",
        confirmButton:
          "bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs font-medium",
        cancelButton:
          "bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs font-medium ml-2",
      },
      preConfirm: () => {
        const amount = (
          document.getElementById("pointsAmount") as HTMLInputElement
        ).value;
        const type = (
          document.getElementById("pointsType") as HTMLSelectElement
        ).value;
        const note = (
          document.getElementById("pointsNote") as HTMLTextAreaElement
        ).value;

        if (!amount) {
          Swal.showValidationMessage("Please enter an amount");
          return false;
        }
        if (!note) {
          Swal.showValidationMessage(
            "Please provide a reason for this adjustment"
          );
          return false;
        }
        return { amount, type, note };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        console.log("Points Updated:", result.value);
        // Here you would typically send this data to your backend API
        Swal.fire({
          icon: "success",
          title: "Balance Updated 🎉",
          html: `
          <div class="text-sm">
            <p>${result.value?.amount} points ${result.value?.type}ed successfully!</p>
            <p class="mt-2 text-gray-600">Reason: ${result.value?.note}</p>
          </div>
        `,
          confirmButtonColor: "#16A34A",
        });
      }
    });
  };

  // ✅ Compact Styled Swal Modal for Withdraw Limit with Note
  const handleWithdrawModal = () => {
    Swal.fire({
      title: `
      <div class="text-base font-semibold text-gray-800">
        Edit Withdraw Limit for All Users</span>
      </div>
    `,
      html: `
      <div class="space-y-3">
        <div>
          <label class="block text-xs text-gray-600 mb-1">Withdraw Limit</label>
         <input 
            type="number" 
            id="withdrawLimitInput"
            class="w-full border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 outline-none"
            value="${withdrawLimitData}" 
            min="0" 
            max="10" 
            oninput="if(this.value > 10) this.value = 10; if(this.value < 0) this.value = 0;"
            />
            </div>
            <div>
            <label class="block text-xs text-gray-600 mb-1">Reason/Note</label>
            <textarea id="withdrawNote" 
            class="w-full border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 outline-none"
            placeholder="Enter reason for changing withdraw limit"
            rows="3">${withdrawLimitChangeRemark}</textarea>
        </div>
      </div>
    `,
      width: "400px", // Slightly wider to accommodate note field
      padding: "1rem",
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Update",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-lg shadow-lg p-4",
        confirmButton:
          "bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium",
        cancelButton:
          "bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs font-medium ml-2",
      },
      preConfirm: () => {
        const value = (
          document.getElementById("withdrawLimitInput") as HTMLInputElement
        ).value;
        const note = (
          document.getElementById("withdrawNote") as HTMLTextAreaElement
        ).value;

        if (!value) {
          Swal.showValidationMessage("Please enter a withdraw limit");
          return false;
        }
        if (!note) {
          Swal.showValidationMessage("Please provide a reason for this change");
          return false;
        }
        return { value, note };
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        console.log("Withdraw Limit Updated:", result.value);

        // updateWithdrawLimit(result.value?.value, result.value?.note);

        try {
          const updatedData = await axiosHandle.post(
            "admin/add-admin-fix-values-with-maintainence",
            { accessing: "7-2", withdrawLimit: result.value?.value, withdrawLimitChangeRemark: result.value?.note },
            "user management"
          );
          getWithdrawLimit();
          console.log("Updated Withdraw Limit response ", updatedData);

        } catch (error) {
          console.error("Error updating withdraw limit:", error);
        }



        // Here you would typically send this data to your backend API
        Swal.fire({
          icon: "success",
          title: "Withdraw Limit Updated ✅",
          html: `
          <div class="text-sm">
            <p>New limit set to ${result.value?.value}</p>
            <p class="mt-2 text-gray-600">Reason: ${result.value?.note}</p>
          </div>
        `,
          confirmButtonColor: "#2563EB",
        });
      }
    });
  };

  useEffect(() => {
    userListData();
    getWithdrawLimit();
  }, []);

  useEffect(() => {
    userListData();
    getWithdrawLimit();
  }, [showEntries_state]);

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Edit Wallet
          </h2>

          <ExportButton
            headers={["ID", "Mobile", "Name", "Balance", "Withdraw Limit"]}
            rows={filteredData.map((user, index) => [
              index + 1,
              user.mobile,
              user.name,
              user.balance,
              user.withdrawLimit,
            ])}
            fileName="wallet_report"
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none"
              value={showEntries_state.length}
              onChange={(e) =>
                setShowEntries_state((prev) => ({
                  ...prev,
                  length: Number(e.target.value),
                }))
              }
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm rounded"
              value={showEntries_state.searchValue}
              onChange={(e) =>
                setShowEntries_state((prev) => ({
                  ...prev,
                  searchValue: e.target.value,
                }))
              }
              placeholder="Search user..."
            />
          </div>
        </div>

        {/* Table */}
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {(
                  [
                    "ID",
                    "Mobile",
                    "Name",
                    "Balance",
                    "Withdraw Limit",
                  ]
                ).map((label, key) => (
                  <th
                    key={key}
                    onClick={() => orderDir_handler(key)}
                    className="border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Balance"].includes(label) &&
                        (showEntries_state.fieldIndex === key ? (
                          showEntries_state.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )
                        ) : (
                          <ChevronDown size={16} className="opacity-30" />
                        ))}

                      {/* ✅ Show Pencil only in column headers */}
                      {label === "Balance" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation(); // prevent sorting trigger
                            handlePointsModal({} as UserRow); // no user passed
                          }}
                        >
                          <Pencil size={14} className="text-gray-600" />
                        </button>
                      )}
                      {label === "Withdraw Limit" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleWithdrawModal();
                          }}
                        >
                          <Pencil size={14} className="text-gray-600" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {!customLoader_state ? (
                data_state.data.map((user, index) => (
                  <tr key={user?._id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-2.5 py-3">
                      {start + index + 1}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {user?.mobile}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {user?.user_name}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {user?.wallet_balance}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {withdrawLimitData ?? 0}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-6">
                    {/* <CustomLoader height="400px" /> */}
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
        {data_state.recordsFiltered > data_state.limit && (
          <Pagination
            recordsFiltered={data_state.recordsFiltered}
            limit={data_state.limit}
            totalPages={Math.ceil(
              data_state.recordsFiltered / data_state.limit
            )}
            currentPage_state={currentPage_state.wallet_limit}
            property_name="wallet_limit"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </div>
    </div>
  );
};

export default EditWallet;
