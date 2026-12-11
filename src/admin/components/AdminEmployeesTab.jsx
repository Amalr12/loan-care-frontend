import { useState } from "react";
import { toast } from "react-toastify";
import { FaUserPlus, FaTrash, FaBan, FaCheck } from "react-icons/fa";
import { createEmployeeAPI, updateEmployeeAPI, deleteEmployeeAPI } from "../../services/allApi";
import { getStatusBadgeClass } from "../../utils/formatters";

export default function AdminEmployeesTab({ employees, onRefresh }) {
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        phone: "",
        department: "Call Centre",
        employeeCode: "",
        role: "staff",
        dailyCallTarget: 100
    });

    const handleCreate = async (e) => {
        e.preventDefault();
        const res = await createEmployeeAPI(form);
        if (res.status === 200) {
            toast.success("Employee account created");
            setShowModal(false);
            setForm({
                username: "",
                email: "",
                password: "",
                phone: "",
                department: "Call Centre",
                employeeCode: "",
                role: "staff",
                dailyCallTarget: 100
            });
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to create employee");
        }
    };

    const handleStatusToggle = async (emp, nextStatus) => {
        const res = await updateEmployeeAPI(emp._id, { status: nextStatus });
        if (res.status === 200) {
            toast.success(`${emp.username} marked as ${nextStatus}`);
            onRefresh();
        } else {
            toast.error("Failed to update access status");
        }
    };

    const handleRoleChange = async (emp, nextRole) => {
        const res = await updateEmployeeAPI(emp._id, { role: nextRole });
        if (res.status === 200) {
            toast.success(`Role updated to ${nextRole}`);
            onRefresh();
        }
    };

    const handleTargetChange = async (emp, newTarget) => {
        const val = Number(newTarget);
        if (!val || val < 1) return;
        const res = await updateEmployeeAPI(emp._id, { dailyCallTarget: val });
        if (res.status === 200) {
            toast.success(`Daily target updated to ${val}`);
            onRefresh();
        }
    };

    const handleDelete = async (emp) => {
        if (!window.confirm(`Delete employee ${emp.username}?`)) return;
        const res = await deleteEmployeeAPI(emp._id);
        if (res.status === 200) {
            toast.success("Employee deleted");
            onRefresh();
        }
    };

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Employee Management & Access Control</h2>
                    <p className="text-xs text-slate-500">
                        Manage your ~20 call centre staff, roles (`admin` / `staff`), account access (`active` / `blocked`), and daily call targets.
                    </p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                >
                    <FaUserPlus /> Add Employee
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Employee</th>
                            <th className="p-3.5">Code / Dept</th>
                            <th className="p-3.5">Role</th>
                            <th className="p-3.5">Daily Target</th>
                            <th className="p-3.5">Access Status</th>
                            <th className="p-3.5 text-right">Controls</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {employees.map((emp) => (
                            <tr key={emp._id} className="hover:bg-slate-50/70">
                                <td className="p-3.5">
                                    <div className="font-semibold text-slate-900">{emp.username}</div>
                                    <div className="text-xs text-slate-500">{emp.email} • {emp.phone || "No phone"}</div>
                                </td>
                                <td className="p-3.5">
                                    <div className="text-xs font-semibold text-slate-800">{emp.employeeCode || "N/A"}</div>
                                    <div className="text-xs text-slate-500">{emp.department || "Call Centre"}</div>
                                </td>
                                <td className="p-3.5">
                                    <select
                                        value={emp.role || "staff"}
                                        disabled={emp.email === "admin@gmail.com"}
                                        onChange={(e) => handleRoleChange(emp, e.target.value)}
                                        className="border border-slate-300 rounded-lg px-2 py-1 text-xs bg-white"
                                    >
                                        <option value="staff">Staff</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </td>
                                <td className="p-3.5">
                                    <input
                                        type="number"
                                        defaultValue={emp.dailyCallTarget || 100}
                                        onBlur={(e) => {
                                            if (Number(e.target.value) !== (emp.dailyCallTarget || 100)) {
                                                handleTargetChange(emp, e.target.value);
                                            }
                                        }}
                                        className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-xs"
                                    />
                                </td>
                                <td className="p-3.5">
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${getStatusBadgeClass(emp.status || "active")}`}>
                                        {emp.status || "active"}
                                    </span>
                                </td>
                                <td className="p-3.5 text-right space-x-2">
                                    {emp.email !== "admin@gmail.com" && (
                                        <>
                                            {emp.status === "active" ? (
                                                <button
                                                    onClick={() => handleStatusToggle(emp, "blocked")}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold cursor-pointer hover:bg-amber-100"
                                                >
                                                    <FaBan /> Block
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleStatusToggle(emp, "active")}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer hover:bg-emerald-100"
                                                >
                                                    <FaCheck /> Activate
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(emp)}
                                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                title="Delete Employee"
                                            >
                                                <FaTrash />
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">Create Employee Account</h3>
                        <input
                            required
                            placeholder="Full Name *"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            required
                            type="email"
                            placeholder="Email *"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            required
                            type="password"
                            placeholder="Password *"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                placeholder="Phone"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <input
                                placeholder="Emp Code (e.g. EMP-101)"
                                value={form.employeeCode}
                                onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <select
                                value={form.role}
                                onChange={(e) => setForm({ ...form, role: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            >
                                <option value="staff">Staff (Call Centre)</option>
                                <option value="admin">Admin</option>
                            </select>
                            <input
                                type="number"
                                placeholder="Daily Target (100)"
                                value={form.dailyCallTarget}
                                onChange={(e) => setForm({ ...form, dailyCallTarget: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                            >
                                Create Employee
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
