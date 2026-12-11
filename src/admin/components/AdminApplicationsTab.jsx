import { useState } from "react";
import { toast } from "react-toastify";
import { updateApplicationStageAPI } from "../../services/allApi";
import { formatCurrency, formatDate, getStatusBadgeClass } from "../../utils/formatters";

const STAGES = [
    "Document Collection",
    "Bank Submitted",
    "Under Review",
    "Credit Check",
    "Approved",
    "Disbursed",
    "Rejected",
    "Closed"
];

export default function AdminApplicationsTab({ applications, onRefresh }) {
    const [stageFilter, setStageFilter] = useState("All");
    const [editingApp, setEditingApp] = useState(null);
    const [form, setForm] = useState({
        stage: "Bank Submitted",
        sanctionedAmount: "",
        interestRate: "",
        tenureMonths: "",
        bankReferenceNo: "",
        disbursementDate: "",
        disbursementRef: "",
        closureReason: "",
        remarks: ""
    });

    const filteredApps = applications.filter((a) => (stageFilter === "All" ? true : a.stage === stageFilter));

    const openManageModal = (app) => {
        setEditingApp(app);
        setForm({
            stage: app.stage || "Bank Submitted",
            sanctionedAmount: app.sanctionedAmount || app.requestedAmount || "",
            interestRate: app.interestRate || "",
            tenureMonths: app.tenureMonths || 36,
            bankReferenceNo: app.bankReferenceNo || "",
            disbursementDate: app.disbursementDate ? app.disbursementDate.slice(0, 10) : "",
            disbursementRef: app.disbursementRef || "",
            closureReason: app.closureReason || "",
            remarks: app.remarks || ""
        });
    };

    const handleSaveStage = async (e) => {
        e.preventDefault();
        const res = await updateApplicationStageAPI(editingApp._id, form);
        if (res.status === 200) {
            toast.success("Application updated successfully");
            setEditingApp(null);
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to update application");
        }
    };

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Loan Application Tracking, Approval & Closure</h2>
                    <p className="text-xs text-slate-500">
                        Coordinate with banks from submission through sanction, disbursement, and final closure.
                    </p>
                </div>
                <select
                    value={stageFilter}
                    onChange={(e) => setStageFilter(e.target.value)}
                    className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                    <option value="All">All Pipeline Stages ({applications.length})</option>
                    {STAGES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">App # & Customer</th>
                            <th className="p-3.5">Bank & Scheme</th>
                            <th className="p-3.5">Requested / Sanctioned</th>
                            <th className="p-3.5">Staff</th>
                            <th className="p-3.5">Stage</th>
                            <th className="p-3.5">Bank Ref / Disbursement</th>
                            <th className="p-3.5 text-right">Manage</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredApps.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="p-8 text-center text-slate-500">
                                    No loan applications in this stage.
                                </td>
                            </tr>
                        ) : (
                            filteredApps.map((app) => (
                                <tr key={app._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="text-xs font-bold text-blue-700">{app.applicationNumber}</div>
                                        <div className="font-semibold text-slate-900">{app.leadId?.name}</div>
                                        <div className="text-xs text-slate-500">{app.leadId?.phone}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-medium text-slate-900">{app.bankId?.name}</div>
                                        <div className="text-xs text-slate-500">{app.schemeId?.schemeName} ({app.interestRate}%)</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="text-xs text-slate-600">Req: {formatCurrency(app.requestedAmount)}</div>
                                        <div className="font-bold text-emerald-700">
                                            Sanc: {app.sanctionedAmount ? formatCurrency(app.sanctionedAmount) : "-"}
                                        </div>
                                    </td>
                                    <td className="p-3.5 text-xs font-semibold text-slate-700">
                                        {app.employeeId?.username || "Staff"}
                                    </td>
                                    <td className="p-3.5">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(app.stage)}`}>
                                            {app.stage}
                                        </span>
                                    </td>
                                    <td className="p-3.5 text-xs text-slate-600">
                                        <div>Ref: {app.bankReferenceNo || "-"}</div>
                                        {app.disbursementDate && <div>Disb: {formatDate(app.disbursementDate)}</div>}
                                    </td>
                                    <td className="p-3.5 text-right">
                                        <button
                                            onClick={() => openManageModal(app)}
                                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                                        >
                                            Update / Approve
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {editingApp && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <form onSubmit={handleSaveStage} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">
                                Manage Application: {editingApp.applicationNumber}
                            </h3>
                            <p className="text-xs text-slate-500">
                                {editingApp.leadId?.name} • {editingApp.bankId?.name} - {editingApp.schemeId?.schemeName}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Application Stage</label>
                                <select
                                    value={form.stage}
                                    onChange={(e) => setForm({ ...form, stage: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                                >
                                    {STAGES.map((st) => (
                                        <option key={st} value={st}>{st}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Bank Reference No</label>
                                <input
                                    value={form.bankReferenceNo}
                                    onChange={(e) => setForm({ ...form, bankReferenceNo: e.target.value })}
                                    placeholder="e.g. HDFC-99210"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Sanctioned Amount</label>
                                <input
                                    type="number"
                                    value={form.sanctionedAmount}
                                    onChange={(e) => setForm({ ...form, sanctionedAmount: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Final Interest Rate (%)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={form.interestRate}
                                    onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Disbursement Date</label>
                                <input
                                    type="date"
                                    value={form.disbursementDate}
                                    onChange={(e) => setForm({ ...form, disbursementDate: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">UTR / Disbursement Ref</label>
                                <input
                                    value={form.disbursementRef}
                                    onChange={(e) => setForm({ ...form, disbursementRef: e.target.value })}
                                    placeholder="UTR / Cheque Ref"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Closure / Rejection Reason (if closing)</label>
                            <input
                                value={form.closureReason}
                                onChange={(e) => setForm({ ...form, closureReason: e.target.value })}
                                placeholder="Optional closure/rejection notes"
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Coordinator Remarks</label>
                            <textarea
                                rows={2}
                                value={form.remarks}
                                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditingApp(null)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
