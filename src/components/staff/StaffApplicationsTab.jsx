import { useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaCommentDots } from "react-icons/fa";
import { addApplicationFollowUpAPI, createApplicationAPI } from "../../services/allApi";
import { formatCurrency, formatDateTime, getStatusBadgeClass } from "../../utils/formatters";

export default function StaffApplicationsTab({
    leads,
    banks,
    schemes,
    applications,
    preselectedLeadId,
    onRefresh
}) {
    const [form, setForm] = useState({
        leadId: preselectedLeadId || "",
        bankId: "",
        schemeId: "",
        requestedAmount: "",
        tenureMonths: 36,
        remarks: ""
    });
    const [followUpApp, setFollowUpApp] = useState(null);
    const [followUpNote, setFollowUpNote] = useState("");

    const filteredSchemes = form.bankId
        ? schemes.filter((s) => String(s.bankId?._id || s.bankId) === form.bankId)
        : schemes;

    const handleCreateApp = async (e) => {
        e.preventDefault();
        const selectedLead = form.leadId || preselectedLeadId;
        if (!selectedLead || !form.bankId || !form.schemeId || !form.requestedAmount) {
            toast.warning("Select customer, bank, scheme, and loan amount");
            return;
        }
        const res = await createApplicationAPI({
            ...form,
            leadId: selectedLead
        });
        if (res.status === 200) {
            toast.success("Loan application submitted for bank processing!");
            setForm({
                leadId: "",
                bankId: "",
                schemeId: "",
                requestedAmount: "",
                tenureMonths: 36,
                remarks: ""
            });
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to create application");
        }
    };

    const handleAddFollowUp = async (e) => {
        e.preventDefault();
        if (!followUpNote.trim()) return;
        const res = await addApplicationFollowUpAPI(followUpApp._id, { note: followUpNote });
        if (res.status === 200) {
            toast.success("Follow-up note added to loan application");
            setFollowUpApp(null);
            setFollowUpNote("");
            onRefresh();
        } else {
            toast.error("Failed to add follow-up");
        }
    };

    return (
        <div className="space-y-6">
            {/* Submit Application */}
            <form onSubmit={handleCreateApp} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Submit Loan Application</h2>
                    <p className="text-xs text-slate-500">
                        Convert interested customers into bank loan applications and coordinate until approval & disbursement.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <select
                        required
                        value={form.leadId || preselectedLeadId || ""}
                        onChange={(e) => {
                            const selected = leads.find((l) => l._id === e.target.value);
                            setForm({
                                ...form,
                                leadId: e.target.value,
                                requestedAmount: selected?.requestedAmount || form.requestedAmount
                            });
                        }}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="">-- Select Customer Lead * --</option>
                        {leads.map((l) => (
                            <option key={l._id} value={l._id}>
                                {l.name} ({l.phone}) - {l.loanType}
                            </option>
                        ))}
                    </select>
                    <select
                        required
                        value={form.bankId}
                        onChange={(e) => setForm({ ...form, bankId: e.target.value, schemeId: "" })}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="">-- Select Partner Bank * --</option>
                        {banks.map((b) => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                        ))}
                    </select>
                    <select
                        required
                        value={form.schemeId}
                        onChange={(e) => setForm({ ...form, schemeId: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="">-- Select Loan Scheme * --</option>
                        {filteredSchemes.map((sc) => (
                            <option key={sc._id} value={sc._id}>
                                {sc.schemeName} ({sc.interestRate}%)
                            </option>
                        ))}
                    </select>
                    <input
                        required
                        type="number"
                        placeholder="Requested Loan Amount *"
                        value={form.requestedAmount}
                        onChange={(e) => setForm({ ...form, requestedAmount: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="Tenure (Months)"
                        value={form.tenureMonths}
                        onChange={(e) => setForm({ ...form, tenureMonths: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                        placeholder="Initial Remarks"
                        value={form.remarks}
                        onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                >
                    <FaPlus /> Submit Loan Application
                </button>
            </form>

            {/* Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <div className="p-4 border-b border-slate-200 font-bold text-slate-900">
                    Loan Application Follow-Ups ({applications.length})
                </div>
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">App # & Customer</th>
                            <th className="p-3.5">Bank & Scheme</th>
                            <th className="p-3.5">Amount</th>
                            <th className="p-3.5">Stage</th>
                            <th className="p-3.5">Latest Follow-Up</th>
                            <th className="p-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {applications.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                    No loan applications submitted yet.
                                </td>
                            </tr>
                        ) : (
                            applications.map((app) => {
                                const latestFollowUp =
                                    app.followUps && app.followUps.length > 0
                                        ? app.followUps[app.followUps.length - 1]
                                        : null;
                                return (
                                    <tr key={app._id} className="hover:bg-slate-50/70">
                                        <td className="p-3.5">
                                            <div className="text-xs font-bold text-blue-700">{app.applicationNumber}</div>
                                            <div className="font-semibold text-slate-900">{app.leadId?.name}</div>
                                            <div className="text-xs text-slate-500">{app.leadId?.phone}</div>
                                        </td>
                                        <td className="p-3.5">
                                            <div className="font-medium">{app.bankId?.name}</div>
                                            <div className="text-xs text-slate-500">{app.schemeId?.schemeName}</div>
                                        </td>
                                        <td className="p-3.5">
                                            <div className="text-xs text-slate-600">Req: {formatCurrency(app.requestedAmount)}</div>
                                            {app.sanctionedAmount > 0 && (
                                                <div className="text-xs font-bold text-emerald-700">
                                                    Sanc: {formatCurrency(app.sanctionedAmount)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3.5">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(app.stage)}`}>
                                                {app.stage}
                                            </span>
                                        </td>
                                        <td className="p-3.5 max-w-xs">
                                            {latestFollowUp ? (
                                                <div>
                                                    <div className="text-xs text-slate-700">{latestFollowUp.note}</div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {latestFollowUp.addedBy} • {formatDateTime(latestFollowUp.createdAt)}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-slate-400">-</span>
                                            )}
                                        </td>
                                        <td className="p-3.5 text-right">
                                            <button
                                                onClick={() => setFollowUpApp(app)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                                            >
                                                <FaCommentDots /> Add Follow-Up
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {followUpApp && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <form onSubmit={handleAddFollowUp} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">
                            Follow-Up: {followUpApp.applicationNumber}
                        </h3>
                        <p className="text-xs text-slate-500">
                            {followUpApp.leadId?.name} • {followUpApp.bankId?.name} ({followUpApp.stage})
                        </p>
                        {followUpApp.followUps?.length > 0 && (
                            <div className="max-h-36 overflow-y-auto space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                                {followUpApp.followUps.map((fu, idx) => (
                                    <div key={idx} className="text-xs border-b border-slate-200 last:border-0 pb-1.5">
                                        <div className="text-slate-800">{fu.note}</div>
                                        <div className="text-[10px] text-slate-400">
                                            {fu.addedBy} • {formatDateTime(fu.createdAt)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <textarea
                            required
                            rows={3}
                            value={followUpNote}
                            onChange={(e) => setFollowUpNote(e.target.value)}
                            placeholder="Log bank coordinator update or customer follow-up note..."
                            className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setFollowUpApp(null)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                            >
                                Save Note
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
