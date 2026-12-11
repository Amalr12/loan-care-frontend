import { formatCurrency, formatDateTime } from "../../utils/formatters";

export default function StaffPerformanceTab({ performance, callLogs }) {
    const p = performance || {};
    const last7Days = p.last7Days || [];
    const maxCalls = Math.max(10, ...last7Days.map((d) => d.calls));

    const stats = [
        { label: "Today's Calls", value: `${p.callsCompletedToday || 0} / ${p.dailyTarget || 100}`, sub: `${p.targetPercent || 0}% of daily target` },
        { label: "Assigned Leads", value: p.totalLeadsAssigned || 0, sub: `${p.newLeads || 0} uncalled` },
        { label: "Interested Leads", value: p.interestedLeads || 0, sub: `${p.notInterestedLeads || 0} not interested` },
        { label: "Documents Status", value: `${p.docsVerified || 0} Verified`, sub: `${p.docsPending || 0} pending • ${p.docsRejected || 0} rejected` },
        { label: "Loan Applications", value: p.applicationsCount || 0, sub: `${p.approvedCount || 0} approved • ${p.disbursedCount || 0} disbursed` },
        { label: "Total Disbursed", value: formatCurrency(p.disbursedAmount || 0), sub: `${p.totalCallsAllTime || 0} all-time calls` }
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.map((st) => (
                    <div key={st.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{st.label}</p>
                        <p className="text-2xl font-extrabold text-slate-900 mt-1">{st.value}</p>
                        <p className="text-xs text-slate-500 mt-1">{st.sub}</p>
                    </div>
                ))}
            </div>

            {/* 7-day Personal Call Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="font-bold text-slate-900 mb-4">My 7-Day Call Activity</h3>
                <div className="flex items-end justify-between gap-2 h-40 pt-4">
                    {last7Days.map((day) => {
                        const heightPct = Math.max(8, Math.round((day.calls / maxCalls) * 100));
                        return (
                            <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                                <span className="text-xs font-bold text-slate-700">{day.calls}</span>
                                <div
                                    className="w-full max-w-[40px] rounded-t-lg bg-indigo-600 hover:bg-indigo-700 transition-all"
                                    style={{ height: `${heightPct}%` }}
                                    title={`${day.date}: ${day.calls} calls (${day.interested} interested)`}
                                />
                                <span className="text-[11px] text-slate-500">{day.date.slice(5)}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Recent Personal Call Logs */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <div className="p-4 border-b border-slate-200 font-bold text-slate-900">
                    My Recent Call History ({callLogs.length})
                </div>
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Date & Time</th>
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Outcome</th>
                            <th className="p-3.5">Scheme</th>
                            <th className="p-3.5">Remarks</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {callLogs.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-slate-500">
                                    No calls logged yet today.
                                </td>
                            </tr>
                        ) : (
                            callLogs.slice(0, 25).map((log) => (
                                <tr key={log._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5 text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{log.leadName}</div>
                                        <div className="text-xs text-slate-500">{log.leadPhone}</div>
                                    </td>
                                    <td className="p-3.5 text-xs font-semibold">{log.callStatus}</td>
                                    <td className="p-3.5 text-xs text-slate-600">{log.schemeName || "-"}</td>
                                    <td className="p-3.5 text-xs text-slate-600">{log.remarks || "-"}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
