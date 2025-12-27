import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AxiosHandle from '../utils/axiosHandle';
import { useGlobalContext } from '../context/globle_context';
import Fail_top_right_message from '../utils/fail_top_right_message';

const Not_found_error: React.FC = () => {
    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);
    let { setUserAccess_array_state_context } = useGlobalContext()
    const checkLogin = async () => {
        try {
            const data = await axiosHandle.get("admin/", "login", 'admin_login');
            if (data?.success) {
                setUserAccess_array_state_context(data.adminAccess)
                navigate(data?.redirectRoute)
            }
        } catch (error: any) {
            console.error("error in 404 axiosHandle", error);
            if (error?.response?.data?.jwt_error_msg) {
                navigate('/');
                Fail_top_right_message(error?.response?.data?.jwt_error_msg)
            }
        }
    };
    useEffect(() => {
        checkLogin();
    }, []);
    return (
        <div>
        </div>
    );
};

export default Not_found_error;
