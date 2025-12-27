import { Link, useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";
import { useEffect, useRef, useState } from "react";
import Select from "react-select";
import Pagination from "../../components/pagination";
import { options } from "../../utils/otherFix_values";
import { ChevronDown, ChevronUp, PencilLine } from "lucide-react";
// import CustomLoader from "../../components/CustomLoader";
import Swal from "sweetalert2";
import Single_digit_number from "../../utils/single_digit_number";
import Jodi_digit_number from "../../utils/jodi_digit_number";
import Single_pana_number from "../../utils/single_pana_number";
import Double_pana_numbers from "../../utils/double_pana_number";
import Tripple_pana_number from "../../utils/tripple_pana_number";
import Half_sangam_number from "../../utils/half_sangam_number";
import Full_sangam_number from "../../utils/full_sangam_number";
import { exportDataUtil } from "../../utils/exportButton";

interface Game {
  _id: string;
  game_name: string;
  open_time: string;
  close_time: string;
  status: number;
  gameDB_id: string;
  market_status: number;
}
const Winning_prediction: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [customLoader_state, setCustomLoader_state] = useState(true);

  const getTodayStr = () => {
    return new Date().toISOString().split("T")[0];
  };

  const [completeData_state, setCompleteData_state] = useState<any>({
    games_name: [],
    selected_date: getTodayStr(),
    selected_gameDB_id: "",
    selected_session: "",
    selected_open_pana: "",
    selected_close_pana: "",
    data: [],
    total_bid_amount: 0,
    total_winning_points: 0,
    recordsFiltered: 0,
    limit: 10,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [_, setDigits_arr_state] = useState<string[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const [showEntries_state, setShowEntries_state] = useState({
    start: 0,
    length: 10,
    searchValue: "",
    fieldIndex: 0,
    order: -1,
  });

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  const exportData = (type: string) => {
    const headers = [
      "#",
      "User Mobile",
      "User Name",
      "Bid Number",
      "Bid Amount",
      "Winning Amount",
      "Type",
      "Bid TX ID",
      "Bid Time",
    ];

    const rows = completeData_state.data.map((u: any, i: number) => [
      i + 1,
      u.mobile,
      u.user_name,
      u.number,
      u.points,
      u.winning_points,
      u.pana,
      u.bid_tx_id,
      u.createdAt, // ya jo bhi aapke API me bid time ka field ho
    ]);

    if (["copy", "excel", "csv", "pdf", "print"].includes(type)) {
      exportDataUtil(type as any, headers, rows, "winning_prediction");
    }
    setExportDropdownOpen(false);
  };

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

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    winning_prediction: 1,
  });

  const parseTime = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    if (period === "PM" && hour !== 12) {
      hour += 12;
    } else if (period === "AM" && hour === 12) {
      hour = 0;
    }
    return hour * 60 + minute;
  };

  const fetchData_obj = {
    firstTime_fetch_data: async () => {
      try {
        const response = await axiosHandle.post(
          "admin/game-name-list-grid-data",
          {accessing:"6-1"},
          "game names"
        );

        if (response && response.success) {
          // Frontend sorting by open_time (ascending), then by game_name (ascending)
          const sortedData = [...response.data].sort((a: Game, b: Game) => {
            const timeA = parseTime(a.open_time);
            const timeB = parseTime(b.open_time);
            if (timeA === timeB) {
              return a.game_name.localeCompare(b.game_name); // Secondary sort by name asc
            }
            const dir = 1; // Ascending
            return dir * (timeA - timeB);
          });
          console.log("🚀 ~ getGamesNames ~ sortedData:", sortedData);
          setCompleteData_state((prev: any) => ({
            ...prev,
            games_name: sortedData || [],
          }));
        }
      } catch (err) {
        console.error("Failed to fetch games", err);
      }
    },

    get_winning_prediction_list_data: async (page: number) => {
      const start = (page - 1) * showEntries_state.length;
      const {
        selected_gameDB_id,
        selected_date,
        selected_session,
        selected_open_pana,
        selected_close_pana,
      } = completeData_state;

      const errors: { [key: string]: string } = {};
      if (!selected_date) errors.selected_date = "Date is required";
      if (!selected_gameDB_id) errors.selected_gameDB_id = "Game is required";
      if (!selected_session) {
        errors.selected_session = "Session is required";
      } else {
        if (!selected_open_pana)
          errors.selected_open_pana = "Open Pana is required";
        if (selected_session === "Close" && !selected_close_pana)
          errors.selected_close_pana = "Close Pana is required";
      }
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      } else {
        setFormErrors({});
      }

      try {
        setCustomLoader_state(false);
        const response = await axiosHandle.post(
          "admin/get-predict-winner-list",
          {
            ...showEntries_state,
            start,
            gameDB_id: selected_gameDB_id,
            predictionDate: selected_date,
            session: selected_session,
            selected_open_pana,
            selected_close_pana,
            accessing: "6-1",
          },
          "Winning Prediction"
        );
        setCompleteData_state((prev: any) => ({
          ...prev,
          data: response?.data || [],
          total_bid_amount: response?.total_bid_amount,
          total_winning_points: response?.total_winning_points,
          recordsFiltered: response?.recordsFiltered || 0,
          limit: response?.limit || showEntries_state.length,
        }));
      } catch (err) {
        console.error("Failed to fetch games", err);
      } finally {
        setCustomLoader_state(true);
      }
    },

    update_bid_digit: async (
      bidDB_id: string,
      currentDigit: string,
      panaName: string
    ) => {
      let optionsList: string[] = [];

      // Get the digit list based on panaName
      if (panaName === "Single Digit") {
        optionsList = Single_digit_number().map(String); // ['0', '1', ..., '9']
      } else if (
        panaName === "Jodi Digit" ||
        panaName === "Group Jodi" ||
        panaName === "Red Bracket"
      ) {
        optionsList = Jodi_digit_number(); // ['00', ..., '99']
      } else if (panaName === "Single Pana") {
        optionsList = Object.values(Single_pana_number).flat();
      } else if (panaName === "Double Pana") {
        optionsList = Object.values(Double_pana_numbers).flat();
      } else if (panaName === "Triple Pana") {
        optionsList = Tripple_pana_number(); // ['000', '111', ...]
      } else if (panaName === "Half Sangam") {
        optionsList = Half_sangam_number.closeAnk; // ['000', ..., '999']
      } else if (panaName === "Full Sangam") {
        optionsList = Full_sangam_number; // Already a flat array
      } else {
        Swal.fire("Error", `Unknown pana type: ${panaName}`, "error");
        return;
      }

      // Convert to Swal's required format: { value: label }
      const inputOptions = optionsList.reduce((acc, item) => {
        acc[item] = item;
        return acc;
      }, {} as Record<string, string>);

      // Show dropdown
      const { value: digit } = await Swal.fire({
        title: "Update Bid Digit",
        input: "select",
        inputOptions,
        inputValue: currentDigit,
        inputLabel: `Select new digit for ${panaName}`,
        showCancelButton: true,
        confirmButtonText: "Update",
        cancelButtonText: "Cancel",
        inputValidator: (value) => {
          if (!value) {
            return "Please select a digit";
          }
          return null;
        },
      });

      if (digit) {
        try {
          const res = await axiosHandle.post(
            "admin/update-bid-digit",
            { bidDB_id, digit, accessing: "5", collectionName: "bid_history" },
            "Winning Prediction"
          );

          if (res?.success) {
            Swal.fire("Success", "Bid digit updated successfully!", "success");
            fetchData_obj.get_winning_prediction_list_data(
              currentPage_state.winning_prediction
            );
          } else {
            Swal.fire("Error", res?.msg || "Update failed", "error");
          }
        } catch (err) {
          Swal.fire("Error", "Server error while updating bid digit.", "error");
        }
      }
    },
  };

  useEffect(() => {
    fetchData_obj.firstTime_fetch_data();
    const arr = Array.from({ length: 1000 }, (_, i) =>
      String(i).padStart(3, "0")
    );
    setDigits_arr_state(arr);
  }, []);

  const allowedPanas = [
    "000",
    "100",
    "110",
    "111",
    "112",
    "113",
    "114",
    "115",
    "116",
    "117",
    "118",
    "119",
    "120",
    "122",
    "123",
    "124",
    "125",
    "126",
    "127",
    "128",
    "129",
    "130",
    "133",
    "134",
    "135",
    "136",
    "137",
    "138",
    "139",
    "140",
    "144",
    "145",
    "146",
    "147",
    "148",
    "149",
    "150",
    "155",
    "156",
    "157",
    "158",
    "159",
    "160",
    "166",
    "167",
    "168",
    "169",
    "170",
    "177",
    "178",
    "179",
    "180",
    "188",
    "189",
    "190",
    "199",
    "200",
    "220",
    "222",
    "223",
    "224",
    "225",
    "226",
    "227",
    "228",
    "229",
    "230",
    "233",
    "234",
    "235",
    "236",
    "237",
    "238",
    "239",
    "240",
    "244",
    "245",
    "246",
    "247",
    "248",
    "249",
    "250",
    "255",
    "256",
    "257",
    "258",
    "259",
    "260",
    "266",
    "267",
    "268",
    "269",
    "270",
    "277",
    "278",
    "279",
    "280",
    "288",
    "289",
    "290",
    "299",
    "300",
    "330",
    "333",
    "334",
    "335",
    "336",
    "337",
    "338",
    "339",
    "340",
    "344",
    "345",
    "346",
    "347",
    "348",
    "349",
    "350",
    "355",
    "356",
    "357",
    "358",
    "359",
    "360",
    "366",
    "367",
    "368",
    "369",
    "370",
    "377",
    "378",
    "379",
    "380",
    "388",
    "389",
    "390",
    "399",
    "400",
    "440",
    "444",
    "445",
    "446",
    "447",
    "448",
    "449",
    "450",
    "455",
    "456",
    "457",
    "458",
    "459",
    "460",
    "466",
    "467",
    "468",
    "469",
    "470",
    "477",
    "478",
    "479",
    "480",
    "488",
    "489",
    "490",
    "499",
    "500",
    "550",
    "555",
    "556",
    "557",
    "558",
    "559",
    "560",
    "566",
    "567",
    "568",
    "569",
    "570",
    "577",
    "578",
    "579",
    "580",
    "588",
    "589",
    "590",
    "599",
    "600",
    "660",
    "666",
    "667",
    "668",
    "669",
    "670",
    "677",
    "678",
    "679",
    "680",
    "688",
    "689",
    "690",
    "699",
    "700",
    "770",
    "777",
    "778",
    "779",
    "780",
    "788",
    "789",
    "790",
    "799",
    "800",
    "880",
    "888",
    "889",
    "890",
    "899",
    "900",
    "990",
    "999",
  ];
  const optionsforPana = allowedPanas.map((v: string) => ({
    value: v,
    label: v,
  }));

  const orderDir_handler = (index: number) => {
    setShowEntries_state((prev) => ({
      ...prev,
      order: prev.order === 1 ? -1 : 1,
      fieldIndex: index - 1,
    }));
  };

  const hasMounted_showEntries = useRef(false);
  const hasMounted_pageChange = useRef(false);

  useEffect(() => {
    if (hasMounted_showEntries.current) {
      fetchData_obj.get_winning_prediction_list_data(
        currentPage_state.winning_prediction
      );
    } else {
      hasMounted_showEntries.current = true;
    }
  }, [showEntries_state]);

  useEffect(() => {
    if (hasMounted_pageChange.current) {
      fetchData_obj.get_winning_prediction_list_data(
        currentPage_state.winning_prediction
      );
    } else {
      hasMounted_pageChange.current = true;
    }
  }, [currentPage_state]);

  return (
    <main className="mx-auto space-y-4">
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Winning prediction
        </h2>
        <div className="flex flex-wrap items-start space-y-5">
          {/* Date */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              className="border rounded px-2 py-1 text-sm"
              value={completeData_state.selected_date}
              max={getTodayStr()}
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_date: e.target.value,
                }))
              }
            />
            {formErrors.selected_date && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_date}
              </span>
            )}
          </div>

          {/* Game Name */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Game Name
            </label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_gameDB_id: e.target.value,
                }))
              }
            >
              <option value="">Select Name</option>
              {completeData_state.games_name.map((game: any) => (
                <option key={game._id} value={game._id}>
                  {game.game_name}
                </option>
              ))}
            </select>
            {formErrors.selected_gameDB_id && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_gameDB_id}
              </span>
            )}
          </div>

          {/* Session */}
          <div className="flex w-full flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">
              Session
            </label>
            <select
              className="border rounded px-3 py-1 text-sm"
              onChange={(e) =>
                setCompleteData_state((prev: any) => ({
                  ...prev,
                  selected_session: e.target.value,
                }))
              }
            >
              <option value="">Select Session</option>
              <option value="Open">Open Market</option>
              <option value="Close">Close Market</option>
            </select>
            {formErrors.selected_session && (
              <span className="text-red-500 text-xs mt-1">
                {formErrors.selected_session}
              </span>
            )}
          </div>

          {/* Pana Fields */}
          {completeData_state.selected_session === "Open" && (
            <div className="flex w-full flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">
                Open Pana
              </label>
              <Select
                options={optionsforPana}
                placeholder="Select Open Pana..."
                className="text-sm"
                onChange={(e: any) =>
                  setCompleteData_state((prev: any) => ({
                    ...prev,
                    selected_open_pana: e.value,
                  }))
                }
              />
              {formErrors.selected_open_pana && (
                <span className="text-red-500 text-xs mt-1">
                  {formErrors.selected_open_pana}
                </span>
              )}
            </div>
          )}

          {completeData_state.selected_session === "Close" && (
            <>
              <div className="flex w-full flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Open Pana
                </label>
                <Select
                  options={optionsforPana}
                  placeholder="Select Open Pana..."
                  className="text-sm"
                  onChange={(e: any) =>
                    setCompleteData_state((prev: any) => ({
                      ...prev,
                      selected_open_pana: e.value,
                    }))
                  }
                />
                {formErrors.selected_open_pana && (
                  <span className="text-red-500 text-xs mt-1">
                    {formErrors.selected_open_pana}
                  </span>
                )}
              </div>

              <div className="flex w-full flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Close Pana
                </label>
                <Select
                  options={optionsforPana}
                  placeholder="Select Close Pana..."
                  className="text-sm"
                  onChange={(e: any) =>
                    setCompleteData_state((prev: any) => ({
                      ...prev,
                      selected_close_pana: e.value,
                    }))
                  }
                />
                {formErrors.selected_close_pana && (
                  <span className="text-red-500 text-xs mt-1">
                    {formErrors.selected_close_pana}
                  </span>
                )}
              </div>
            </>
          )}

          <button
            onClick={() =>
              fetchData_obj.get_winning_prediction_list_data(
                currentPage_state?.winning_prediction
              )
            }
            className="self-end border-2 border-blue-600 bg-blue-600 text-white cursor-pointer text-sm font-semibold rounded px-4 py-1.5 hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>
      </section>

      {/* Winning Prediction Table */}
      <section className="bg-white rounded-xl p-4 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Winning Prediction List
        </h2>

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap space-x-4">
            <div className="bg-gray-100 rounded-sm flex items-center px-4 py-2 mt-4">
              <span className="text-sm">
                ⚡ Total Bid Amount: {completeData_state?.total_bid_amount || 0}
              </span>
            </div>
            <div className="bg-gray-100 rounded-sm flex items-center px-4 py-2 mt-4">
              <span className="text-sm">
                💰 Total Winning Amount:{" "}
                {completeData_state?.total_winning_points || 0}
              </span>
            </div>
          </div>
          {/* Export Button with Dropdown */}
          <div className="relative">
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

        {/* Controls with Export */}
        <div className="flex justify-between items-center flex-wrap mb-4">
          <div className="flex items-center text-sm text-gray-600 mt-4">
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

          {/* Search + Export */}
          <div className="flex items-center gap-4 mt-4">
            {/* Search box */}
            <div className="flex items-center text-sm">
              <label htmlFor="search" className="text-sm mr-2 text-gray-600">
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
        <div className="overflow-x-auto mt-4">
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S No.",
                  "User Name",
                  "User Mobile",
                  "Bid Number",
                  "Bid Amount",
                  "Winning Amount",
                  "Type",
                  "Bid TX ID",
                  "Bid Time",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 hover:bg-gray-50 ${
                      ["#", "Action"].includes(label)
                        ? ""
                        : "cursor-pointer min-w-[120px]"
                    }`}
                    onClick={
                      !["S No.", "Action"].includes(label)
                        ? () => orderDir_handler(i)
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {!["S No.", "Action"].includes(label) &&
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
                completeData_state.data.length > 0 ? (
                  completeData_state.data.map((bid: any, index: number) => (
                    <tr key={bid._id} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {index + 1}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        <Link
                          to={`/dashboard/view-user/${bid.userDB_id}`}
                          className="text-blue-600 hover:underline"
                        >
                          {bid.user_name}
                        </Link>
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {bid.mobile}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {bid.digits}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {bid.points}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {bid.winning_points}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        {bid.pana}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {bid.bid_tx_id}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm select-text">
                        {new Date(bid.insert_date).toLocaleString("en-US", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          // timeZoneName: "short",
                        })}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 text-sm">
                        <div className="flex items-center space-x-2">
                          <button
                            className="p-1 rounded hover:bg-gray-200 transition cursor-pointer"
                            onClick={() =>
                              fetchData_obj.update_bid_digit(
                                String(bid._id),
                                bid?.digits,
                                bid?.pana
                              )
                            }
                            title="Edit"
                          >
                            <PencilLine size={16} className="text-gray-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="py-6 text-center text-gray-500">
                      No data found
                    </td>
                  </tr>
                )
              ) : (
                <tr>
                  <td colSpan={9} className="py-6 text-center">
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
              let length = completeData_state?.limit;
              let totalRecords = completeData_state?.recordsFiltered;
              let totalPages = Math.ceil(totalRecords / length);
              return totalPages;
            })()}
            currentPage_state={currentPage_state.winning_prediction}
            property_name="winning_prediction"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </section>
    </main>
  );
};

export default Winning_prediction;
