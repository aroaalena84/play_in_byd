import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../utils/axiosHandle";
import { PencilLine, Trash2 } from "lucide-react";
import Pagination from "../components/pagination";
// import { menusData, options, subMenusData, completeMenus } from "../utils/otherFix_values";
import { options, completeMenus } from "../utils/otherFix_values";
import Swal from "sweetalert2";
import Success_top_right_message from "../utils/success_top_right_message";
// import CustomLoader from "../components/CustomLoader";
import { exportDataUtil } from "../utils/exportButton";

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

const Sub_admin_management = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);
  const [customLoader_state, setCustomLoader_state] = useState(false);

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

  const [currentPage_state, setCurrentPage_state] = useState<{
    [key: string]: number;
  }>({
    sub_admin_management: 1,
  });

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  console.log("🚀 ~ Sub_admin_management ~ completeMenus:", completeMenus);

  const fetchData_obj = {
    firstTime_data: async (currentPage_state: number) => {
      setCustomLoader_state(false);
      try {
        const response = await axiosHandle.post(
          "admin/sub-admin-list-grid-data",
          {
            ...showEntries_state,
            start: currentPage_state,
            accessing: "1",
          },
          "sub admin management"
        );
        console.log("🚀 ~ Sub_admin_management ~ response:", response)
        if (response?.success) {
          setCompleteData_state(response);
        }
        else {
          console.log("entering else -----")
          Swal.fire({
            icon: "error",
            title: response?.msg || response?.page_not_allowed_error_msg || "Failed to fetch admin list",
          });
        }
        setCustomLoader_state(true);
      } catch (err: any) {
        console.log("🚀 ~ fetchData_obj ~ err:", err);
        alert(err?.response?.data?.message || "Something went wrong");
        Swal.fire({
          icon: "error",
          title: err?.response?.data?.message || "Something went wrong",
        });
      }
    },

    update_sub_admin_status: async (adminDB_id: string) => {
      try {
        const response = await axiosHandle.post(
          "admin/block-data-function",
          {
            userDB_id: adminDB_id,
            collectionName: "admin",
            document_fieldName: "status",
            accessing: "1",
          },
          "sub admin management"
        );
        if (response.success) {
          setCompleteData_state((prev) => {
            const updatedData = prev.data.map((item) => {
              if (item._id === adminDB_id) {
                return {
                  ...item,
                  status: item.status === 1 ? 0 : 1,
                };
              }
              return item;
            });

            return {
              ...prev,
              data: updatedData,
            };
          });
        } else {
          Swal.fire({
            icon: "error",
            title: response?.msg || response?.page_not_allowed_error_msg,
          });
        }
      } catch (err: any) {
        alert(err);
        Swal.fire({
          icon: "error",
          title: err.response.data.message || "Something went wrong",
        });
      }
    },
    add_sub_admin: async () => {
      // Helper functions for menu structure
      const isMainMenu = (key: string) => !key.includes("-");
      const getParentMenuId = (key: string) => key.split("-")[0];
      const getSubmenuKeys = (mainMenuKey: string) => {
        return Object.keys(completeMenus).filter(
          (key) => key.includes("-") && getParentMenuId(key) === mainMenuKey
        );
      };

      // Generate combined menus HTML for new admin (no pre-selected checkboxes)
      const combinedMenusHtml = Object.entries(completeMenus)
        .map(([key, value]) => {
          const isMain = isMainMenu(key);

          if (isMain) {
            const submenuKeys = getSubmenuKeys(key);
            const hasSubmenus = submenuKeys.length > 0;

            return `
          <div class="main-menu-item mb-2">
            <div class="flex items-center justify-between">
              <label class="flex items-center space-x-2 text-sm font-medium text-gray-800 py-1">
                <input type="checkbox" value="${key}" 
                       class="main-menu-checkbox" />
                <span>${value}</span>
              </label>
              ${hasSubmenus
                ? `
                  <button type="button" 
                    class="check-all-submenus text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                    data-parent="${key}">
                    Check All Submenus
                  </button>
                `
                : ""
              }
            </div>
            ${hasSubmenus
                ? `
                  <div class="submenu-container ml-4 border-l-2 border-gray-200 pl-2 mt-1">
                    ${submenuKeys
                  .map((subKey) => {
                    return `
                        <label class="flex items-center space-x-2 text-sm text-gray-600 py-1 ml-2">
                          <input type="checkbox" value="${subKey}" 
                                class="submenu-checkbox" 
                                data-parent="${key}" />
                          <span>${completeMenus[subKey]}</span>
                        </label>
                      `;
                  })
                  .join("")}
                    </div>
                  `
                : ""
              }
          </div>
        `;
          }
          return ""; // Submenus are already rendered with their main menus
        })
        .join("");

      const { value: formData } = await Swal.fire({
        title: '<strong class="text-lg">Add Sub Admin</strong>',
        html: `
      <div class="text-left space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input id="name" type="text" required placeholder="Enter Full Name"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input id="email" type="email" required placeholder="Enter Email"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
          <input id="username" type="text" required placeholder="Enter Username"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input id="password" type="password" required placeholder="Enter Password"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Wallet Amount</label>
          <input id="wallet_amount" type="text" required placeholder="Enter Wallet Amount"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Phone No.</label>
          <input id="phone_number" type="text" required pattern="^\\d{10}$" title="Please enter a 10-digit phone number" placeholder="Enter Phone Number"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div>
          <label class="text-sm font-medium text-gray-700 mb-1">Role</label>
          <select id="role" class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200">
            <option value="admin">Admin</option>
            <option value="sub_admin">Sub Admin</option>
            <option value="agent">Agent</option>
          </select>
        </div>
        <div id="commission-container" style="display:none;">
          <label class="block text-sm font-medium text-gray-700 mb-1">Commission (%)</label>
          <input id="commission" type="number" min="0" max="100" placeholder="Enter Commission"
            class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring focus:ring-blue-200" />
        </div>
        <div><br>
          <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <div class="flex items-center space-x-4">
            <label class="inline-flex items-center text-sm text-gray-700">
              <input type="radio" name="status" value="1" required class="status-radio focus:ring-blue-500" />
              <span class="ml-1">Active</span>
            </label>
            <label class="inline-flex items-center text-sm text-gray-700">
              <input type="radio" name="status" value="0" class="status-radio focus:ring-red-500" />
              <span class="ml-1">Inactive</span>
            </label>
          </div>
        </div>
        <div id="access-menus-container">
          <label class="block text-sm font-medium text-gray-700 mb-2">Access Menus</label>
          <div class="border border-gray-200 p-3 rounded max-h-96 overflow-y-auto space-y-2">
            ${combinedMenusHtml}
          </div>
        </div>
      </div>
    `,
        customClass: {
          popup: "p-6 rounded-lg shadow-lg max-w-xl",
          confirmButton:
            "bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium",
          cancelButton:
            "bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded text-sm font-medium",
        },
        showCancelButton: true,
        confirmButtonText: "Submit",
        focusConfirm: false,
        didOpen: () => {
          // Show/hide commission input based on role
          const roleSelect = document.getElementById(
            "role"
          ) as HTMLSelectElement;
          const commissionContainer = document.getElementById(
            "commission-container"
          ) as HTMLElement;
          const accessMenusContainer = document.getElementById(
            "access-menus-container"
          ) as HTMLElement;

          roleSelect.addEventListener("change", () => {
            if (roleSelect.value === "agent") {
              commissionContainer.style.display = "block";
              accessMenusContainer.style.display = "none";
            } else {
              commissionContainer.style.display = "none";
              accessMenusContainer.style.display = "block";
            }
          });

          // Add event listeners for "Check All Submenus" buttons
          const checkAllButtons = document.querySelectorAll(
            ".check-all-submenus"
          );
          checkAllButtons.forEach((button) => {
            button.addEventListener("click", (e) => {
              const target = e.target as HTMLButtonElement;
              const parentKey = target.getAttribute("data-parent");

              if (parentKey) {
                const submenuCheckboxes = document.querySelectorAll(
                  `.submenu-checkbox[data-parent="${parentKey}"]`
                ) as NodeListOf<HTMLInputElement>;
                submenuCheckboxes.forEach((subCheckbox) => {
                  subCheckbox.checked = true;
                });
              }
            });
          });

          // Add event listeners for submenu checkboxes to update parent state
          const submenuCheckboxes = document.querySelectorAll(
            ".submenu-checkbox"
          ) as NodeListOf<HTMLInputElement>;
          submenuCheckboxes.forEach((checkbox) => {
            checkbox.addEventListener("change", (e) => {
              const target = e.target as HTMLInputElement;
              const parentKey = target.getAttribute("data-parent");

              if (parentKey) {
                const allSubmenus = document.querySelectorAll(
                  `.submenu-checkbox[data-parent="${parentKey}"]`
                ) as NodeListOf<HTMLInputElement>;
                const allChecked = Array.from(allSubmenus).every(
                  (sub) => sub.checked
                );
                const anyChecked = Array.from(allSubmenus).some(
                  (sub) => sub.checked
                );

                const parentCheckbox = document.querySelector(
                  `.main-menu-checkbox[value="${parentKey}"]`
                ) as HTMLInputElement;

                if (parentCheckbox) {
                  if (allChecked) {
                    parentCheckbox.checked = true;
                    parentCheckbox.indeterminate = false;
                  } else if (anyChecked) {
                    parentCheckbox.checked = false;
                    parentCheckbox.indeterminate = true;
                  } else {
                    parentCheckbox.checked = false;
                    parentCheckbox.indeterminate = false;
                  }
                }
              }
            });
          });
        },
        preConfirm: () => {
          const name = (
            document.getElementById("name") as HTMLInputElement
          )?.value?.trim();
          const email = (
            document.getElementById("email") as HTMLInputElement
          )?.value?.trim();
          const username = (
            document.getElementById("username") as HTMLInputElement
          )?.value?.trim();
          const wallet_amount = (
            document.getElementById("wallet_amount") as HTMLInputElement
          )?.value?.trim();
          const password = (
            document.getElementById("password") as HTMLInputElement
          )?.value?.trim();
          const phone_number = (
            document.getElementById("phone_number") as HTMLInputElement
          )?.value.trim();
          const role = (document.getElementById("role") as HTMLSelectElement)
            ?.value;
          const status = (
            document.querySelector(
              'input[name="status"]:checked'
            ) as HTMLInputElement
          )?.value;
          const commission = (
            document.getElementById("commission") as HTMLInputElement
          )?.value;

          // Get all checked checkboxes (both main menus and submenus)
          const accessMenus = Array.from(
            document.querySelectorAll(
              ".main-menu-checkbox, .submenu-checkbox"
            ) as NodeListOf<HTMLInputElement>
          )
            .filter((checkbox) => checkbox.checked)
            .map((checkbox) => checkbox.value);

          // Validation regex
          const mobileRegex = /^\d{10}$/;
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          const walletAmountRegex = /^\d/;

          if (
            !name ||
            !email ||
            !username ||
            !password ||
            !status ||
            !phone_number ||
            !wallet_amount
          ) {
            Swal.showValidationMessage("Please fill all required fields.");
            return false;
          }

          // Only validate accessMenus for sub_admin role
          if (role === "sub_admin" && accessMenus.length === 0) {
            Swal.showValidationMessage(
              "Please select at least one access menu for Sub Admin."
            );
            return false;
          }

          if (!mobileRegex.test(phone_number)) {
            Swal.showValidationMessage(
              "Invalid phone number. It must be exactly 10 digits."
            );
            return false;
          }

          if (!emailRegex.test(email)) {
            Swal.showValidationMessage("Invalid email address format.");
            return false;
          }

          if (!walletAmountRegex.test(wallet_amount)) {
            Swal.showValidationMessage("Invalid wallet amount");
            return false;
          }

          // Only validate commission when role is agent
          if (role === "agent") {
            if (!commission || isNaN(Number(commission))) {
              Swal.showValidationMessage(
                "Please enter a valid commission for Agent."
              );
              return false;
            }
            const c = Number(commission);
            if (c < 0 || c > 100) {
              Swal.showValidationMessage(
                "Commission must be between 0 and 100."
              );
              return false;
            }
          }

          return {
            name,
            email,
            username,
            password,
            phone_number,
            role,
            wallet_amount: Number(wallet_amount),
            status: parseInt(status),
            accessMenus: role === "sub_admin" ? accessMenus : [], // Only send accessMenus for sub_admin
            ...(role === "agent"
              ? { commission: Number(commission) }
              : { commission: null }),
          };
        },
      });

      if (formData) {
        const payload = { ...formData, accessing: "1" };
        try {
          const response = await axiosHandle.post(
            "admin/add-sub-admin",
            payload,
            "sub admin management"
          );
          if (response.success) {
            Success_top_right_message(response.msg);
            setCompleteData_state((prev) => ({
              ...prev,
              data: [
                ...prev.data,
                {
                  full_name: formData.name,
                  email: formData.email,
                  user_name: formData.username,
                  phone: formData.phone_number,
                  status: formData.status,
                  role: formData.role,
                  commission: formData.commission ?? null,
                  accessMenus: formData.accessMenus ?? [],
                  insert_date: response.insert_date,
                  _id: response._id,
                },
              ],
            }));
          } else {
            Swal.fire({ icon: "error", title: response.msg });
          }
        } catch (error: any) {
          Swal.fire({
            icon: "error",
            title: error.response?.data?.msg || "Something went wrong",
          });
        }
      }
    },

    update_sub_admin: async (adminDB_id: string, role: string) => {
      console.log("🚀 ~ updating admin~ adminDB_id:", adminDB_id, role);
      const selectedAdmin = completeData_state.data.find(
        (item: any) => item._id === adminDB_id
      );

      if (!selectedAdmin) {
        return Swal.fire("Error", "Admin data not found", "error");
      }

      // const menuCheckboxesHtml = Object.entries(menusData)
      //   .filter(
      //     ([key, value]) => String(key) !== "10" && value !== "Game & Numbers"
      //   )
      //   .map(([key, value]) => {
      //     const isChecked = selectedAdmin.accessMenus?.includes(String(key))
      //       ? "checked"
      //       : "";
      //     return `
      // <label class="flex items-center space-x-2 text-sm text-gray-700">
      //   <input type="checkbox" value="${key}" class="access-menu-checkbox" ${isChecked} />
      //   <span>${value}</span>
      // </label>`;
      //   })
      //   .join("");
      // const subMenuCheckboxesHtml = Object.entries(subMenusData)
      //   .map(([key, value]) => {
      //     const isChecked = selectedAdmin.accessMenus?.includes(String(key))
      //       ? "checked"
      //       : "";
      //     return `
      // <label class="flex items-center space-x-2 text-sm text-gray-700">
      //   <input type="checkbox" value="${key}" class="access-menu-checkbox" ${isChecked} />
      //   <span>${value}</span>
      // </label>`;
      //   })
      //   .join("");

      // const { value: formData } = await Swal.fire({
      //   title: `<strong class="text-lg">Update ${
      //     role === "sub_admin" ? "Sub Admin" : "Admin"
      //   }</strong>`,
      //   html: `
      //   <div class="text-left space-y-4">
      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
      //       <input id="name" type="text" value="${
      //         selectedAdmin.full_name ?? ""
      //       }" placeholder="Enter Full Name"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>
      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
      //       <input id="email" type="email" value="${
      //         selectedAdmin.email ?? ""
      //       }" placeholder="Enter Email"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>
      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
      //       <input id="username" type="text" value="${
      //         selectedAdmin.user_name ?? ""
      //       }" placeholder="Enter Username"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>
      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Wallet Amount</label>
      //       <input id="wallet_amount" type="text" value="${
      //         selectedAdmin.wallet_amount ?? ""
      //       }"
      //       placeholder="Edit wallet amount"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>
      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Phone No.</label>
      //       <input id="phone_number" type="text" value="${
      //         selectedAdmin.phone ?? ""
      //       }" placeholder="Enter Phone Number"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>

      //     <div>
      //       <label class="text-sm font-medium text-gray-700 mb-1">Role</label>
      //       <select id="role" class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm">
      //       <option value="admin" ${
      //         selectedAdmin.role === "admin" ? "selected" : ""
      //       }>Admin</option>
      //       <option value="sub_admin" ${
      //         selectedAdmin.role === "sub_admin" ? "selected" : ""
      //       }>Sub Admin</option>
      //         <option value="agent" ${
      //           selectedAdmin.role === "agent" ? "selected" : ""
      //         }>Agent</option>
      //       </select>
      //     </div>

      //     <div id="commission-container" style="${
      //       selectedAdmin.role === "agent" ? "display:block;" : "display:none;"
      //     }">
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Commission (%)</label>
      //       <input id="commission" type="number" min="0" max="100" value="${
      //         selectedAdmin.commission ?? ""
      //       }" placeholder="Enter Commission"
      //         class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
      //     </div>

      //     <div>
      //       <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
      //       <div class="flex items-center space-x-4">
      //         <label class="inline-flex items-center text-sm text-gray-700">
      //           <input type="radio" name="status" value="1" ${
      //             selectedAdmin.status === 1 ? "checked" : ""
      //           } />
      //           <span class="ml-1">Active</span>
      //         </label>
      //         <label class="inline-flex items-center text-sm text-gray-700">
      //           <input type="radio" name="status" value="0" ${
      //             selectedAdmin.status === 0 ? "checked" : ""
      //           } />
      //           <span class="ml-1">Inactive</span>
      //         </label>
      //       </div>
      //     </div>
      //     <div class="${selectedAdmin.role === "admin" ? "hidden" : ""}">
      //       <div>
      //         <label class="block text-sm font-medium text-gray-700 mb-1">Access Menus</label>
      //         <div class="grid grid-cols-2 gap-2 border border-gray-200 p-2 rounded">
      //           ${menuCheckboxesHtml}
      //         </div>
      //       </div>

      //       <div>
      //         <label class="block text-sm font-medium text-gray-700 mb-1">Access Sub Menus</label>
      //         <div class="grid grid-cols-2 gap-2 border border-gray-200 p-2 rounded">
      //           ${subMenuCheckboxesHtml}
      //         </div>
      //       </div>
      //     </div>

      //   </div>
      // `,
      //   showCancelButton: true,
      //   confirmButtonText: "Update",
      //   customClass: {
      //     popup: "p-6 rounded-lg shadow max-w-xl",
      //     confirmButton:
      //       "bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium",
      //     cancelButton:
      //       "bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded text-sm font-medium",
      //   },
      //   didOpen: () => {
      //     const roleSelect = document.getElementById(
      //       "role"
      //     ) as HTMLSelectElement;
      //     const commissionContainer = document.getElementById(
      //       "commission-container"
      //     ) as HTMLElement;
      //     if (roleSelect) {
      //       roleSelect.addEventListener("change", () => {
      //         if (roleSelect.value === "agent") {
      //           commissionContainer.style.display = "block";
      //         } else {
      //           commissionContainer.style.display = "none";
      //         }
      //       });
      //     }
      //   },
      //   preConfirm: () => {
      //     const name = (
      //       document.getElementById("name") as HTMLInputElement
      //     )?.value?.trim();
      //     const email = (
      //       document.getElementById("email") as HTMLInputElement
      //     )?.value?.trim();
      //     const username = (
      //       document.getElementById("username") as HTMLInputElement
      //     )?.value?.trim();
      //     const wallet_amount = (
      //       document.getElementById("wallet_amount") as HTMLInputElement
      //     )?.value?.trim();
      //     const phone_number = (
      //       document.getElementById("phone_number") as HTMLInputElement
      //     )?.value?.trim();
      //     const status = (
      //       document.querySelector(
      //         'input[name="status"]:checked'
      //       ) as HTMLInputElement
      //     )?.value;
      //     const role = (document.getElementById("role") as HTMLSelectElement)
      //       ?.value;
      //     const commission = (
      //       document.getElementById("commission") as HTMLInputElement
      //     )?.value;

      //     const accessMenus = Array.from(
      //       document.querySelectorAll(
      //         ".access-menu-checkbox"
      //       ) as NodeListOf<HTMLInputElement>
      //     )
      //       .filter((checkbox) => checkbox.checked)
      //       .map((checkbox) => checkbox.value);

      //     if (
      //       !name ||
      //       !email ||
      //       !username ||
      //       !status ||
      //       !phone_number ||
      //       !wallet_amount ||
      //       accessMenus.length === 0
      //     ) {
      //       Swal.showValidationMessage(
      //         "Please fill all fields and select access menus."
      //       );
      //       return false;
      //     }

      //     const phoneRegex = /^\d{10}$/;
      //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      //     const walletAmountRegex = /^\d/;

      //     if (!phoneRegex.test(phone_number)) {
      //       Swal.showValidationMessage(
      //         "Phone number must be exactly 10 digits."
      //       );
      //       return false;
      //     }

      //     if (!emailRegex.test(email)) {
      //       Swal.showValidationMessage("Please enter a valid email.");
      //       return false;
      //     }
      //     if (!walletAmountRegex.test(wallet_amount)) {
      //       Swal.showValidationMessage("Invalid wallet amount");
      //       return false;
      //     }

      //     // If role is agent, commission must be valid number
      //     if (role === "agent") {
      //       if (!commission || isNaN(Number(commission))) {
      //         Swal.showValidationMessage(
      //           "Please enter a valid commission for Agent."
      //         );
      //         return false;
      //       }
      //       const c = Number(commission);
      //       if (c < 0 || c > 100) {
      //         Swal.showValidationMessage(
      //           "Commission must be between 0 and 100."
      //         );
      //         return false;
      //       }
      //     }

      //     return {
      //       name,
      //       email,
      //       username,
      //       phone_number,
      //       status: parseInt(status),
      //       accessMenus,
      //       role,
      //       wallet_amount: Number(wallet_amount),
      //       commission: role === "agent" ? Number(commission) : null,
      //     };
      //   },
      // });

      // Combined menus data

      // Function to check if a key is a main menu
      const isMainMenu = (key: string) => !key.includes("-");

      // Function to get parent menu ID from submenu key
      const getParentMenuId = (key: string) => key.split("-")[0];

      // Function to get all submenu keys for a main menu
      const getSubmenuKeys = (mainMenuKey: string) => {
        return Object.keys(completeMenus).filter(
          (key) => key.includes("-") && getParentMenuId(key) === mainMenuKey
        );
      };

      // Generate combined menus HTML
      const combinedMenusHtml = Object.entries(completeMenus)
        .map(([key, value]) => {
          const isMain = isMainMenu(key);
          const isChecked = selectedAdmin.accessMenus?.includes(String(key))
            ? "checked"
            : "";

          if (isMain) {
            const submenuKeys = getSubmenuKeys(key);
            const hasSubmenus = submenuKeys.length > 0;

            return `
                <div class="main-menu-item mb-2">
                    <div class="flex items-center justify-between">
                        <label class="flex items-center space-x-2 text-sm font-medium text-gray-800 py-1">
                            <input type="checkbox" value="${key}" 
                                   class="main-menu-checkbox" 
                                   ${isChecked} />
                            <span>${value}</span>
                        </label>
                        ${hasSubmenus
                ? `
                            <button type="button" 
                                    class="check-all-submenus text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                                    data-parent="${key}">
                                Check All Submenus
                            </button>
                        `
                : ""
              }
                    </div>
                    ${hasSubmenus
                ? `
                        <div class="submenu-container ml-4 border-l-2 border-gray-200 pl-2 mt-1">
                            ${submenuKeys
                  .map((subKey) => {
                    const isSubChecked =
                      selectedAdmin.accessMenus?.includes(subKey)
                        ? "checked"
                        : "";
                    return `
                                    <label class="flex items-center space-x-2 text-sm text-gray-600 py-1 ml-2">
                                        <input type="checkbox" value="${subKey}" 
                                               class="submenu-checkbox" 
                                               ${isSubChecked}
                                               data-parent="${key}" />
                                        <span>${completeMenus[subKey]}</span>
                                    </label>
                                `;
                  })
                  .join("")}
                        </div>
                    `
                : ""
              }
                </div>
            `;
          }
          return ""; // Submenus are already rendered with their main menus
        })
        .join("");

      const { value: formData } = await Swal.fire({
        title: `<strong class="text-lg">Update ${role === "sub_admin" ? "Sub Admin" : "Admin"
          }</strong>`,
        html: `
        <div class="text-left space-y-4">
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input id="name" type="text" value="${selectedAdmin.full_name ?? ""
          }" placeholder="Enter Full Name"
                  class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input id="email" type="email" value="${selectedAdmin.email ?? ""
          }" placeholder="Enter Email"
                  class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input id="username" type="text" value="${selectedAdmin.user_name ?? ""
          }" placeholder="Enter Username"
                  class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Wallet Amount</label>
              <input id="wallet_amount" type="text" value="${selectedAdmin.wallet_amount ?? ""
          }" 
              placeholder="Edit wallet amount"
                  class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone No.</label>
              <input id="phone_number" type="text" value="${selectedAdmin.phone ?? ""
          }" placeholder="Enter Phone Number"
                  class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>

          <div>
              <label class="text-sm font-medium text-gray-700 mb-1">Role</label>
              <select id="role" class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm">
              <option value="admin" ${selectedAdmin.role === "admin" ? "selected" : ""
          }>Admin</option>
              <option value="sub_admin" ${selectedAdmin.role === "sub_admin" ? "selected" : ""
          }>Sub Admin</option>
                  <option value="agent" ${selectedAdmin.role === "agent" ? "selected" : ""
          }>Agent</option>
              </select>
          </div>

          <div id="commission-container" style="${selectedAdmin.role === "agent" ? "display:block;" : "display:none;"
          }">
            <label class="block text-sm font-medium text-gray-700 mb-1">Commission (%)</label>
            <input id="commission" type="number" min="0" max="100" value="${selectedAdmin.commission ?? ""
          }" placeholder="Enter Commission"
                class="block w-full max-w-md border border-gray-300 rounded px-3 py-1.5 text-sm" />
          </div>
          
          <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <div class="flex items-center space-x-4">
                  <label class="inline-flex items-center text-sm text-gray-700">
                      <input type="radio" name="status" value="1" ${selectedAdmin.status === 1 ? "checked" : ""
          } />
                      <span class="ml-1">Active</span>
                  </label>
                  <label class="inline-flex items-center text-sm text-gray-700">
                      <input type="radio" name="status" value="0" ${selectedAdmin.status === 0 ? "checked" : ""
          } />
                      <span class="ml-1">Inactive</span>
                  </label>
              </div>
          </div>
          
          <div class="${selectedAdmin.role === "admin" ? "hidden" : ""}">
              <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Access Menus</label>
                  <div class="border border-gray-200 p-3 rounded max-h-96 overflow-y-auto space-y-2">
                      ${combinedMenusHtml}
                  </div>
              </div>
          </div>      
        </div>`,
        showCancelButton: true,
        confirmButtonText: "Update",
        customClass: {
          popup: "p-6 rounded-lg shadow max-w-xl",
          confirmButton:
            "bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium",
          cancelButton:
            "bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded text-sm font-medium",
        },
        didOpen: () => {
          const roleSelect = document.getElementById(
            "role"
          ) as HTMLSelectElement;
          const commissionContainer = document.getElementById(
            "commission-container"
          ) as HTMLElement;

          if (roleSelect) {
            roleSelect.addEventListener("change", () => {
              if (roleSelect.value === "agent") {
                commissionContainer.style.display = "block";
              } else {
                commissionContainer.style.display = "none";
              }
            });
          }

          // Add event listeners for "Check All Submenus" buttons
          const checkAllButtons = document.querySelectorAll(
            ".check-all-submenus"
          );
          checkAllButtons.forEach((button) => {
            button.addEventListener("click", (e) => {
              const target = e.target as HTMLButtonElement;
              const parentKey = target.getAttribute("data-parent");

              if (parentKey) {
                const submenuCheckboxes = document.querySelectorAll(
                  `.submenu-checkbox[data-parent="${parentKey}"]`
                ) as NodeListOf<HTMLInputElement>;
                submenuCheckboxes.forEach((subCheckbox) => {
                  subCheckbox.checked = true;
                });
              }
            });
          });

          // Add event listeners for submenu checkboxes to update parent state if needed
          const submenuCheckboxes =
            document.querySelectorAll(".submenu-checkbox");
          submenuCheckboxes.forEach((checkbox) => {
            checkbox.addEventListener("change", (e) => {
              const target = e.target as HTMLInputElement;
              const parentKey = target.getAttribute("data-parent");

              // Optional: You can add logic here to update the main menu checkbox
              // based on whether all submenus are checked or not
              if (parentKey) {
                const allSubmenus = document.querySelectorAll(
                  `.submenu-checkbox[data-parent="${parentKey}"]`
                ) as NodeListOf<HTMLInputElement>;
                const allChecked = Array.from(allSubmenus).every(
                  (sub) => sub.checked
                );
                const anyChecked = Array.from(allSubmenus).some(
                  (sub) => sub.checked
                );

                const parentCheckbox = document.querySelector(
                  `.main-menu-checkbox[value="${parentKey}"]`
                ) as HTMLInputElement;

                // Optional: Update parent checkbox state based on submenu states
                // This is just an example - you can remove this if you don't want this behavior
                if (parentCheckbox) {
                  if (allChecked) {
                    parentCheckbox.checked = true;
                  } else if (anyChecked) {
                    parentCheckbox.indeterminate = true;
                  } else {
                    parentCheckbox.checked = false;
                    parentCheckbox.indeterminate = false;
                  }
                }
              }
            });
          });
        },
        preConfirm: () => {
          const name = (
            document.getElementById("name") as HTMLInputElement
          )?.value?.trim();
          const email = (
            document.getElementById("email") as HTMLInputElement
          )?.value?.trim();
          const username = (
            document.getElementById("username") as HTMLInputElement
          )?.value?.trim();
          const wallet_amount = (
            document.getElementById("wallet_amount") as HTMLInputElement
          )?.value?.trim();
          const phone_number = (
            document.getElementById("phone_number") as HTMLInputElement
          )?.value?.trim();
          const status = (
            document.querySelector(
              'input[name="status"]:checked'
            ) as HTMLInputElement
          )?.value;
          const role = (document.getElementById("role") as HTMLSelectElement)
            ?.value;
          const commission = (
            document.getElementById("commission") as HTMLInputElement
          )?.value;

          // Get all checked checkboxes (both main menus and submenus)
          const accessMenus = Array.from(
            document.querySelectorAll(
              ".main-menu-checkbox, .submenu-checkbox"
            ) as NodeListOf<HTMLInputElement>
          )
            .filter((checkbox) => checkbox.checked)
            .map((checkbox) => checkbox.value);

          if (
            !name ||
            !email ||
            !username ||
            !status ||
            !phone_number ||
            !wallet_amount ||
            accessMenus.length === 0
          ) {
            Swal.showValidationMessage(
              "Please fill all fields and select access menus."
            );
            return false;
          }

          const phoneRegex = /^\d{10}$/;
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          const walletAmountRegex = /^\d/;

          if (!phoneRegex.test(phone_number)) {
            Swal.showValidationMessage(
              "Phone number must be exactly 10 digits."
            );
            return false;
          }

          if (!emailRegex.test(email)) {
            Swal.showValidationMessage("Please enter a valid email.");
            return false;
          }
          if (!walletAmountRegex.test(wallet_amount)) {
            Swal.showValidationMessage("Invalid wallet amount");
            return false;
          }

          // If role is agent, commission must be valid number
          if (role === "agent") {
            if (!commission || isNaN(Number(commission))) {
              Swal.showValidationMessage(
                "Please enter a valid commission for Agent."
              );
              return false;
            }
            const c = Number(commission);
            if (c < 0 || c > 100) {
              Swal.showValidationMessage(
                "Commission must be between 0 and 100."
              );
              return false;
            }
          }

          return {
            name,
            email,
            username,
            phone_number,
            status: parseInt(status),
            accessMenus,
            role,
            wallet_amount: Number(wallet_amount),
            commission: role === "agent" ? Number(commission) : null,
          };
        },
      });
      if (formData) {
        const payload = { ...formData, accessing: "1" };
        try {
          const response = await axiosHandle.post(
            `admin/update-sub-admin/${adminDB_id}`,
            payload,
            "sub admin update"
          );
          if (response.success) {
            // ✅ Update in completeData_state.data
            const index = completeData_state.data.findIndex(
              (item: any) => item._id === adminDB_id
            );
            if (index !== -1) {
              // Clone the existing data array
              const updatedData = [...completeData_state.data];

              // Update the specific index
              updatedData[index] = {
                ...updatedData[index],
                full_name: formData.name,
                email: formData.email,
                user_name: formData.username,
                wallet_amount: formData.wallet_amount,
                phone: formData.phone_number,
                status: formData.status,
                accessMenus: formData.accessMenus,
                role: formData.role,
                commission: formData.commission ?? null,
              };

              // Set the updated state
              setCompleteData_state((prev) => ({
                ...prev,
                data: updatedData,
              }));
            }
            Success_top_right_message(response.msg);
          } else {
            Swal.fire("Failed", response.msg, "error");
          }
        } catch (err: any) {
          Swal.fire(
            "Error",
            err.response?.data?.msg || "Something went wrong",
            "error"
          );
        }
      }
    },

    delete_sub_admin: async (adminDB_id: string) => {
      const confirm = await Swal.fire({
        title: "Are you sure?",
        text: "Do you want to delete this Sub Admin?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      if (!confirm.isConfirmed) return;

      const response = await axiosHandle.post(
        `admin/delete-sub-admin`,
        { adminDB_id, accessing: "1" },
        "sub admin update"
      );

      if (response.success) {
        const index = completeData_state.data.findIndex(
          (item: any) => item._id === adminDB_id
        );
        if (index !== -1) {
          setCompleteData_state((prev) => ({
            ...prev,
            data: prev.data.filter((v) => v._id !== adminDB_id),
          }));
        }
        Success_top_right_message(response.msg);
      } else {
        Swal.fire("Failed", response.msg, "error");
      }
    },
  };

  // const orderDir_handler = (index: number) => {
  //   setShowEntries_state((prev) => ({
  //     ...prev,
  //     order: prev.order === 1 ? -1 : 1,
  //     fieldIndex: index - 1,
  //   }));
  // };

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.sub_admin_management);
  }, [showEntries_state]);

  useEffect(() => {
    fetchData_obj.firstTime_data(currentPage_state.sub_admin_management);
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

  const exportData = (type: string) => {
    const headers = [
      "S.no",
      "Full Name",
      "Role",
      "Commission",
      "User Name",
      "Admin Email",
      "Wallet Amount",
      "Creation Date",
      "Status",
    ];

    const rows = completeData_state.data.map((u, i) => [
      i + 1,
      u.full_name,
      u.role,
      u.role === "sub_admin"
        ? "-"
        : u.commission || u.commission === 0
          ? u.commission
          : "N/A",
      u.user_name,
      u.email,
      u.wallet_amount,
      u.insert_date,
      u.status === 1 ? "Active" : "Inactive",
    ]);

    if (type === "copy") {
      exportDataUtil(type, headers, rows, "sub_admins");
    }

    if (type === "excel" || type === "csv") {
      exportDataUtil(type, headers, rows, "sub_admins");
    }

    if (type === "pdf") {
      exportDataUtil(type, headers, rows, "sub_admins");
    }

    if (type === "print") {
      exportDataUtil(type, headers, rows, "sub_admins");
    }

    setExportDropdownOpen(false);
  };

  return (
    <div className="min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">SUB ADMIN LIST</h2>

        {/* ✅ Add + Export */}
        <div className="flex items-center gap-3">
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

          <button
            onClick={fetchData_obj.add_sub_admin}
            className="bg-blue-500 cursor-pointer text-white px-4 py-2 rounded text-sm"
          >
            Add Sub Admin
          </button>
        </div>
      </div>
      <div className="bg-white p-5 rounded-lg shadow-md">
        {/* Controls */}
        <div className="flex justify-between items-center mb-4 flex-wrap">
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

          {/* Search box */}
          <div className="flex items-center text-sm mt-4">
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-sm min-w-[800px]">
            <thead>
              <tr className="bg-gray-100">
                {[
                  "S.no",
                  "Full Name",
                  "Role",
                  "Commission",
                  "User Name",
                  "Admin Email",
                  "Wallet Amount",
                  "Creation Date",
                  "Status",
                  "Action",
                ].map((label, i) => (
                  <th
                    key={i}
                    className={`border border-gray-300 px-2 py-3 text-left font-medium text-gray-700 
                    ${["S.no", "Action"].includes(label)
                        ? ""
                        : "cursor-pointer min-w-[130px]"
                      }
                  `}
                  // onClick={
                  // !["S.no", "Full Name", "Role", "Commission", "User Name", "Admin Email", "Action"].includes(label)
                  //   ? () => orderDir_handler(i)
                  //   : undefined
                  // }
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {/* {!["S.no", "Full Name", "Role", "Commission", "User Name", "Admin Email", "Action"].includes(label) &&
                        (showEntries_state?.order === 1 ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        ))} */}

                      {/* Search indicator icon for searchable columns */}
                      {[1, 4, 5].includes(i) && (
                        <svg
                          className="w-4 h-4 text-blue-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        // title="Searchable column"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customLoader_state ? (
                completeData_state.data.map((admin, index) => {
                  const commissionDisplay =
                    admin.role === "sub_admin" || admin.role === "admin"
                      ? "-" // disabled for sub_admin
                      : admin.commission !== undefined &&
                        admin.commission !== null &&
                        admin.commission !== ""
                        ? admin.commission
                        : "N/A";

                  const commissionCellClass =
                    admin.role === "sub_admin"
                      ? "bg-gray-100 text-gray-500 select-text"
                      : commissionDisplay === "N/A"
                        ? "bg-gray-50 text-gray-500 select-text"
                        : "select-text";

                  return (
                    <tr key={admin._id} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-2.5 py-3">
                        {index + 1}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.full_name}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.role === "sub_admin"
                          ? "Sub Admin"
                          : admin.role === "admin"
                            ? "Admin"
                            : "Agent"}
                      </td>
                      <td
                        className={`border border-gray-200 px-2.5 py-3 ${commissionCellClass}`}
                      >
                        {commissionDisplay}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.user_name}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.email}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.wallet_amount}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3 select-text">
                        {admin.insert_date}
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold 
                  ${admin.status === 1 ? "text-green-600" : "text-red-600"}`}
                        >
                          {admin.status === 1 ? "Activate" : "Inactivate"}
                        </span>
                      </td>
                      <td className="border border-gray-200 px-2.5 py-3">
                        <div className="flex items-center gap-x-2">
                          <button
                            className={`px-2 py-1 cursor-pointer rounded text-xs font-semibold transition duration-150 
                    ${admin.status === 1
                                ? "bg-red-500 text-white hover:bg-red-600"
                                : "bg-green-600 text-white hover:bg-green-700"
                              }`}
                            onClick={() =>
                              fetchData_obj.update_sub_admin_status(admin._id)
                            }
                          >
                            {admin.status === 1 ? "Inactivate" : "Activate"}
                          </button>

                          <button
                            className="p-1 rounded hover:bg-gray-200 transition cursor-pointer"
                            onClick={() =>
                              fetchData_obj.update_sub_admin(
                                admin._id,
                                admin?.role
                              )
                            }
                            title="Edit"
                          >
                            <PencilLine size={16} className="text-gray-600" />
                          </button>

                          <button
                            className="p-1 rounded hover:bg-gray-200 transition cursor-pointer"
                            onClick={() =>
                              fetchData_obj.delete_sub_admin(admin._id)
                            }
                            title="Delete"
                          >
                            <Trash2 size={16} className="text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="text-center py-6">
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
            currentPage_state={currentPage_state["sub_admin_management"]}
            property_name="sub_admin_management"
            setCurrentPage_state={setCurrentPage_state}
          />
        )}
      </div>
    </div>
  );
};

export default Sub_admin_management;
