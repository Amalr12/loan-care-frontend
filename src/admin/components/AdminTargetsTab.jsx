import { formatCurrency } from "../../utils/formatters";

export default function AdminTargetsTab({ analytics, selectedDate, onDateChange }) {
    const perf = analytics?.employeePerformance || [];
    const summary = analytics?.summary || {};

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Daily Call Targets & Employee Performance</h2>
                    <p className="text-xs text-slate-500">
                        Default target is 100 calls/day per employee. Track real-time daily calls, interested conversions, and disbursed volume.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-600">Date:</label>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    />
                </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Calls on {selectedDate}</p>
                    <p className="text-xl font-extrabold text-slate-900">{summary.callsToday || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Team Daily Target</p>
                    <p className="text-xl font-extrabold text-blue-600">{summary.totalDailyTarget || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Active Agents</p>
                    <p className="text-xl font-extrabold text-emerald-600">{summary.activeEmployees || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Targets Met (100%)</p>
                    <p className="text-xl font-extrabold text-indigo-600">
                        {perf.filter((p) => p.callsToday >= p.dailyCallTarget).length}
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Employee</th>
                            <th className="p-3.5">Assigned Leads</th>
                            <th className="p-3.5">Calls / Daily Target</th>
                            <th className="p-3.5 w-48">Progress</th>
                            <th className="p-3.5">Interested Today</th>
                            <th className="p-3.5">Applications</th>
                            <th className="p-3.5">Disbursed Volume</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {perf.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="p-8 text-center text-slate-500">
                                    No staff employees found.
                                </td>
                            </tr>
                        ) : (
                            perf.map((emp) => (
                                <tr key={emp._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{emp.username}</div>
                                        <div className="text-xs text-slate-500">{emp.employeeCode || emp.email}</div>
                                    </td>
                                    <td className="p-3.5 font-medium">{emp.assignedLeadsCount}</td>
                                    <td className="p-3.5 font-bold text-slate-900">
                                        {emp.callsToday} / {emp.dailyCallTarget}
                                    </td>
                                    <td className="p-3.5">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${
                                                        emp.targetPercent >= 100
                                                            ? "bg-emerald-500"
                                                            : emp.targetPercent >= 50
                                                            ? "bg-blue-600"
                                                            : "bg-amber-500"
                                                    }`}
                                                    style={{ width: `${emp.targetPercent}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 w-9">{emp.targetPercent}%</span>
                                        </div>
                                    </td>
                                    <td className="p-3.5 font-semibold text-emerald-600">{emp.interestedToday}</td>
                                    <td className="p-3.5">
                                        {emp.applicationsCount} ({emp.disbursedCount} disbursed)
                                    </td>
                                    <td className="p-3.5 font-bold text-slate-900">{formatCurrency(emp.disbursedVolume)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
