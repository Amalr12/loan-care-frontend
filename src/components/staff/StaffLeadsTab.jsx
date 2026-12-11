import { useState } from "react";
import { toast } from "react-toastify";
import { FaPhoneAlt, FaFileUpload, FaUniversity, FaSearch } from "react-icons/fa";
import { logCallAPI } from "../../services/allApi";
import { formatCurrency, formatDateTime, getStatusBadgeClass } from "../../utils/formatters";

const CALL_OUTCOMES = [
    "Connected - Interested",
    "Connected - Not Interested",
    "Follow-Up Requested",
    "Callback Scheduled",
    "No Answer",
    "Busy",
    "Switched Off",
    "Wrong Number"
];

export default function StaffLeadsTab({
    leads,
    schemes,
    onRefresh,
    onGoToDocs,
    onGoToApply
}) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [callingLead, setCallingLead] = useState(null);
    const [callForm, setCallForm] = useState({
        callStatus: "Connected - Interested",
        schemeId: "",
        remarks: "",
        notInterestedReason: "",
        nextFollowUpDate: "",
        followUpNote: "",
        durationSeconds: 120
    });
    const [saving, setSaving] = useState(false);

    const filteredLeads = leads.filter((lead) => {
        if (statusFilter !== "All" && lead.status !== statusFilter && lead.interestStatus !== statusFilter) {
            return false;
        }
        if (search) {
            const q = search.toLowerCase();
            return (
                lead.name?.toLowerCase().includes(q) ||
                lead.phone?.toLowerCase().includes(q) ||
                lead.city?.toLowerCase().includes(q)
            );
        }
        return true;
    });

    const openCallModal = (lead) => {
        setCallingLead(lead);
        setCallForm({
            callStatus: "Connected - Interested",
            schemeId: lead.pitchedSchemeId?._id || lead.pitchedSchemeId || "",
            remarks: "",
            notInterestedReason: "",
            nextFollowUpDate: "",
            followUpNote: "",
            durationSeconds: 120
        });
    };

    const handleLogCall = async (e) => {
        e.preventDefault();
        setSaving(true);
        const chosenScheme = schemes.find((s) => s._id === callForm.schemeId);
        const res = await logCallAPI({
            leadId: callingLead._id,
            callStatus: callForm.callStatus,
            remarks: callForm.remarks,
            notInterestedReason:
                callForm.callStatus === "Connected - Not Interested" ? callForm.notInterestedReason : "",
            durationSeconds: Number(callForm.durationSeconds) || 0,
            schemeId: callForm.schemeId || null,
            schemeName: chosenScheme ? `${chosenScheme.bankId?.name || chosenScheme.bankName} - ${chosenScheme.schemeName}` : "",
            nextFollowUpDate: callForm.nextFollowUpDate || null,
            followUpNote: callForm.followUpNote
        });
        setSaving(false);

        if (res.status === 200) {
            toast.success("Call logged and daily target updated!");
            setCallingLead(null);
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to log call");
        }
    };

    return (
        <div className="space-y-5">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row gap-3 justify-between">
                    <div className="relative flex-1">
                        <FaSearch className="absolute left-3 top-3 text-slate-400 text-xs" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search assigned customer by name, phone, or city..."
                            className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="All">All Assigned Leads ({leads.length})</option>
                        {["New", "Interested", "Not Interested", "Follow-Up", "No Answer", "Documents Pending", "Application Submitted", "Approved", "Disbursed"].map((st) => (
                            <option key={st} value={st}>{st}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Loan Need</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Calls & Last Remark</th>
                            <th className="p-3.5">Follow-Up</th>
                            <th className="p-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredLeads.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                    No assigned leads match this filter. Ask Admin to distribute leads.
                                </td>
                            </tr>
                        ) : (
                            filteredLeads.map((lead) => (
                                <tr key={lead._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{lead.name}</div>
                                        <div className="text-xs text-slate-600 font-medium">{lead.phone}</div>
                                        <div className="text-[11px] text-slate-400">{lead.city || "N/A"} • {lead.email || "No email"}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-medium text-slate-800">{lead.loanType}</div>
                                        <div className="text-xs text-slate-500">
                                            {formatCurrency(lead.requestedAmount)} • Income: {formatCurrency(lead.monthlyIncome)}
                                        </div>
                                        {lead.pitchedSchemeName && (
                                            <div className="text-[11px] text-blue-600 font-medium mt-0.5">
                                                Scheme: {lead.pitchedSchemeName}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-3.5">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(lead.status)}`}>
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td className="p-3.5 max-w-[210px]">
                                        <div className="text-xs font-semibold text-slate-700">{lead.totalCalls || 0} call(s)</div>
                                        <div className="text-xs text-slate-500 truncate">{lead.lastRemark || "Not called yet"}</div>
                                    </td>
                                    <td className="p-3.5 text-xs text-slate-600">
                                        {lead.nextFollowUpDate && !lead.followUpCompleted
                                            ? formatDateTime(lead.nextFollowUpDate)
                                            : "-"}
                                    </td>
                                    <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                                        <button
                                            onClick={() => openCallModal(lead)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                                        >
                                            <FaPhoneAlt className="text-[10px]" /> Call
                                        </button>
                                        <button
                                            onClick={() => onGoToDocs(lead._id)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold cursor-pointer"
                                            title="Upload Customer Documents"
                                        >
                                            <FaFileUpload className="text-[10px]" /> Docs
                                        </button>
                                        <button
                                            onClick={() => onGoToApply(lead._id)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer"
                                            title="Create Loan Application"
                                        >
                                            <FaUniversity className="text-[10px]" /> Apply
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Call & Update Modal */}
            {callingLead && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <form onSubmit={handleLogCall} className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                    Call Customer: {callingLead.name}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {callingLead.phone} • {callingLead.loanType} ({formatCurrency(callingLead.requestedAmount)}) • Income: {formatCurrency(callingLead.monthlyIncome)}/mo
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Call Status / Outcome *</label>
                                <select
                                    value={callForm.callStatus}
                                    onChange={(e) => setCallForm({ ...callForm, callStatus: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                                >
                                    {CALL_OUTCOMES.map((out) => (
                                        <option key={out} value={out}>{out}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Introduce Loan Scheme</label>
                                <select
                                    value={callForm.schemeId}
                                    onChange={(e) => setCallForm({ ...callForm, schemeId: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                                >
                                    <option value="">-- Optional: Select Bank Scheme --</option>
                                    {schemes.map((sc) => (
                                        <option key={sc._id} value={sc._id}>
                                            {sc.bankId?.name || sc.bankName} - {sc.schemeName} ({sc.interestRate}%)
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {callForm.callStatus === "Connected - Not Interested" && (
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Not-Interested Reason</label>
                                <input
                                    value={callForm.notInterestedReason}
                                    onChange={(e) => setCallForm({ ...callForm, notInterestedReason: e.target.value })}
                                    placeholder="e.g. High interest rate, Already got loan, Not looking now"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Call Remarks *</label>
                            <textarea
                                required
                                rows={2}
                                value={callForm.remarks}
                                onChange={(e) => setCallForm({ ...callForm, remarks: e.target.value })}
                                placeholder="Write customer response, scheme discussed, eligibility notes..."
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Schedule Follow-Up (Optional)</label>
                                <input
                                    type="datetime-local"
                                    value={callForm.nextFollowUpDate}
                                    onChange={(e) => setCallForm({ ...callForm, nextFollowUpDate: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Follow-Up Note</label>
                                <input
                                    value={callForm.followUpNote}
                                    onChange={(e) => setCallForm({ ...callForm, followUpNote: e.target.value })}
                                    placeholder="e.g. Call back at 4 PM for PAN"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setCallingLead(null)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                            >
                                {saving ? "Saving..." : "Save Call Log"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
