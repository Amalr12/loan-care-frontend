import { FaDownload } from "react-icons/fa";
import { exportToCSV, formatCurrency } from "../../utils/formatters";

export default function AdminReportsTab({ analytics }) {
    const s = analytics?.summary || {};
    const empPerf = analytics?.employeePerformance || [];
    const bankPerf = analytics?.bankPerformance || [];

    const funnel = [
        { label: "Total Leads", value: s.totalLeads || 0, color: "bg-slate-700" },
        { label: "Assigned Leads", value: s.assignedLeads || 0, color: "bg-blue-600" },
        { label: "Interested Customers", value: s.interestedLeads || 0, color: "bg-emerald-600" },
        { label: "Docs Verified", value: s.verifiedDocs || 0, color: "bg-indigo-600" },
        { label: "Loan Applications", value: s.totalApplications || 0, color: "bg-purple-600" },
        { label: "Disbursed Loans", value: s.disbursedCount || 0, color: "bg-green-600" }
    ];

    const maxFunnel = Math.max(1, s.totalLeads || 1);

    const exportEmployeeReport = () => {
        exportToCSV(
            "employee_performance_report.csv",
            ["Employee", "Email", "Assigned Leads", "Calls Today", "Daily Target", "Target %", "Interested Today", "Applications", "Disbursed Count", "Disbursed Volume"],
            empPerf.map((e) => [
                e.username,
                e.email,
                e.assignedLeadsCount,
                e.callsToday,
                e.dailyCallTarget,
                `${e.targetPercent}%`,
                e.interestedToday,
                e.applicationsCount,
                e.disbursedCount,
                e.disbursedVolume
            ])
        );
    };

    const exportBankReport = () => {
        exportToCSV(
            "bank_disbursement_report.csv",
            ["Bank", "Code", "Schemes", "Applications", "Approved/Disbursed", "Disbursed Count", "Disbursed Amount"],
            bankPerf.map((b) => [
                b.name,
                b.code,
                b.schemesCount,
                b.applicationsCount,
                b.approvedCount,
                b.disbursedCount,
                b.disbursedAmount
            ])
        );
    };

    return (
        <div className="space-y-6">
            {/* Conversion Funnel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Sales & Loan Conversion Funnel</h2>
                <div className="space-y-3">
                    {funnel.map((step) => {
                        const pct = Math.max(4, Math.round((step.value / maxFunnel) * 100));
                        return (
                            <div key={step.label} className="flex items-center gap-4">
                                <div className="w-44 text-xs font-semibold text-slate-700">{step.label}</div>
                                <div className="flex-1 h-6 bg-slate-100 rounded-lg overflow-hidden">
                                    <div
                                        className={`h-full ${step.color} flex items-center px-2.5 text-white text-xs font-bold`}
                                        style={{ width: `${pct}%` }}
                                    >
                                        {step.value}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Bank Performance Report */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-slate-900">Bank & Loan Disbursement Analytics</h3>
                        <p className="text-xs text-slate-500">Applications and disbursed volume across partner banks.</p>
                    </div>
                    <button
                        onClick={exportBankReport}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                        <FaDownload /> Export Bank CSV
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <th className="p-3.5">Bank</th>
                                <th className="p-3.5">Schemes</th>
                                <th className="p-3.5">Total Applications</th>
                                <th className="p-3.5">Approved + Disbursed</th>
                                <th className="p-3.5">Disbursed Volume</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {bankPerf.map((b) => (
                                <tr key={b._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5 font-semibold text-slate-900">{b.name}</td>
                                    <td className="p-3.5">{b.schemesCount}</td>
                                    <td className="p-3.5">{b.applicationsCount}</td>
                                    <td className="p-3.5 font-semibold text-emerald-700">{b.approvedCount}</td>
                                    <td className="p-3.5 font-bold text-slate-900">{formatCurrency(b.disbursedAmount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Employee Report Export */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-xs">
                <div>
                    <h3 className="font-bold text-slate-900">Employee Performance & Daily Target Report</h3>
                    <p className="text-xs text-slate-500">Download full daily call target and loan conversion metrics as CSV.</p>
                </div>
                <button
                    onClick={exportEmployeeReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                    <FaDownload /> Export Employee CSV
                </button>
            </div>
        </div>
    );
}
