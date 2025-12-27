import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  FaUsers,
  FaTachometerAlt,
  FaWallet,
  FaCog,
  FaChevronDown,
  FaChartBar,
  FaTimes,
  FaDatabase,
  FaUsersCog,
  FaGamepad,
  FaRegFileAlt,
  FaTh,
  FaMoneyBillWave,
} from "react-icons/fa";
import logo from "../assets/logo.png";
import AxiosHandle from "../utils/axiosHandle";
import Swal from "sweetalert2";
import { menusData, subMenusData } from "../utils/otherFix_values";
import { useGlobalContext } from "../context/globle_context";
import TopNavBar from "./topNavBar";

type MenuItemProps = {
  id: string;
  title: string;
  icon: React.ReactNode;
  to: string;
  children?: React.ReactNode;
  isOpen: boolean;
  onToggle: (menuId: string | null) => void;
  userAccess_array_state_context: string[];
};

let MenuItem: React.FC<MenuItemProps> = ({
  id,
  title,
  icon,
  to,
  children,
  isOpen,
  onToggle,
  userAccess_array_state_context,
}) => {
  const hasChildren = Boolean(children);
  const contentRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const [access_disabled_state, setAccess_disabled_state] =
    useState<boolean>(true);

  // useLayoutEffect(() => {  // needed if the userAccess_array_state_context changes, if admin himself changes it, everything will work properly after refresh
  //   const isSubMenuActive = React.Children.toArray(children).some(
  //     (v: any) =>
  //       typeof v === "object" && (v as any)?.props?.to === location.pathname
  //   );

  //   const hasSubmenuAccess = userAccess_array_state_context.some((v) => {
  //     if (v.includes("-")) {
  //       const parentCode = v.split("-")[0];
  //       const parentMenuTitle = menusData[parentCode as keyof typeof menusData];
  //       return parentMenuTitle === title;
  //     }
  //     return false;
  //   });

  //   if (isSubMenuActive || hasSubmenuAccess) {
  //     onToggle(id);
  //   }
  // }, [userAccess_array_state_context]);

  useEffect(() => {
    const el = contentRef.current;

    if (!el) return;
    if (isOpen) {
      el.style.maxHeight = `${el.scrollHeight}px`;
    } else {
      el.style.maxHeight = "0px";
    }
  }, [isOpen, location]);

  useEffect(() => {
    const matched =
      userAccess_array_state_context.length === 0 ||
      userAccess_array_state_context.some((v) => {
        if (menusData[v as keyof typeof menusData] === title) {
          return true;
        }
        if (subMenusData[v as keyof typeof subMenusData] === title) {
          return true;
        }
        return false;
      });

    const hasSubmenuAccess = userAccess_array_state_context.some((v) => {
      if (v.includes("-")) {
        const parentCode = v.split("-")[0];
        const parentMenuTitle = menusData[parentCode as keyof typeof menusData];
        return parentMenuTitle === title;
      }
      return false;
    });

    const finalMatch = matched || hasSubmenuAccess;

    setAccess_disabled_state(!finalMatch);
  }, [userAccess_array_state_context, title]);

  return (
    <>
      {!access_disabled_state && (
        <div>
          <div
            className="flex justify-between items-center  px-4 py-2 rounded hover:bg-gray-700 cursor-pointer"
            onClick={() => (hasChildren ? onToggle(id) : onToggle(null))}
          >
            {to !== "#" ? (
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 ${isActive ? "font-bold text-white" : "text-gray-300"
                  }`
                }
              >
                {icon}
                {title}
              </NavLink>
            ) : (
              <div className="flex items-center gap-2 text-gray-300">
                {icon}
                {title}
              </div>
            )}
            {hasChildren && (
              <span
                className={`transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"
                  }`}
              >
                <FaChevronDown className="text-sm" />
              </span>
            )}
          </div>

          <div
            ref={contentRef}
            className="overflow-hidden transition-[max-height] duration-300 ease-in-out pl-8"
            style={{ maxHeight: isOpen ? "1000px" : "0px" }}
          >
            {children}
          </div>
        </div>
      )}
    </>
  );
};

function LinkItem({
  to,
  title,
  icon,
  onToggle,
  userAccess_array_state_context,
}: {
  to: string;
  title: string;
  icon: React.ReactNode;
  onToggle: (menuId: string | null) => void;
  userAccess_array_state_context: string[];
}) {
  const hasAccess =
    userAccess_array_state_context.length === 0 ||
    userAccess_array_state_context.some(
      (v) => menusData[v as keyof typeof menusData] === title
    );

  if (!hasAccess) {
    return null;
  }

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        ` flex items-center gap-2 px-4 py-2 ${isActive ? "font-bold text-white" : "text-gray-300"
        }`
      }
      onClick={() => onToggle(null)}
    >
      {icon}
      {title}
    </NavLink>
  );
}

// function SubMenuLink({
//   to,
//   label,
//   onToggle,
//   userAccess_array_state_context,
// }: {
//   to: string;
//   label: string;
//   onToggle: (menuId: string | null) => void;
//   userAccess_array_state_context: string[];
// }) {
//   const hasAccess =
//     userAccess_array_state_context.length === 0 ||
//     userAccess_array_state_context.some(
//       (v) => subMenusData[v as keyof typeof subMenusData] === label
//     );

//   if (!hasAccess) {
//     return null;
//   }

//   return (
//     <NavLink
//       to={to}
//       className={({ isActive }) =>
//         `block px-2 py-1 rounded hover:bg-gray-600 ${isActive ? "font-bold text-white" : "text-gray-400"
//         }`
//       }
//       onClick={() => onToggle(null)}
//     >
//       {label}
//     </NavLink>
//   );
// }


function SubMenuLink({
  to,
  label,
  onToggle,
  userAccess_array_state_context,
}: {
  to: string;
  label: string;
  onToggle: (menuId: string | null) => void;
  userAccess_array_state_context: string[];
}) {


  const hasAccess = userAccess_array_state_context.length > 0 &&
    userAccess_array_state_context.some((v) => {
      const subMenuTitle = subMenusData[v as keyof typeof subMenusData];
      return subMenuTitle === label;
    });



  // console.log(`SubMenuLink "${label}" - hasAccess: ${hasAccess}`);

  if (!hasAccess) {
    return null;
  }
  else {


    return (
      <NavLink
        to={to}
        className={({ isActive }) =>
          `block px-2 py-1 rounded hover:bg-gray-600 ${isActive ? "font-bold text-white" : "text-gray-400"
          }`
        }
        onClick={() => onToggle(null)}
      >
        {label}
      </NavLink>
    );
  }
}

function SideMenu() {
  const { setUserAccess_array_state_context, userAccess_array_state_context, setAdminUserName, setAdminRole } = useGlobalContext();
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [isLoading, setIsLoading] = useState(true);

  const checkLogin = async () => {
    try {
      const data = await axiosHandle.get("admin/", "login", "admin_login");
      if (data?.success) {
        setUserAccess_array_state_context(data.adminAccess);
        console.log("context filled", data.adminAccess);
      }

      if (data && (data?.admin_type || data?.admin_user_name)) {
        data?.admin_type == 1 ? setAdminRole('1') : setAdminRole('0');
        data?.admin_user_name ? setAdminUserName(data?.admin_user_name) : '';
      }

    } catch (error: any) {
      console.error("error in 404 axiosHandle", error);
      if (error?.response?.data?.jwt_error_msg) {
        navigate("/");
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "error",
          title: error.response.data.jwt_error_msg,
          showConfirmButton: false,
          timer: 5000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showSideMenu, setShowSideMenu] = useState<boolean>(false);
  const [mobileSideMenu, setMobileSideMenu] = useState<boolean>(
    () => window.innerWidth <= 768
  );

  const handleExpand = () => {
    setShowSideMenu((prev) => !prev);
  };

  const toggleMenu = (menuId: string | null) => {
    setActiveMenu((prev) => (prev === menuId ? null : menuId));
    console.log("menuId active menu-", menuId, activeMenu)
  };

  useLayoutEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMobileSideMenu(false);
        setShowSideMenu(false);
      } else {
        setMobileSideMenu(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const location = useLocation();

  useEffect(() => {
    setShowSideMenu(false);
  }, [location]);

  // Show loading state while fetching access data
  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-200 items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }
  console.log("active menu-", activeMenu)
  return (
    <div className="flex h-screen bg-gray-200">
      <div
        className={`${mobileSideMenu
          ? `${!showSideMenu
            ? "w-0 overflow-hidden"
            : "w-full absolute left-0 z-10 overflow-y-auto"
          } flex flex-col bg-gray-800 text-white transition-all duration-300 h-screen`
          : "w-[280px] flex flex-col bg-gray-800 text-white transition-all duration-300 h-screen"
          }`}
      >
        <div className="h-16 bg-gray-900 flex items-center justify-between px-4 text-xl font-bold">
          <img className="w-44 mx-auto" src={logo} alt="" />
          {mobileSideMenu && (
            <button
              onClick={handleExpand}
              className="text-white cursor-pointer text-lg"
            >
              <FaTimes />
            </button>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-style text-sm [scrollbar-gutter:stable]">
          <LinkItem
            title="Dashboards"
            to="/dashboard"
            icon={<FaTachometerAlt />}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          />

          <LinkItem
            title="Admin Management"
            to="/sub-admin-management"
            icon={<FaUsersCog />}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          />

          <LinkItem
            title="User Management"
            to="/user-management"
            icon={<FaUsers />}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          />

          {/* system reports menu */}
          <MenuItem
            id="system-reports"
            title="System Reports"
            to="#"
            icon={<FaDatabase />}
            isOpen={activeMenu === "system-reports"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/system-reports/market-win-and-bid-report"
              label="Market Win/Bid"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/system-reports/deposit-transactions"
              label="Deposit Transactions"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/system-reports/withdraw-transactions"
              label="Withdraw Transactions"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          <MenuItem
            id="games-management"
            title="Games Management"
            to="#"
            icon={<FaGamepad />}
            isOpen={activeMenu === "games-management"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/games-management/game-name"
              label="Game Name"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/games/manage-games"
              label="Manage Games"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/games-management/game-rates"
              label="Game Rates"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/games-management/game-result"
              label="Game Result"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/games-management/result-history"
              label="Result History"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/games-management/bid-revert"
              label="Bid Revert"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* star line game menu */}
          <MenuItem
            id="main-starline"
            title="Main Starline"
            to="#"
            icon={<FaTh />}
            isOpen={activeMenu === "main-starline"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/main-starline/game-name"
              label="Game Name(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-starline/game-rates"
              label="Game Rates(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-starline/bid-history"
              label="Bid History(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-starline/upcoming-result"
              label="Upcoming Result"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-starline/game-result"
              label="Game Result(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />

            {/* Main starline bookie corner data */}
            <SubMenuLink
              to="/main-starline/bookie-corner-data"
              label="Bookie Corner(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            {/* <SubMenuLink to="/main-starline/result-history" label="Result History" /> */}
            {/* <SubMenuLink
              to="/main-starline/sell-report"
              label="Sell Report"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            /> */}
            <SubMenuLink
              to="/main-starline/winning-report"
              label="Winning Report"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-starline/bid-revert"
              label="Bid Revert(SL)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* main jackpot game menu */}
          <MenuItem
            id="main-jackpot"
            title="Main Jackpot"
            to="#"
            icon={<FaTh />}
            isOpen={activeMenu === "main-jackpot"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/main-jackpot/game-name"
              label="Game Name(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-jackpot/game-rates"
              label="Game Rates(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-jackpot/bid-history"
              label="Bid History(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-jackpot/game-result"
              label="Game Result(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-jackpot/result-history"
              label="Result History(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/main-jackpot/bookie-corner-group-data"
              label="Bookie Corner(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            {/* <SubMenuLink
              to="/main-jackpot/sell-report"
              label="Sell report"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            /> */}
            <SubMenuLink
              to="/main-jackpot/bid-revert"
              label="Bid Revert(JP)"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* bookie corner */}
          <MenuItem
            id="bookie-corner"
            title="Bookie Corner"
            to="#"
            icon={<FaRegFileAlt />}
            isOpen={activeMenu === "bookie-corner"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/bookie-corner/oc-cutting-group"
              label="OC Cutting Group"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/bookie-corner/oc-cutting"
              label="OC Cutting"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* report management */}
          <MenuItem
            id="report-management"
            title="Report Management"
            to="#"
            icon={<FaChartBar />}
            isOpen={activeMenu === "report-management"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/report-management/winning-prediction"
              label="Winning Prediction"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/report-management/bid-history"
              label="Bid History"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/report-management/bid-archive-history"
              label="Bid Archive History"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/report-management/winning-history"
              label="Winning History"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/report-management/customer-sell-report"
              label="Custormer Sell Report"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* wallet management */}
          <MenuItem
            id="wallet-management"
            title="Wallet Management"
            to="#"
            icon={<FaWallet />}
            isOpen={activeMenu === "wallet-management"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/wallet-management/view-wallet"
              label="View Wallet"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/edit-wallet"
              label="Edit Wallet"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/fund-report"
              label="Fund Report"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/deposit-requests"
              label="Deposit Requests"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/auto-add-points"
              label="Auto Add Points"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/bank-search"
              label="Bank Search"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/wallet-management/wallet-transactions-archive-history"
              label="Transactions Archive"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>

          {/* <MenuItem */}
          <LinkItem
            title="Withdraw Management"
            to="/withdraw-management?status=Pending"
            icon={<FaMoneyBillWave />}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          />

          {/* settings */}
          <MenuItem
            id="settings"
            title="Settings"
            to="#"
            icon={<FaCog />}
            isOpen={activeMenu === "settings"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/settings/change-password"
              label="Change Password"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/app-update"
              label="App Update"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/manual-payment-mode"
              label="Manual Payment Mode"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/auto-result"
              label="Auto Result"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/landing-page"
              label="Landing Page"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/main-settings"
              label="Main Settings"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/withdraw-deposit-timings"
              label="Withdraw Deposit Timings"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/contact-us-details"
              label="Contact Us Details"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/chat-support"
              label="Chat Support"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            {/* <SubMenuLink
              to="/settings/manage-games"
              label="Manage Games"
              onToggle={toggleMenu}
            /> */}
            <SubMenuLink
              to="/settings/payment-gateway-settings"
              label="Payment Gateway Settings"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/settings/image-slider"
              label="Image Slider"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            {/* <SubMenuLink
              to="/settings/home-popup-msg"
              label="Home Popup Msg"
              onToggle={toggleMenu}
            /> */}
          </MenuItem>

          {/* notice management */}
          <MenuItem
            id="notice-management"
            title="Notice Management"
            to="#"
            icon={<FaChartBar />}
            isOpen={activeMenu === "notice-management"}
            onToggle={toggleMenu}
            userAccess_array_state_context={userAccess_array_state_context}
          >
            <SubMenuLink
              to="/notice-management/bell-notification"
              label="Bell Notices"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/notice-management/send-notification"
              label="Send Notification"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
            <SubMenuLink
              to="/notice-management/manage-contents"
              label="Manage Contents"
              onToggle={toggleMenu}
              userAccess_array_state_context={userAccess_array_state_context}
            />
          </MenuItem>
        </nav>
      </div>
      <div className="flex flex-col align-stretch flex-1 overflow-hidden">
        <TopNavBar handleExpand={handleExpand} />
        <div className="flex-1 p-4 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default SideMenu;