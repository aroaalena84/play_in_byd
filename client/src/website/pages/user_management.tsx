import { Check, ChevronDown, ChevronUp, Eye, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AxiosHandle from "../utils/axiosHandle";
import { options } from "../utils/otherFix_values";
import Pagination from "../components/pagination";
// import CustomLoader from "../components/CustomLoader";
import { exportDataUtil } from "../utils/exportButton";
import { useGlobalContext } from "../context/globle_context";

type ShowEntries_state = {
  start: number;
  length: number;
  searchValue: string;
  fieldIndex: number;
  order: number;
};

type CompleteDataState = {
  data: any[];
  recordsFiltered: number;
  limit: number;
};

const User_management: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [completeData_state, setCompleteData_state] =
    useState<CompleteDataState>({
      recordsFiltered: 0,
      limit: 10,
      data: [],
    });

  const [showEntries_state, setShowEntries_state] = useState<ShowEntries_state>(
    {
      start: 0,
      length: 10,
      searchValue: "",
      fieldIndex: 0,
      order: -1,
    }
  );

  const [customLoader_state, setCustomLoader_state] = useState(false);
  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    user_management: 1,
  });
  const [editWalletId_state, setEditWalletId_state] = useState<string | null>(
    null
  );
  const [walletInput_state, setWalletInput_state] = useState<string>("");
  // const [selectedstatus, setSelectedstatus] = useState("All");
  const { selectedstatus, setSelectedstatus } = useGlobalContext();

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchData_obj = {
    firstTime_data: async (currentPage_state: number) => {
      setCustomLoader_state(false);
      // setSelectedstatus('all');
      const response = await axiosHandle.post(
        `admin/user-list-grid-data`,
        {
          ...showEntries_state,
          start: currentPage_state,
          selectedstatus,
          accessing: "2",
        },
        "user management"
      );
      console.log("response ", response);

      setCompleteData_state(response);
      setCustomLoader_state(true);
    },

    update_user_status: async (
      adminDB_id: string,
      document_fieldName: string
    ) => {
      const response = await axiosHandle.post(
        "admin/block-data-function",
        {
          userDB_id: adminDB_id,
          collectionName: "user",
          document_fieldName,
          accessing: "2",
        },
        "user management"
      );
      if (response.success) {
        setCompleteData_state((prev) => {
          const updatedData = prev.data.map((item) => {
            if (item._id === adminDB_id) {
              return {
                ...item,
                [document_fieldName]: item[document_fieldName] === 1 ? 0 : 1,
              };
            }
            return item;
          });

          return {
            ...prev,
            data: updatedData,
          };
        });
      }
    },

    update_wallet: async (userId: string, newBalance: string) => {
      const response = await axiosHandle.post(
        "admin/user-update-wallet",
        {
          userDB_id: userId,
          new_balance: Number(newBalance),
          accessing: "2",
        },
        "wallet update"
      );

      if (response.success) {
        // local state update
        setCompleteData_state((prev) => {
          const updatedData = prev.data.map((item) =>
            item._id === userId ? { ...item, wallet_balance: newBalance } : item
          );
          return { ...prev, data: updatedData };
        });

        setEditWalletId_state(null);
        setWalletInput_state("");
      }
    },
  };

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
  };

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.user_management);
  }, [showEntries_state, selectedstatus]);

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.user_management);
  }, [currentPage_state]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setExportDropdownOpen(false);
      }
    };

    if (exportDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [exportDropdownOpen]);
  // useEffect(()=>{
  //   fetchData_obj.firstTime_data();
  // },[selectedstatus]);

  const exportData = (type: string) => {
    const headers = [
      "S.no",
      "User Name",
      "Mobile",
      "Email",
      "Date",
      "Balance",
      "Is Agent",
      "Betting",
      "Transfer",
      "Active",
    ];
    const rows = completeData_state.data.map((u, i) => [
      i + 1,
      u.user_name,
      u.mobile,
      u.email,
      u.last_update,
      u.security_pin,
      u.wallet_balance,
      u.is_agent === 0 ? "No" : "Yes",
      u.betting_status === 0 ? "No" : "Yes",
      u.transfer_point_status === 0 ? "No" : "Yes",
      u.status === 0 ? "No" : "Yes",
    ]);

    if (type === "copy") {
      exportDataUtil(type, headers, rows, "user_management");
    }

    if (type === "excel" || type === "csv") {
      exportDataUtil(type, headers, rows, "user_management");
    }

    if (type === "pdf") {
      exportDataUtil(type, headers, rows, "user_management");
    }

    if (type === "print") {
      exportDataUtil(type, headers, rows, "user_management");
    }
    setExportDropdownOpen(false);
  };

  return (
    <div className="min-h-screen ">
      <div className="flex items-center justify-between ">
        <h1 className="font-bold text-gray-800 text-lg">
          {selectedstatus} User List
        </h1>
        <div className="flex justify-end items-center">
          {/* Export Button with Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
            >
              Export
            </button>
            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
                {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => exportData(opt.toLowerCase())}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm mt-4">
        <div className="p-4 sm:p-6">
          {/* Controls */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <label htmlFor="entries" className="mr-2">
                Show
              </label>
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
            <div className="flex items-center space-x-4">
              {/* Active Inactive users */}
              <div className="flex items-center text-sm">
                <label htmlFor="status" className="mr-2 text-gray-600">
                  Select Status:
                </label>
                <select
                  id="status"
                  value={selectedstatus}
                  onChange={(e) => setSelectedstatus(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1"
                >
                  <option value="All">All</option>
                  {["Active", "Banned"].map((game, idx) => (
                    <option key={idx} value={game}>
                      {game}
                    </option>
                  ))}
                </select>
              </div>
              {/* Search box */}
              <div className="flex items-center text-sm">
                <label htmlFor="search" className="mr-2 text-gray-600">
                  Search:
                </label>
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
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  {[
                    "S.no",
                    "Name",
                    "Mobile",
                    "MPin",
                    "Wallet",
                    "Device ID",
                    "Registered Date",
                    "Last Update",
                    "Active",
                    "Action",
                  ].map((label, i) => (
                    <th
                      key={i}
                      className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${["S.no", "MPin",
                        "Device ID", "Action"].includes(label)
                        ? ""
                        : "cursor-pointer"
                        }`}
                      onClick={
                        !["S.no", "MPin",
                          "Device ID", "Action"].includes(label)
                          ? () => orderDir_handler(i)
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        {!["S.no", "MPin",
                          "Device ID", "Action"].includes(label) &&
                          (showEntries_state?.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          ))}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customLoader_state ? (
                  completeData_state.data.map((user, index) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-1.5 py-3 text-sm">
                        {index + 1}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm text-blue-600 font-medium">
                        <Link to={`/dashboard/view-user/${user._id}`}>
                          <span className="hover:underline cursor-pointer">
                            {user.user_name}
                          </span>
                        </Link>
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm select-text">
                        {user.mobile}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm select-text">
                        {user?.security_pin || "-"}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm flex items-center gap-2">
                        {/* Wallet with Edit Mode */}
                        {editWalletId_state === user._id ? (
                          <>
                            <input
                              type="number"
                              value={walletInput_state}
                              onChange={(e) =>
                                setWalletInput_state(e.target.value)
                              }
                              className="w-20 border rounded px-1 py-0.5 text-sm"
                            />
                            <button
                              className="text-green-500 hover:text-green-700 cursor-pointer"
                              onClick={() =>
                                fetchData_obj.update_wallet(
                                  user._id,
                                  walletInput_state
                                )
                              }
                            >
                              <Check size={16} />
                            </button>
                            <button
                              className="text-red-500 hover:text-red-700 cursor-pointer"
                              onClick={() => setEditWalletId_state(null)}
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="select-text">
                              {Math.round(user.wallet_balance) || 0}
                            </span>
                            <button
                              className="text-green-500 hover:text-green-700 cursor-pointer"
                              onClick={() => {
                                setEditWalletId_state(user._id);
                                setWalletInput_state(
                                  user.wallet_balance?.toString() || ""
                                );
                              }}
                            >
                              {/* <Pencil size={16} /> */}
                            </button>
                          </>
                        )}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm select-text">
                        {user.device_id || "IGDIFK"}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm select-text">
                        {user.insert_date || "25-08-2025 , 05:52 PM"}
                      </td>
                      <td className="border border-gray-200 px-1.5 py-3 text-sm select-text">
                        {user.last_update || "25-08-2025 , 05:52 PM"}
                      </td>

                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        <button
                          className={`px-2 py-1 rounded text-xs cursor-pointer font-semibold transition duration-150 ${user.status === 0
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-600"
                            }`}
                          onClick={() =>
                            fetchData_obj.update_user_status(user._id, "status")
                          }
                        >
                          {user.status === 0 ? "No" : "Yes"}
                        </button>
                      </td>

                      <td className="border border-gray-200 px-1.5 py-3 text-sm">
                        <Link
                          className="text-blue-500 hover:text-blue-700"
                          to={`/dashboard/view-user/${user._id}`}
                        >
                          <Eye size={16} />
                        </Link>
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
          {completeData_state?.recordsFiltered > completeData_state?.limit && (
            <Pagination
              recordsFiltered={completeData_state?.recordsFiltered}
              limit={completeData_state?.limit}
              totalPages={(function () {
                const length = completeData_state?.limit;
                const totalRecords = completeData_state?.recordsFiltered;
                const totalPages = Math.ceil(totalRecords / length);
                return totalPages;
              })()}
              currentPage_state={currentPage_state["user_management"]}
              property_name="user_management"
              setCurrentPage_state={setCurrentPage_state}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default User_management;
