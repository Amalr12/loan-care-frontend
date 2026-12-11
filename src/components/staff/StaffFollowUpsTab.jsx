import { toast } from "react-toastify";
import { FaCheckCircle } from "react-icons/fa";
import { completeFollowUpAPI } from "../../services/allApi";
import { formatCurrency, formatDateTime } from "../../utils/formatters";

export default function StaffFollowUpsTab({ followUps, onRefresh }) {
    const handleComplete = async (leadId) => {
        const res = await completeFollowUpAPI(leadId);
        if (res.status === 200) {
            toast.success("Follow-up marked completed");
            onRefresh();
        }
    };

    const pending = followUps.filter((f) => !f.followUpCompleted);
    const completed = followUps.filter((f) => f.followUpCompleted);

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">Scheduled Follow-Up Calls</h2>
                <p className="text-xs text-slate-500">
                    Pending follow-ups ({pending.length}) • Completed ({completed.length})
                </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Loan Requirement</th>
                            <th className="p-3.5">Scheduled For</th>
                            <th className="p-3.5">Follow-Up Note</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {followUps.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                    No follow-up calls scheduled yet. Schedule one when logging a call.
                                </td>
                            </tr>
                        ) : (
                            followUps.map((f) => (
                                <tr key={f._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{f.name}</div>
                                        <div className="text-xs text-slate-500">{f.phone} • {f.city || "N/A"}</div>
                                    </td>
                                    <td className="p-3.5 text-xs">
                                        <div className="font-medium text-slate-800">{f.loanType}</div>
                                        <div className="text-slate-500">{formatCurrency(f.requestedAmount)}</div>
                                    </td>
                                    <td className="p-3.5 text-xs font-semibold text-slate-800">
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
                                            {f.followUpCompleted ? "Completed" : "Due / Scheduled"}
                                        </span>
                                    </td>
                                    <td className="p-3.5 text-right">
                                        {!f.followUpCompleted && (
                                            <button
                                                onClick={() => handleComplete(f._id)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                                            >
                                                <FaCheckCircle /> Mark Done
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
