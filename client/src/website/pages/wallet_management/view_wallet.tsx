import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { User, History, X, ChevronDown, ChevronUp } from "lucide-react";
import ExportButton from "../../components/ExportButton";
import Modal from "../../components/Modal";
import { useGlobalContext } from "../../context/globle_context"; // to control admin access

type CompleteDataState = {
  data: any[];
  recordsFiltered: number;
  limit: number;
};

const View_wallet: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);
  const { userAccess_array_state_context } = useGlobalContext();

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    wallet: 1,
    cdHistory: 1,
    pgHistory: 1,
    history: 1,
  });

  const [completeData_state, setCompleteData_state] =
    useState<CompleteDataState>({
      recordsFiltered: 0,
      limit: 10,
      data: [],
    });

  // Modal states
  const [modalStates, setModalStates] = useState({
    cdHistory: false,
    pgHistory: false,
    history: false,
  });

  const [modalEntries, setModalEntries] = useState({
    cdHistory: 10,
    pgHistory: 25,
    history: 10,
  });

  const [modalSearch, setModalSearch] = useState({
    cdHistory: "",
    pgHistory: "",
    history: "",
  });

  const [customLoader_state, setCustomLoader_state] = useState(false);
  const [currId, setCurrId] = useState<string>("");
  const [modaltype, setModaltype] = useState<string>("");
  console.log("🚀 ~ View_wallet ~ modaltype:", modaltype)

  // CD History states
  const [cdSort, setCdSort] = useState({ fieldIndex: 0, order: -1 });
  const [cdLoader, setCdLoader] = useState(false);
  const [cdCompleteData, setCdCompleteData] = useState<CompleteDataState>({
    data: [],
    recordsFiltered: 0,
    limit: 10,
  });

  // PG History states
  const [pgSort, setPgSort] = useState({ fieldIndex: 0, order: -1 });
  const [pgLoader, setPgLoader] = useState(false);
  const [pgCompleteData, setPgCompleteData] = useState<CompleteDataState>({
    data: [],
    recordsFiltered: 0,
    limit: 25,
  });

  // History states
  const [historySort, setHistorySort] = useState({ fieldIndex: 0, order: -1 });
  const [historyLoader, setHistoryLoader] = useState(false);
  const [historyCompleteData, setHistoryCompleteData] = useState<CompleteDataState>({
    data: [],
    recordsFiltered: 0,
    limit: 10,
  });

  const userListData = async () => {
    setCustomLoader_state(true);
    try {
      const payload = {
        ...showEntries_state,
        start: currentPage_state.wallet,
        accessing: "7-1",
      };
      const response = await axiosHandle.post(
        "admin/user-list-grid-data",
        payload,
        "user management"
      );

      if (response && response.success !== false) {
        setCompleteData_state({
          data: response.data || [],
          recordsFiltered: response.recordsFiltered || 0,
          limit: response.limit || showEntries_state.length,
        });
      } else {
        console.warn("Invalid response from user list API", response);
        setCompleteData_state({
          data: [],
          recordsFiltered: 0,
          limit: showEntries_state.length,
        });
      }
    } catch (error) {
      console.error("Error fetching user list", error);
      setCompleteData_state({
        data: [],
        recordsFiltered: 0,
        limit: showEntries_state.length,
      });
    } finally {
      setCustomLoader_state(false);
    }
  };

  // Main table fetch on changes
  useEffect(() => {
    userListData();
  }, [
    showEntries_state.searchValue,
    showEntries_state.length,
    showEntries_state.fieldIndex,
    showEntries_state.order,
    currentPage_state.wallet,
  ]);

  // CD History fetch
  const fetchCdHistoryData = async () => {
    if (!currId || !modalStates.cdHistory) return;
    setCdLoader(true);
    try {
      const payload = {
        length: modalEntries.cdHistory,
        start: currentPage_state.cdHistory,
        searchValue: modalSearch.cdHistory?.trim() || "",
        fieldIndex: cdSort.fieldIndex,
        order: cdSort.order,
        type: 0,
        accessing: "7-1",
      };
      const resp = await axiosHandle.post(
        `admin/user-wallet-transaction-history-data-table-grid-data/${currId}`,
        payload,
        "get C/D History"
      );
      if (resp && resp.success !== false) {
        setCdCompleteData({
          data: resp.data || [],
          recordsFiltered: resp.recordsFiltered || 0,
          limit: resp.limit || modalEntries.cdHistory,
        });
      } else {
        setCdCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.cdHistory });
      }
    } catch (error) {
      console.log("Error in fetching C/D History data ", error);
      setCdCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.cdHistory });
    } finally {
      setCdLoader(false);
    }
  };

  useEffect(() => {
    fetchCdHistoryData();
  }, [currentPage_state.cdHistory, modalEntries.cdHistory, modalSearch.cdHistory, cdSort, currId, modalStates.cdHistory]);

  // PG History fetch
  const fetchPgHistoryData = async () => {
    if (!currId || !modalStates.pgHistory) return;
    setPgLoader(true);
    try {
      const payload = {
        length: modalEntries.pgHistory,
        start: currentPage_state.pgHistory,
        searchValue: modalSearch.pgHistory?.trim() || "",
        fieldIndex: pgSort.fieldIndex,
        order: pgSort.order,
        type: 5,
        accessing: "7-1",
      };
      const resp = await axiosHandle.post(
        `admin/user-wallet-transaction-history-data-table-grid-data/${currId}`,
        payload,
        "getP/G History"
      );
      if (resp && resp.success !== false) {
        setPgCompleteData({
          data: resp.data || [],
          recordsFiltered: resp.recordsFiltered || 0,
          limit: resp.limit || modalEntries.pgHistory,
        });
      } else {
        setPgCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.pgHistory });
      }
    } catch (error) {
      console.log("Error in fetching P/G History data ", error);
      setPgCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.pgHistory });
    } finally {
      setPgLoader(false);
    }
  };

  useEffect(() => {
    fetchPgHistoryData();
  }, [currentPage_state.pgHistory, modalEntries.pgHistory, modalSearch.pgHistory, pgSort, currId, modalStates.pgHistory]);

  // History fetch
  const fetchHistoryData = async () => {
    if (!currId || !modalStates.history) return;
    setHistoryLoader(true);
    try {
      const payload = {
        length: modalEntries.history,
        start: currentPage_state.history,
        searchValue: modalSearch.history?.trim() || "",
        fieldIndex: historySort.fieldIndex,
        order: historySort.order,
        type: 0,
        accessing: "7-1",
      };
      const resp = await axiosHandle.post(
        `admin/user-wallet-transaction-history-data-table-grid-data/${currId}`,
        payload,
        "get History"
      );
      if (resp && resp.success !== false) {
        setHistoryCompleteData({
          data: resp.data || [],
          recordsFiltered: resp.recordsFiltered || 0,
          limit: resp.limit || modalEntries.history,
        });
      } else {
        setHistoryCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.history });
      }
    } catch (error) {
      console.log("Error in fetching History data ", error);
      setHistoryCompleteData({ data: [], recordsFiltered: 0, limit: modalEntries.history });
    } finally {
      setHistoryLoader(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, [currentPage_state.history, modalEntries.history, modalSearch.history, historySort, currId, modalStates.history]);

  // Sort handlers
  const handleCdSort = (index: number) => {
    setCdSort((prev) => {
      const newOrder = prev.fieldIndex === index && prev.order === 1 ? -1 : 1;
      return { fieldIndex: index, order: newOrder };
    });
    setCurrentPage_state((prev) => ({ ...prev, cdHistory: 1 }));
  };

  const handlePgSort = (index: number) => {
    setPgSort((prev) => {
      const newOrder = prev.fieldIndex === index && prev.order === 1 ? -1 : 1;
      return { fieldIndex: index, order: newOrder };
    });
    setCurrentPage_state((prev) => ({ ...prev, pgHistory: 1 }));
  };

  const handleHistorySort = (index: number) => {
    setHistorySort((prev) => {
      const newOrder = prev.fieldIndex === index && prev.order === 1 ? -1 : 1;
      return { fieldIndex: index, order: newOrder };
    });
    setCurrentPage_state((prev) => ({ ...prev, history: 1 }));
  };

  // Modal handlers
  const openModal = (modalType: string, ID: string) => {
    setCurrId(ID);
    setModalStates((prev) => ({ ...prev, [modalType]: true }));

    // Reset pagination and search for the specific modal
    if (modalType === "cdHistory") {
      setCurrentPage_state((prev) => ({ ...prev, cdHistory: 1 }));
      setModalSearch((prev) => ({ ...prev, cdHistory: "" }));
      setCdSort({ fieldIndex: 0, order: -1 });
    } else if (modalType === "pgHistory") {
      setCurrentPage_state((prev) => ({ ...prev, pgHistory: 1 }));
      setModalSearch((prev) => ({ ...prev, pgHistory: "" }));
      setPgSort({ fieldIndex: 0, order: -1 });
    } else if (modalType === "history") {
      setCurrentPage_state((prev) => ({ ...prev, history: 1 }));
      setModalSearch((prev) => ({ ...prev, history: "" }));
      setHistorySort({ fieldIndex: 0, order: -1 });
    }
  };

  const closeModal = (modalType: string) => {
    setModalStates((prev) => ({ ...prev, [modalType]: false }));
  };

  // Main table sort handler
  const orderDir_handler = (modaltype: string, index: number) => {
    setModaltype(modaltype);
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.fieldIndex === index && prev.order === 1 ? -1 : 1,
      fieldIndex: index,
    }));
    setCurrentPage_state((prev) => ({ ...prev, wallet: 1 }));
  };

  // Compute S.No for main table
  const getMainSNo = (index: number) => {
    return (currentPage_state.wallet - 1) * completeData_state.limit + index + 1;
  };

  // Compute showing text for tables
  const getShowingText = (currentPage: number, limit: number, recordsFiltered: number, dataLength: number) => {
    if (recordsFiltered === 0) return "Showing 0 to 0 of 0 entries";
    const startEntry = (currentPage - 1) * limit + 1;
    const endEntry = Math.min(startEntry + dataLength - 1, recordsFiltered);
    return `Showing ${startEntry} to ${endEntry} of ${recordsFiltered} entries`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        {/* Header with Export */}
        <div className="flex flex-wrap justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">View Wallet</h2>
          <ExportButton
            headers={["S.No", "Mobile", "Name", "Balance", "Last Update"]}
            rows={completeData_state.data.map((wallet, index) => [
              getMainSNo(index),
              wallet.mobile,
              wallet.user_name,
              `₹${wallet.wallet_balance}`,
              wallet.last_update,
            ])}
            fileName="wallet_report"
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          {/* Show Entries */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show</span>
            <select
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none"
              value={showEntries_state.length}
              onChange={(e) => {
                const newLength = Number(e.target.value);
                setShowEntries_state((prev) => ({
                  ...prev,
                  length: newLength,
                }));
                setCurrentPage_state((prev) => ({ ...prev, wallet: 1 }));
              }}
            >
              {options.map((v, i) => (
                <option key={i} value={v.option}>
                  {v.option}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Search:</span>
            <input
              type="text"
              className="border border-gray-300 px-3 py-1 text-sm rounded"
              value={showEntries_state.searchValue}
              onChange={(e) => {
                setShowEntries_state((prev) => ({
                  ...prev,
                  searchValue: e.target.value,
                }));
                setCurrentPage_state((prev) => ({ ...prev, wallet: 1 }));
              }}
              placeholder="Search by name or mobile..."
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.No",
                  "Mobile",
                  "Name",
                  "Balance",
                  "Last Update",
                  "C/D History",
                  "History",
                  "Profile",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 
                          ${!["Last Update", "Balance"].includes(label)
                        ? ""
                        : "cursor-pointer min-w-[120px]"
                      }`}
                    onClick={
                      ["Last Update", "Balance"].includes(label)
                        ? () => orderDir_handler("", i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {["Last Update", "Balance"].includes(label) &&
                        (showEntries_state.fieldIndex === i ? (
                          showEntries_state.order === 1 ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )
                        ) : (
                          <ChevronDown size={16} className="opacity-30" />
                        ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {customLoader_state ? (
                <tr>
                  <td colSpan={8} className="text-center py-6">
                    <div className="flex items-center justify-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : completeData_state.data.length > 0 ? (
                completeData_state.data.map((wallet: any, index: number) => (
                  <tr key={wallet._id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-2.5 py-3">
                      {getMainSNo(index)}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {wallet.mobile}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {wallet.user_name}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      ₹{wallet.wallet_balance}
                    </td>
                    <td className="border border-gray-200 px-2.5 py-3">
                      {wallet.last_update}
                    </td>

                    {/* C/D History & PG */}
                    <td className="border border-gray-200 px-2.5 py-3">
                      <button
                        className="bg-gray-200 text-gray-700 px-2 py-1 rounded mr-2"
                        onClick={() => openModal("cdHistory", wallet._id)}
                      >
                        ↻
                      </button>
                      <button
                        className="bg-gray-400 text-white px-2 py-1 rounded"
                        onClick={() => openModal("pgHistory", wallet._id)}
                      >
                        PG
                      </button>
                    </td>

                    {/* History */}
                    <td className="border border-gray-200 px-2.5 py-3 text-center">
                      <button
                        className="bg-blue-500 hover:bg-blue-600 text-white p-1 rounded"
                        onClick={() => openModal("history", wallet._id)}
                      >
                        <History size={16} />
                      </button>
                    </td>

                    {/* Profile */}
                    <td className="border border-gray-200 px-2.5 py-3 text-center">
                      <button
                        className="bg-blue-500 hover:bg-blue-600 text-white p-1 rounded"
                        onClick={() => {
                          if (userAccess_array_state_context.indexOf("2") !== -1) {
                            navigate(`/dashboard/view-user/${wallet._id}`);
                          }
                          else {
                            alert("You don't have access to view profile");
                          }
                        }}
                      >
                        <User size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-gray-500">
                    No data available in table
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Main Showing & Pagination */}
        {completeData_state.recordsFiltered > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-3">
            <div className="text-sm text-gray-600">
              {getShowingText(
                currentPage_state.wallet,
                completeData_state.limit,
                completeData_state.recordsFiltered,
                completeData_state.data.length
              )}
            </div>
            {completeData_state.recordsFiltered > completeData_state.limit && (
              <Pagination
                recordsFiltered={completeData_state.recordsFiltered}
                limit={completeData_state.limit}
                totalPages={Math.ceil(
                  completeData_state.recordsFiltered / completeData_state.limit
                )}
                currentPage_state={currentPage_state.wallet}
                property_name="wallet"
                setCurrentPage_state={setCurrentPage_state}
              />
            )}
          </div>
        )}
      </div>

      {/* C/D History Modal */}
      <Modal
        isOpen={modalStates.cdHistory}
        onClose={() => closeModal("cdHistory")}
        size="6xl"
        labelledById="cdHistoryTitle"
      >
        <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-full">
          <div className="flex justify-between items-center p-4 border-b">
            <h3 id="cdHistoryTitle" className="text-xl font-semibold">
              C/D History
            </h3>
            <button
              onClick={() => closeModal("cdHistory")}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-4">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
                  placeholder="2025-07-24 - 2025-08-2"
                  readOnly
                />
                <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
                  <option>All</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Show</span>
                  <select
                    className="border border-gray-300 rounded px-2 py-2 text-sm"
                    value={modalEntries.cdHistory}
                    onChange={(e) => {
                      const newLen = Number(e.target.value);
                      setModalEntries((prev) => ({ ...prev, cdHistory: newLen }));
                      setCurrentPage_state((prev) => ({ ...prev, cdHistory: 1 }));
                    }}
                  >
                    {options.map((v, i) => (
                      <option key={i} value={v.option}>
                        {v.option}
                      </option>
                    ))}
                  </select>
                  <span className="text-sm text-gray-600">entries</span>
                </div>

                <div className="flex gap-2">
                  <ExportButton
                    headers={[
                      "ID",
                      "Before Wallet",
                      "Amount",
                      "After Wallet",
                      "Remark",
                      "Date",
                      "Name",
                      "Role",
                    ]}
                    rows={cdCompleteData.data.map((item, index) => {
                      const sNo = (currentPage_state.cdHistory - 1) * modalEntries.cdHistory + index + 1;
                      const afterWallet =
                        [2, 3, 5].includes(item.amount_status)
                          ? item.before_wallet - item.amount
                          : item.before_wallet + item.amount;
                      return [
                        sNo,
                        Math.round(item.before_wallet),
                        item.amount,
                        Math.round(afterWallet),
                        item.transaction_note,
                        item.insert_date,
                        item.admin_name,
                        item.admin_type,
                      ];
                    })}
                    fileName="c/d_history"
                  />
                  <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
                    Columns
                  </button>
                </div>
              </div>

              <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
                  value={modalSearch.cdHistory}
                  onChange={(e) => {
                    setModalSearch((prev) => ({ ...prev, cdHistory: e.target.value }));
                    setCurrentPage_state((prev) => ({ ...prev, cdHistory: 1 }));
                  }}
                  placeholder="Search..."
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="border-collapse text-sm w-full">
                <thead>
                  <tr className="bg-gray-100">
                    {[
                      "ID",
                      "Before Wallet",
                      "Amount",
                      "After Wallet",
                      "Remarkk",
                      "Date",
                      "Name",
                      "Role",
                    ].map((label, i) => (
                      <th
                        key={i}
                        className={`border border-gray-300 px-2 py-3 text-center font-medium text-gray-700 hover:bg-gray-50 ${!["Amount", "Date"].includes(label)
                            ? ""
                            : "cursor-pointer min-w-[120px]"
                          }`}
                        onClick={
                          ["Amount", "Date"].includes(label)
                            ? () => handleCdSort(i)
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-center gap-1">
                          {label}
                          {["Amount", "Date"].includes(label) &&
                            (cdSort.fieldIndex === i ? (
                              cdSort.order === 1 ? (
                                <ChevronUp size={16} />
                              ) : (
                                <ChevronDown size={16} />
                              )
                            ) : (
                              <ChevronDown size={16} className="opacity-30" />
                            ))}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cdLoader ? (
                    <tr>
                      <td colSpan={8} className="text-center py-6">
                        <div className="flex items-center justify-center h-64">
                          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      </td>
                    </tr>
                  ) : cdCompleteData.data.length > 0 ? (
                    cdCompleteData.data.map((item: any, idx: number) => {
                      const afterWallet =
                        [2, 3, 5].includes(item?.amount_status)
                          ? Math.round(item?.before_wallet - item?.amount)
                          : Math.round(item?.before_wallet + item?.amount);
                      return (
                        <tr key={item._id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {((currentPage_state.cdHistory - 1) * modalEntries.cdHistory) + idx + 1}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {Math.round(item?.before_wallet || 0)}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.amount}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {afterWallet}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.transaction_note || ""}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
                            {item?.insert_date || ""}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                             {item?.admin_type == 0 ? "Auto/self" : (item?.admin_name || "")}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {(item?.admin_type == 0 ? "Admin" : item?.admin_type == 1 ? "Sub Admin" : "")}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-6 text-gray-500">
                        No data available in table
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Showing & Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-3">
              <div className="text-sm text-gray-600">
                {getShowingText(
                  currentPage_state.cdHistory,
                  modalEntries.cdHistory,
                  cdCompleteData.recordsFiltered,
                  cdCompleteData.data.length
                )}
              </div>
              {cdCompleteData.recordsFiltered > modalEntries.cdHistory && (
                <Pagination
                  recordsFiltered={cdCompleteData.recordsFiltered}
                  limit={modalEntries.cdHistory}
                  totalPages={Math.ceil(cdCompleteData.recordsFiltered / modalEntries.cdHistory)}
                  currentPage_state={currentPage_state.cdHistory}
                  property_name="cdHistory"
                  setCurrentPage_state={setCurrentPage_state}
                />
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* PG History Modal */}
      <Modal
        isOpen={modalStates.pgHistory}
        onClose={() => closeModal("pgHistory")}
        size="6xl"
        labelledById="pgHistoryTitle"
      >
        <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-max max-w-[90vw]">
          <div className="flex justify-between items-center p-4 border-b">
            <h3 id="pgHistoryTitle" className="text-xl font-semibold">
              PG History
            </h3>
            <button
              onClick={() => closeModal("pgHistory")}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-4">
            <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
              {/* Date input */}
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
                  placeholder="2025-07-24 - 2025-08-2"
                  readOnly
                />
                <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
                  <option>All</option>
                </select>
              </div>

              {/* Entries & Export */}
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Show</span>
                  <select
                    className="border border-gray-300 rounded px-2 py-2 text-sm"
                    value={modalEntries.pgHistory}
                    onChange={(e) => {
                      const newLen = Number(e.target.value);
                      setModalEntries((prev) => ({ ...prev, pgHistory: newLen }));
                      setCurrentPage_state((prev) => ({ ...prev, pgHistory: 1 }));
                    }}
                  >
                    {options.map((v, i) => (
                      <option key={i} value={v.option}>
                        {v.option}
                      </option>
                    ))}
                  </select>
                  <span className="text-sm text-gray-600">entries</span>
                </div>

                <div className="flex gap-2">
                  <ExportButton
                    headers={[
                      "ID",
                      "Name",
                      "Amount",
                      "Mobile Number",
                      "Transaction ID",
                      "Date",
                      "Order ID",
                      "Type",
                    ]}
                    rows={pgCompleteData.data.map((item, index) => {
                      const sNo = (currentPage_state.pgHistory - 1) * modalEntries.pgHistory + index + 1;
                      return [
                        sNo,
                        item.user_name,
                        item.amount,
                        item.mobile,
                        item.tx_request_number,
                        item.insert_date,
                        "", // Order ID
                        item.transaction_type,
                      ];
                    })}
                    fileName="pg_history"
                  />
                  <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
                    Columns
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
                  value={modalSearch.pgHistory}
                  onChange={(e) => {
                    setModalSearch((prev) => ({ ...prev, pgHistory: e.target.value }));
                    setCurrentPage_state((prev) => ({ ...prev, pgHistory: 1 }));
                  }}
                  placeholder="Search..."
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="border-collapse text-sm w-full">
                <thead>
                  <tr className="bg-gray-100">
                    {[
                      "ID",
                      "Name",
                      "Amount",
                      "Mobile Number",
                      "Transaction ID",
                      "Date",
                      "Order ID",
                      "Type",
                      "Status",
                    ].map((label, i) => (
                      <th
                        key={i}
                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${!["Amount", "Date"].includes(label) ? "" : "cursor-pointer min-w-[120px]"
                          }`}
                        onClick={
                          ["Amount", "Date"].includes(label)
                            ? () => handlePgSort(i)
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-1">
                          {label}
                          {["Amount", "Date"].includes(label) &&
                            (pgSort.fieldIndex === i ? (
                              pgSort.order === 1 ? (
                                <ChevronUp size={16} />
                              ) : (
                                <ChevronDown size={16} />
                              )
                            ) : (
                              <ChevronDown size={16} className="opacity-30" />
                            ))}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pgLoader ? (
                    <tr>
                      <td colSpan={9} className="text-center py-6">
                        <div className="flex items-center justify-center h-64">
                          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      </td>
                    </tr>
                  ) : pgCompleteData.data.length > 0 ? (
                    pgCompleteData.data.map((item: any, idx: number) => (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {((currentPage_state.pgHistory - 1) * modalEntries.pgHistory) + idx + 1}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {item.user_name}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {item.amount}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {item.mobile}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {item.tx_request_number}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
                          {item.insert_date}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {""}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          {item.transaction_type}
                        </td>
                        <td className="border border-gray-200 px-3 py-2.5 text-center">
                          successful
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="text-center py-6 text-gray-500">
                        No data available in table
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Showing & Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-3">
              <div className="text-sm text-gray-600">
                {getShowingText(
                  currentPage_state.pgHistory,
                  modalEntries.pgHistory,
                  pgCompleteData.recordsFiltered,
                  pgCompleteData.data.length
                )}
              </div>
              {pgCompleteData.recordsFiltered > modalEntries.pgHistory && (
                <Pagination
                  recordsFiltered={pgCompleteData.recordsFiltered}
                  limit={modalEntries.pgHistory}
                  totalPages={Math.ceil(pgCompleteData.recordsFiltered / modalEntries.pgHistory)}
                  currentPage_state={currentPage_state.pgHistory}
                  property_name="pgHistory"
                  setCurrentPage_state={setCurrentPage_state}
                />
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={modalStates.history}
        onClose={() => closeModal("history")}
        size="6xl"
        labelledById="historyTitle"
      >
        <div className="bg-white rounded-lg shadow-xl mx-auto max-h-[90vh] overflow-auto border-2 border-gray-300 w-max max-w-[90vw]">
          <div className="flex justify-between items-center p-4 border-b">
            <h3 id="historyTitle" className="text-xl font-semibold">
              History
            </h3>
            <button
              onClick={() => closeModal("history")}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-4">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full sm:flex-1 min-w-0"
                  placeholder="2025-07-24 - 2025-08-2"
                  readOnly
                />
                <select className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-auto sm:flex-none">
                  <option>All</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center flex-none">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Show</span>
                  <select
                    className="border border-gray-300 rounded px-2 py-2 text-sm"
                    value={modalEntries.history}
                    onChange={(e) => {
                      const newLen = Number(e.target.value);
                      setModalEntries((prev) => ({ ...prev, history: newLen }));
                      setCurrentPage_state((prev) => ({ ...prev, history: 1 }));
                    }}
                  >
                    {options.map((v, i) => (
                      <option key={i} value={v.option}>
                        {v.option}
                      </option>
                    ))}
                  </select>
                  <span className="text-sm text-gray-600">entries</span>
                </div>

                <div className="flex gap-2">
                  <ExportButton
                    headers={[
                      "ID",
                      "Before Wallet",
                      "Amount",
                      "After Wallet",
                      "Remark",
                      "Date",
                      "Name",
                      "Role",
                    ]}
                    rows={historyCompleteData.data.map((item, index) => {
                      const sNo = (currentPage_state.history - 1) * modalEntries.history + index + 1;
                      const afterWallet =
                        [2, 3, 5].includes(item.amount_status)
                          ? item.before_wallet - item.amount
                          : item.before_wallet + item.amount;
                      return [
                        sNo,
                        Math.round(item.before_wallet),
                        item.amount,
                        Math.round(afterWallet),
                        item.transaction_note,
                        item.insert_date,
                        item.admin_name,
                        item.admin_type,
                      ];
                    })}
                    fileName="history"
                  />
                  <button className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm whitespace-nowrap">
                    Columns
                  </button>
                </div>
              </div>

              <div className="flex items-center sm:flex-1 sm:basis-0 min-w-0">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 text-sm rounded w-full"
                  value={modalSearch.history}
                  onChange={(e) => {
                    setModalSearch((prev) => ({ ...prev, history: e.target.value }));
                    setCurrentPage_state((prev) => ({ ...prev, history: 1 }));
                  }}
                  placeholder="Search..."
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="border-collapse text-sm w-full">
                <thead>
                  <tr className="bg-gray-100">
                    {[
                      "ID",
                      "Before Wallet",
                      "Amount",
                      "After Wallet",
                      "Remark",
                      "Date",
                      "Name",
                      "Role",
                    ].map((label, i) => (
                      <th
                        key={i}
                        className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${!["Amount", "Date"].includes(label) ? "" : "cursor-pointer min-w-[120px]"
                          }`}
                        onClick={
                          ["Amount", "Date"].includes(label)
                            ? () => handleHistorySort(i)
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-1">
                          {label}
                          {["Amount", "Date"].includes(label) &&
                            (historySort.fieldIndex === i ? (
                              historySort.order === 1 ? (
                                <ChevronUp size={16} />
                              ) : (
                                <ChevronDown size={16} />
                              )
                            ) : (
                              <ChevronDown size={16} className="opacity-30" />
                            ))}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {historyLoader ? (
                    <tr>
                      <td colSpan={8} className="text-center py-6">
                        <div className="flex items-center justify-center h-64">
                          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      </td>
                    </tr>
                  ) : historyCompleteData.data.length > 0 ? (
                    historyCompleteData.data.map((item: any, idx: number) => {
                      const afterWallet =
                        [2, 3, 5].includes(item?.amount_status)
                          ? Math.round(item?.before_wallet - item?.amount)
                          : Math.round(item?.before_wallet + item?.amount);
                      return (
                        <tr key={item._id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {((currentPage_state.history - 1) * modalEntries.history) + idx + 1}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {Math.round(item?.before_wallet || 0)}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.amount}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {afterWallet}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.transaction_note || ""}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center whitespace-nowrap">
                            {item?.insert_date || ""}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.admin_type == 0 ? "Auto/self" : (item?.admin_name || "")}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-center">
                            {item?.admin_type == 0 ? "Admin" : "Sub Admin"}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-6 text-gray-500">
                        No data available in table
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Showing & Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-3">
              <div className="text-sm text-gray-600">
                {getShowingText(
                  currentPage_state.history,
                  modalEntries.history,
                  historyCompleteData.recordsFiltered,
                  historyCompleteData.data.length
                )}
              </div>
              {historyCompleteData.recordsFiltered > modalEntries.history && (
                <Pagination
                  recordsFiltered={historyCompleteData.recordsFiltered}
                  limit={modalEntries.history}
                  totalPages={Math.ceil(historyCompleteData.recordsFiltered / modalEntries.history)}
                  currentPage_state={currentPage_state.history}
                  property_name="history"
                  setCurrentPage_state={setCurrentPage_state}
                />
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default View_wallet;