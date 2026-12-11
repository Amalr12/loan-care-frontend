import React, { useState } from "react";
import { FaRegUserCircle } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loginAPI, registerAPI } from "../services/allApi";

export default function Auth({ register }) {
    const [userDetails, setUserDetails] = useState({
        username: "",
        email: "",
        password: ""
    });

    const navigate = useNavigate();

    const handleRegister = async () => {
        const { username, email, password } = userDetails;
        if (!username || !email || !password) {
            toast.warning("Fill the form completely");
            return;
        }
        const result = await registerAPI(userDetails);
        if (result.status === 200) {
            toast.success("Registered successfully! Please sign in.");
            setUserDetails({ username: "", email: "", password: "" });
            navigate("/login");
        } else if (result.status === 406) {
            toast.warning(result.response?.data || "User already exists");
        } else {
            toast.error(result.response?.data || "Something went wrong");
        }
    };

    const handleLogin = async () => {
        const { email, password } = userDetails;
        if (!email || !password) {
            toast.warning("Fill the form completely");
            return;
        }
        const result = await loginAPI({ email, password });

        if (result.status === 200) {
            const user = result.data.existingUser;
            toast.success("Login Successful");
            sessionStorage.setItem("exitstingUser", JSON.stringify(user));
            sessionStorage.setItem("existingUser", JSON.stringify(user));
            sessionStorage.setItem("token", result.data.token);
            setUserDetails({ username: "", email: "", password: "" });

            const isAdmin = user.role === "admin" || user.email?.toLowerCase() === "admin@gmail.com";
            setTimeout(() => {
                navigate(isAdmin ? "/admin-home" : "/dashboard");
            }, 600);
        } else if (result.status === 403 || result.status === 406) {
            toast.warning(result.response?.data || "Invalid credentials");
        } else {
            toast.error("Something went wrong!");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-10 w-full flex justify-center items-center flex-col px-4">
            <div className="w-full max-w-md">
                <form className="bg-blue-700 p-8 sm:p-10 rounded-2xl shadow-xl flex justify-center items-center flex-col w-full">
                    <div
                        style={{ width: "70px", height: "70px", borderRadius: "50%", border: "1px solid white" }}
                        className="flex justify-center items-center text-white"
                    >
                        <FaRegUserCircle className="text-6xl" />
                    </div>

                    {register ? (
                        <h1 className="text-white text-2xl font-bold my-5">Register</h1>
                    ) : (
                        <h1 className="text-white text-2xl font-bold my-5">Login</h1>
                    )}

                    {register && (
                        <div className="my-2 w-full">
                            <label className="text-white text-sm font-medium block mb-1">Username</label>
                            <input
                                value={userDetails.username}
                                onChange={(e) => setUserDetails({ ...userDetails, username: e.target.value })}
                                type="text"
                                placeholder="Enter your Username"
                                className="w-full bg-white rounded-lg p-2.5 text-slate-800 outline-none"
                            />
                        </div>
                    )}
                    <div className="my-2 w-full">
                        <label className="text-white text-sm font-medium block mb-1">Email</label>
                        <input
                            value={userDetails.email}
                            onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                            type="email"
                            placeholder="Enter your Email"
                            className="w-full bg-white rounded-lg p-2.5 text-slate-800 outline-none"
                        />
                    </div>
                    <div className="my-2 w-full">
                        <label className="text-white text-sm font-medium block mb-1">Password</label>
                        <input
                            value={userDetails.password}
                            onChange={(e) => setUserDetails({ ...userDetails, password: e.target.value })}
                            type="password"
                            placeholder="Enter your Password"
                            className="w-full bg-white rounded-lg p-2.5 text-slate-800 outline-none"
                        />
                    </div>
                    <div className="my-4 w-full">
                        {register ? (
                            <button
                                type="button"
                                onClick={handleRegister}
                                className="w-full bg-gray-950 cursor-pointer p-2.5 rounded-lg text-white font-semibold hover:bg-gray-800 transition-colors"
                            >
                                Register
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleLogin}
                                className="w-full bg-gray-950 cursor-pointer p-2.5 rounded-lg text-white font-semibold hover:bg-gray-800 transition-colors"
                            >
                                Login
                            </button>
                        )}
                    </div>

                    <div className="text-white text-sm">
                        {register ? (
                            <p>
                                Already a User?{" "}
                                <Link to="/login" className="text-blue-200 underline font-medium">
                                    Login
                                </Link>
                            </p>
                        ) : (
                            <p>
                                New User?{" "}
                                <Link to="/register" className="text-blue-200 underline font-medium">
                                    Register
                                </Link>
                            </p>
                        )}
                    </div>

                    <Link to="/" className="text-blue-200 hover:text-white text-xs mt-4 underline">
                        Back to Home
                    </Link>
                </form>
            </div>
        </div>
    );
}
