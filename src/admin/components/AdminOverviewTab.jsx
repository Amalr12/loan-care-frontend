import { FaUsers, FaPhoneAlt, FaFileAlt, FaUniversity, FaCheckCircle, FaDatabase, FaShareAlt } from "react-icons/fa";
import { formatCurrency } from "../../utils/formatters";

export default function AdminOverviewTab({ analytics, onQuickTab, onSeedDemo, onAutoDistribute, seeding }) {
    const s = analytics?.summary || {};
    const last7Days = analytics?.last7Days || [];
    const maxCalls = Math.max(10, ...last7Days.map((d) => d.calls));

    const cards = [
        {
            label: "Total Leads",
            value: s.totalLeads || 0,
            sub: `${s.unassignedLeads || 0} unassigned`,
            color: "bg-blue-50 text-blue-700 border-blue-200",
            icon: <FaUsers />
        },
        {
            label: "Today's Team Calls",
            value: `${s.callsToday || 0} / ${s.totalDailyTarget || 0}`,
            sub: `${s.activeEmployees || 0} active staff (100/day)`,
            color: "bg-indigo-50 text-indigo-700 border-indigo-200",
            icon: <FaPhoneAlt />
        },
        {
            label: "Interested Leads",
            value: s.interestedLeads || 0,
            sub: `${s.pendingFollowUps || 0} follow-ups due`,
            color: "bg-emerald-50 text-emerald-700 border-emerald-200",
            icon: <FaCheckCircle />
        },
        {
            label: "Docs Pending Review",
            value: s.pendingDocs || 0,
            sub: `${s.verifiedDocs || 0} verified • ${s.rejectedDocs || 0} rejected`,
            color: "bg-amber-50 text-amber-700 border-amber-200",
            icon: <FaFileAlt />
        },
        {
            label: "Loan Applications",
            value: s.totalApplications || 0,
            sub: `${s.approvedApps || 0} approved • ${s.disbursedCount || 0} disbursed`,
            color: "bg-purple-50 text-purple-700 border-purple-200",
            icon: <FaUniversity />
        },
        {
            label: "Total Disbursed",
            value: formatCurrency(s.disbursedAmount || 0),
            sub: `${s.totalBanks || 0} banks • ${s.totalSchemes || 0} schemes`,
            color: "bg-teal-50 text-teal-700 border-teal-200",
            icon: <FaUniversity />
        }
    ];

    const teamTargetPct = s.totalDailyTarget
        ? Math.min(100, Math.round(((s.callsToday || 0) / s.totalDailyTarget) * 100))
        : 0;

    return (
        <div className="space-y-6">
            {/* Action Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Morning Operations & Overall Performance</h2>
                    <p className="text-sm text-slate-500">
                        Assign daily customer leads, monitor 100-call daily targets, verify KYC documents, and track bank disbursements.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={onAutoDistribute}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                    >
                        <FaShareAlt />
                        Morning Auto-Distribute
                    </button>
                    <button
                        onClick={() => onQuickTab("leads")}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold cursor-pointer transition-colors"
                    >
                        Bulk Upload Leads
                    </button>
                    <button
                        onClick={onSeedDemo}
                        disabled={seeding}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
                    >
                        <FaDatabase />
                        {seeding ? "Loading Demo..." : "Seed 20 Staff & Demo Data"}
                    </button>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cards.map((card) => (
                    <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
                            <p className="text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
                            <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg ${card.color}`}>
                            {card.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Daily Call Target Progress + 7-Day Trend */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-slate-900">Team Daily Call Target Achievement</h3>
                        <span className="text-sm font-bold text-blue-600">{teamTargetPct}%</span>
                    </div>
                    <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all"
                            style={{ width: `${teamTargetPct}%` }}
                        />
                    </div>
                    <p className="text-sm text-slate-600">
                        Completed <span className="font-bold text-slate-900">{s.callsToday || 0}</span> calls out of{" "}
                        <span className="font-bold text-slate-900">{s.totalDailyTarget || 0}</span> daily target across{" "}
                        {s.activeEmployees || 0} active employees.
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
                        <div className="bg-slate-50 rounded-xl p-3">
                            <p className="text-xs text-slate-500">All-Time Calls</p>
                            <p className="text-lg font-bold text-slate-900">{s.allTimeCalls || 0}</p>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3">
                            <p className="text-xs text-slate-500">Not Interested</p>
                            <p className="text-lg font-bold text-rose-600">{s.notInterestedLeads || 0}</p>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3">
                            <p className="text-xs text-slate-500">Disbursed Loans</p>
                            <p className="text-lg font-bold text-emerald-600">{s.disbursedCount || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h3 className="font-bold text-slate-900 mb-4">7-Day Call Activity Trend</h3>
                    <div className="flex items-end justify-between gap-2 h-40 pt-4">
                        {last7Days.map((day) => {
                            const heightPct = Math.max(8, Math.round((day.calls / maxCalls) * 100));
                            return (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                                    <span className="text-xs font-bold text-slate-700">{day.calls}</span>
                                    <div
                                        className="w-full max-w-[40px] rounded-t-lg bg-blue-600/90 hover:bg-blue-700 transition-all"
                                        style={{ height: `${heightPct}%` }}
                                        title={`${day.date}: ${day.calls} calls`}
                                    />
                                    <span className="text-[11px] text-slate-500">{day.date.slice(5)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
