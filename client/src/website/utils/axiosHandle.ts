import axios from 'axios';
import type { NavigateFunction } from 'react-router-dom';
import Fail_top_right_message from './fail_top_right_message';

class AxiosHandle {
    private navigate: NavigateFunction;

    // Declare the private method at class level
    #getTokenFromCookie(): string | null {
        const cookieValue = document.cookie
            .split('; ')
            .find(row => row.startsWith('unique_jwt_token='))
            ?.split('=')[1];

        return cookieValue ? decodeURIComponent(cookieValue) : null;
    }

    constructor(navigate: NavigateFunction) {
        this.navigate = navigate;
    }

    #error_handle(error: any) {
        if (error?.response?.data?.jwt_error_msg) {
            this.navigate('/');
            Fail_top_right_message(error.response.data.jwt_error_msg || 'JWT error')
        }
    }

    async get(route: string, componentName: string, accessing: string | null) {
        try {
            const token = this.#getTokenFromCookie();
            const config = {
                withCredentials: true,
                params: { accessing },
                headers: token ? {
                    'Authorization': `Bearer ${token}`,
                    'X-Token': token
                } : {}
            };

            const response = await axios.get(import.meta.env.VITE_SERVER_URL + route, config);
            return response.data;
        } catch (error: any) {
            if (route !== 'admin/') {
                this.#error_handle(error);
            }
            if (!error?.response?.data?.jwt_error_msg && !error?.response?.data?.page_not_allowed_error_msg) {
                Fail_top_right_message(error?.response?.data?.msg)
            }
            if (error?.response?.data?.page_not_allowed_error_msg) {
                this.navigate('/404');
                return null;
            }
            console.error(`GET request for ${componentName} failed:`, error);
            throw error;
        }
    }

    async post(route: string, body: object, componentName: string, accessing: string | null = null) {
        try {
            const token = this.#getTokenFromCookie();
            const isFormData = body instanceof FormData;

            // If body is FormData and we have accessing parameter, append it
            if (isFormData && accessing && body instanceof FormData) {
                console.log("form data truiiiii")
                body.append('accessing', accessing);
            }

            const config = {
                withCredentials: true,
                headers: {
                    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
                    ...(token ? {
                        'Authorization': `Bearer ${token}`,
                        'X-Token': token
                    } : {})
                }
            };

            const response = await axios.post(import.meta.env.VITE_SERVER_URL + route, body, config);
            return response.data;
        } catch (error: any) {
            this.#error_handle(error);
            if (error?.response?.data?.page_not_allowed_error_msg) {
                this.navigate('/404');
                return error?.response?.data || null;

            }

            console.error(`POST request for ${componentName} failed:`, error);

            // More detailed error logging
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
                console.error('Response headers:', error.response.headers);
            }

            throw error;
        }
    }

    // Add delete method if needed
    // Add delete method - fixed signature
    // async delete(
    //     route: string,
    //     componentName: string,
    //     data: any = {},
    //     accessing: string | null = null
    // ) {
    //     try {
    //         const token = this.#getTokenFromCookie();

    //         const payload = {
    //             ...data,
    //             ...(accessing ? { accessing } : {}), // merge accessing into body
    //         };

    //         const config = {
    //             withCredentials: true,
    //             data: payload, // ✅ Axios will send this as request body
    //             headers: token
    //                 ? {
    //                     Authorization: `Bearer ${token}`,
    //                     "X-Token": token,
    //                     "Content-Type": "application/json",
    //                 }
    //                 : {},
    //         };

    //         const response = await axios.post(import.meta.env.VITE_SERVER_URL + route, config);
    //         return response.data;
    //     } catch (err) {
    //         console.error(`[${componentName}] DELETE error:`, err);
    //         throw err;
    //     }
    // }

    // Alternative: Using actual DELETE method
    // async delete(
    //     route: string,
    //     componentName: string,
    //     data: any = {},
    //     accessing: string | null = null
    // ) {
    //     try {
    //         const token = this.#getTokenFromCookie();

    //         const config = {
    //             withCredentials: true,
    //             data: { // For DELETE requests, data goes in config.data
    //                 ...data,
    //                 ...(accessing ? { accessing } : {}),
    //             },
    //             headers: token ? {
    //                 'Authorization': `Bearer ${token}`,
    //                 'X-Token': token,
    //                 'Content-Type': 'application/json'
    //             } : {}
    //         };

    //         // Use actual DELETE method
    //         const response = await axios.delete(
    //             import.meta.env.VITE_SERVER_URL + route,
    //             config
    //         );

    //         return response.data;
    //     } catch (error: any) {
    //         this.#error_handle(error);

    //         if (error?.response?.data?.page_not_allowed_error_msg) {
    //             this.navigate('/404');
    //             return error?.response?.data || null;
    //         }

    //         console.error(`DELETE request for ${componentName} failed:`, error);
    //         throw error;
    //     }
    // }

    async delete(
        route: string,
        componentName: string,
        data: any = {},
        accessing: string | null = null
    ) {
        try {
            const token = this.#getTokenFromCookie();

            // Prepare the request body
            const requestBody = {
                ...data,
                ...(accessing ? { accessing } : {}),
            };

            const config = {
                withCredentials: true,
                headers: token ? {
                    'Authorization': `Bearer ${token}`,
                    'X-Token': token,
                    'Content-Type': 'application/json'
                } : {}
            };

            // Use POST method since your backend route is POST
            const response = await axios.post(
                import.meta.env.VITE_SERVER_URL + route,
                requestBody, // Request body
                config       // Config
            );

            return response.data;
        } catch (error: any) {
            this.#error_handle(error);

            if (error?.response?.data?.page_not_allowed_error_msg) {
                this.navigate('/404');
                return error?.response?.data || null;
            }

            console.error(`DELETE request for ${componentName} failed:`, error);

            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
            }

            throw error;
        }
    }




}

export default AxiosHandle;