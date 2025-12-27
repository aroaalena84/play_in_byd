// import { useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaPowerOff } from "react-icons/fa";
import Swal from "sweetalert2";
import axios from "axios"; // or your AxiosHandle

import { useGlobalContext } from '../context/globle_context';

function TopNavBar({ handleExpand }: { handleExpand: () => void }) {


    // const [isFullscreen, setIsFullscreen] = useState(false);
    // const [dropdownOpen, setDropdownOpen] = useState(false);
    // const dropdownRef = useRef<HTMLDivElement>(null);


    const navigate = useNavigate();
    const location = useLocation();
    const { adminRole, adminUserName } = useGlobalContext();

    // Add this handler function:
    const handleHomeClick = () => {
        if (location.pathname === '/dashboard') {
            window.location.reload();
        } else {
            navigate('/dashboard');
        }
    };

    // const toggleFullscreen = () => {
    //     if (!document.fullscreenElement) {
    //         document.documentElement.requestFullscreen();
    //         setIsFullscreen(true);
    //     } else {
    //         document.exitFullscreen();
    //         setIsFullscreen(false);
    //     }
    // };

    const handleLogout = async () => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: 'Do you want to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Logout',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.get(import.meta.env.VITE_SERVER_URL + 'admin/logout', {
                    withCredentials: true, params: {
                        accessing: 'logout',
                    }
                });
                if (response.data.success) {
                    navigate('/');
                } else {
                    Swal.fire('Failed', response.data.msg || 'Logout failed.', 'error');
                }
            } catch (error) {
                console.log(error)
                Swal.fire('Error', 'Something went wrong during logout.', 'error');
            }
        }
    };

    // useEffect(() => {
    // const handleClickOutside = (event: MouseEvent) => {
    //     if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
    //         setDropdownOpen(false);
    //     }
    // };
    //     document.addEventListener("mousedown", handleClickOutside);
    //     return () => document.removeEventListener("mousedown", handleClickOutside);
    // }, []);

    return (
        <div className="h-16 bg-white flex items-center justify-between px-4 py-2 relative">
            <div className="flex items-center space-x-4">
                <FaBars onClick={handleExpand} className="text-xl inline-block lg:hidden text-gray-700 cursor-pointer" />
                {/* <Link to="/dashboard" className="text-blue-600 font-bold cursor-pointer">Home</Link> */}
                <button
                    type="button"
                    onClick={handleHomeClick}
                    className="text-blue-600 font-bold cursor-pointer bg-transparent border-none p-0"
                >
                    Home
                </button>
            </div>

            {/* <div className="flex items-center space-x-4 w-max[100px]"> */}
            <div className="flex items-center space-x-2 w-auto">
                {/* <button onClick={toggleFullscreen} className="text-gray-600 hover:text-black cursor-pointer">
                    {isFullscreen ? <FaCompress /> : <FaExpand />}
                </button> */}

                {adminUserName && (
                    <div className="flex flex-col justify-center space-y-0.5 px-3 py-2 text-sm text-gray-700">
                        <span className="font-medium text-gray-900 text-center truncate">
                            {adminUserName}
                        </span>
                        {adminRole && (
                            <span className="text-x text-gray-500 text-center">
                                {`${adminRole == "0" ? "Admin" : "Sub Admin"}`}
                            </span>
                        )}
                    </div>
                )}

                <button
                    onClick={() => {
                        handleLogout();
                    }}
                    className="flex cursor-pointer items-center px-4 py-2  text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all"
                >
                    <FaPowerOff className="w-4 h-4 text-gray-500" />
                </button>

                {/* <div ref={dropdownRef} className="relative">
                    <div
                        className="flex items-center space-x-1 cursor-pointer"
                        onClick={() => setDropdownOpen(prev => !prev)}
                    >
                        <img
                            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                            alt="User"
                            className="w-8 h-8 rounded-full object-cover"
                        />
                        <FaChevronDown className="text-gray-600 size-3.5 ml-0.5" />
                    </div>

                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
                            <button
                                onClick={() => {
                                    setDropdownOpen(false);
                                    navigate('/main-settings');
                                }}
                                className="flex cursor-pointer items-center gap-2 px-4 py-2 w-full text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all"
                            >
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M12 15v2m0-6v2m0-6v2m4 6h4m-4 4h4m-4-8h4m-4-4h4M4 6h16M4 10h4M4 14h4M4 18h4" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Settings
                            </button>
                            <button
                                onClick={() => {
                                    setDropdownOpen(false);
                                    handleLogout();
                                }}
                                className="flex cursor-pointer items-center gap-2 px-4 py-2 w-full text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all"
                            >
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1m0-9V5m0 14a9 9 0 100-18 9 9 0 000 18z" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Logout
                            </button>
                        </div>
                    )}
                </div> */}
            </div>
        </div>
    );
}

export default TopNavBar;
