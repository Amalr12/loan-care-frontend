import "./App.css";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/home";
import Auth from "./auth/auth";
import Dashboard from "./pages/Dashboard";
import AdminHome from "./admin/pages/AdminHome";

function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/register" element={<Auth register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin-home" element={<AdminHome />} />
            </Routes>
            <ToastContainer position="top-right" autoClose={2500} />
        </>
    );
}

export default App;
