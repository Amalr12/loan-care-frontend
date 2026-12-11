import { useState } from "react";
import { toast } from "react-toastify";
import { FaCheckCircle, FaPhoneAlt } from "react-icons/fa";
import { completeFollowUpAPI } from "../../services/allApi";
import { formatCurrency, formatDateTime, getStatusBadgeClass } from "../../utils/formatters";

export default function AdminCustomersFollowUpsTab({ leads, callLogs, followUps, onRefresh }) {
    const [viewMode, setViewMode] = useState("followups");
    const [interestFilter, setInterestFilter] = useState("All");

    const handleMarkComplete = async (leadId) => {
        const res = await completeFollowUpAPI(leadId);
        if (res.status === 200) {
            toast.success("Follow-up marked completed");
            onRefresh();
        }
    };

    const filteredCustomers = leads.filter((l) => {
        if (interestFilter !== "All" && l.interestStatus !== interestFilter) return false;
        return true;
    });

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Customer & Follow-Up Management</h2>
                    <p className="text-xs text-slate-500">
                        Monitor scheduled customer follow-ups, interested / not-interested classifications, and recent call remarks.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode("followups")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                            viewMode === "followups" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                        }`}
                    >
                        Scheduled Follow-Ups ({followUps.filter((f) => !f.followUpCompleted).length})
                    </button>
                    <button
                        onClick={() => setViewMode("customers")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                            viewMode === "customers" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                        }`}
                    >
                        Customer Directory ({leads.length})
                    </button>
                    <button
                        onClick={() => setViewMode("calls")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                            viewMode === "calls" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                        }`}
                    >
                        Recent Call Logs ({callLogs.length})
                    </button>
                </div>
            </div>

            {viewMode === "followups" && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <th className="p-3.5">Customer</th>
                                <th className="p-3.5">Assigned Staff</th>
                                <th className="p-3.5">Follow-Up Schedule</th>
                                <th className="p-3.5">Note / Remark</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {followUps.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">
                                        No follow-ups scheduled yet.
                                    </td>
                                </tr>
                            ) : (
                                followUps.map((f) => (
                                    <tr key={f._id} className="hover:bg-slate-50/70">
                                        <td className="p-3.5">
                                            <div className="font-semibold text-slate-900">{f.name}</div>
                                            <div className="text-xs text-slate-500">{f.phone} • {f.loanType}</div>
                                        </td>
                                        <td className="p-3.5 text-xs font-semibold text-blue-700">
                                            {f.assignedTo?.username || "Unassigned"}
                                        </td>
                                        <td className="p-3.5 text-xs font-medium text-slate-800">
                                            {formatDateTime(f.nextFollowUpDate)}
                                        </td>
                                        <td className="p-3.5 text-xs text-slate-600 max-w-xs">
                                            {f.followUpNote || f.lastRemark || "-"}
                                        </td>
                                        <td className="p-3.5">
                                            <span
                                                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                                                    f.followUpCompleted
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : "bg-amber-50 text-amber-700 border-amber-200"
                                                }`}
                                            >
                                                {f.followUpCompleted ? "Completed" : "Pending"}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-right">
                                            {!f.followUpCompleted && (
                                                <button
                                                    onClick={() => handleMarkComplete(f._id)}
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                                                >
                                                    <FaCheckCircle /> Complete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {viewMode === "customers" && (
                <div className="space-y-3">
                    <div className="flex gap-2">
                        {["All", "Interested", "Not Interested", "Pending"].map((f) => (
                            <button
                                key={f}
                                onClick={() => setInterestFilter(f)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                                    interestFilter === f
                                        ? "bg-slate-900 text-white border-slate-900"
                                        : "bg-white text-slate-700 border-slate-300"
                                }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                    <th className="p-3.5">Customer</th>
                                    <th className="p-3.5">Loan Need</th>
                                    <th className="p-3.5">Interest</th>
                                    <th className="p-3.5">Pitched Scheme</th>
                                    <th className="p-3.5">Assigned Staff</th>
                                    <th className="p-3.5">Last Remark</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredCustomers.map((c) => (
                                    <tr key={c._id} className="hover:bg-slate-50/70">
                                        <td className="p-3.5">
                                            <div className="font-semibold text-slate-900">{c.name}</div>
                                            <div className="text-xs text-slate-500">{c.phone} • {c.city || "N/A"}</div>
                                        </td>
                                        <td className="p-3.5">
                                            <div className="font-medium">{c.loanType}</div>
                                            <div className="text-xs text-slate-500">{formatCurrency(c.requestedAmount)}</div>
                                        </td>
                                        <td className="p-3.5">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(c.status)}`}>
                                                {c.interestStatus} ({c.status})
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-xs text-slate-700">{c.pitchedSchemeName || "-"}</td>
                                        <td className="p-3.5 text-xs font-semibold text-blue-700">{c.assignedTo?.username || "Unassigned"}</td>
                                        <td className="p-3.5 text-xs text-slate-600 max-w-xs">{c.lastRemark || c.notInterestedReason || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {viewMode === "calls" && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <th className="p-3.5">Time</th>
                                <th className="p-3.5">Staff</th>
                                <th className="p-3.5">Customer</th>
                                <th className="p-3.5">Call Outcome</th>
                                <th className="p-3.5">Scheme Pitched</th>
                                <th className="p-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {callLogs.map((log) => (
                                <tr key={log._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5 text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                                    <td className="p-3.5 text-xs font-semibold text-blue-700">
                                        {log.employeeId?.username || log.employeeName}
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                            <FaPhoneAlt className="text-[10px] text-slate-400" />
                                            {log.leadName || log.leadId?.name}
                                        </div>
                                        <div className="text-xs text-slate-500">{log.leadPhone || log.leadId?.phone}</div>
                                    </td>
                                    <td className="p-3.5 text-xs font-semibold">{log.callStatus}</td>
                                    <td className="p-3.5 text-xs text-slate-600">{log.schemeName || "-"}</td>
                                    <td className="p-3.5 text-xs text-slate-600 max-w-xs">{log.remarks || "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
