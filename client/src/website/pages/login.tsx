import { useEffect, useState } from "react";
import logo from "../assets/logo1.png";
import AxiosHandle from "../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import success_top_right_message from "../utils/success_top_right_message";

function Login() {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const checkLogin = async () => {
    try {
      const data = await axiosHandle.get("admin/", "login", 'admin_login');

      console.log(`(((((((()))))) ~ login.tsx:23 ~ checkLogin ~ data.success:`, data.success);
      if (data.success) {
        navigate(data.redirectRoute)
        success_top_right_message(data.msg)
      }else{
        setError(data.msg)
      }
    } catch (error: any) {
      console.log("error in login axiosHandle",error);
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);

  const handle_login = async (e: React.FormEvent) => {
  e.preventDefault();

  let isValid = true;

  if (!email.trim()) {
    setEmailError("Email is required.");
    isValid = false;
  } else {
    setEmailError("");
  }

  if (!password.trim()) {
    setPasswordError("Password is required.");
    isValid = false;
  } else {
    setPasswordError("");
  }

  if (!isValid) return;

  try {
    const data = await axiosHandle.post(
      "admin/loginCheck",
      { email: email, password, accessing: "admin_login" },
      "login"
    );

    if (data.success) {
      navigate(data.redirectRoute);
      success_top_right_message(data.msg);
    }
  } catch (err: any) {
    console.log("error in login axiosHandle", err);
    setError("Something went wrong. Please try again."); // fallback error
  }
};


  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="flex bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-10 w-80">
          <h2 className="text-2xl font-semibold mb-6">LOGIN</h2>
          <p className="text-red-600 text-xs mt-1">{error}</p>
          <form className="space-y-4" onSubmit={handle_login}>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                placeholder="Enter Your Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError("")
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {emailError && (
                <p className="text-red-600 text-xs mt-1">{emailError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setPasswordError("")
                  }}
                  placeholder="••••••"
                  className="w-full px-3 py-2 border border-gray-300 rounded bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                >
                  {showPassword ? <BsEyeSlash size={20} /> : <BsEye size={20} />}
                </button>
              </div>
              {passwordError && (
                <p className="text-red-600 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 cursor-pointer bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
            >
              LOGIN
            </button>
          </form>
        </div>

        <div className="bg-[#070744] w-72 hidden md:flex md:items-center md:justify-center p-8">
          <img src={logo} alt="SATTALOFT Logo" className="w-32" />
        </div>
      </div>
    </div>
  );
}

export default Login;
