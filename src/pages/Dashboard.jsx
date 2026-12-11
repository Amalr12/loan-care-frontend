import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaPhoneAlt,
    FaCalendarCheck,
    FaFileUpload,
    FaUniversity,
    FaChartLine,
    FaBullseye
} from "react-icons/fa";
import Navbar from "../components/navbar";
import {
    getApplicationsAPI,
    getBanksAPI,
    getCallLogsAPI,
    getDocumentsAPI,
    getFollowUpsAPI,
    getLeadsAPI,
    getSchemesAPI,
    getStaffPerformanceAPI
} from "../services/allApi";
import StaffLeadsTab from "../components/staff/StaffLeadsTab";
import StaffFollowUpsTab from "../components/staff/StaffFollowUpsTab";
import StaffDocumentsTab from "../components/staff/StaffDocumentsTab";
import StaffApplicationsTab from "../components/staff/StaffApplicationsTab";
import StaffPerformanceTab from "../components/staff/StaffPerformanceTab";

const TABS = [
    { id: "leads", label: "Assigned Leads", icon: <FaPhoneAlt /> },
    { id: "followups", label: "Follow-Up Calls", icon: <FaCalendarCheck /> },
    { id: "documents", label: "Documents & Verification", icon: <FaFileUpload /> },
    { id: "applications", label: "Loan Applications", icon: <FaUniversity /> },
    { id: "performance", label: "My Performance", icon: <FaChartLine /> }
];

export default function Dashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("leads");
    const [preselectedLeadId, setPreselectedLeadId] = useState("");
    const [loading, setLoading] = useState(true);

    const [leads, setLeads] = useState([]);
    const [followUps, setFollowUps] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [banks, setBanks] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [applications, setApplications] = useState([]);
    const [callLogs, setCallLogs] = useState([]);
    const [performance, setPerformance] = useState(null);

    const loadStaffData = useCallback(async () => {
        const [
            leadsRes,
            followRes,
            docsRes,
            banksRes,
            schemesRes,
            appsRes,
            callsRes,
            perfRes
        ] = await Promise.all([
            getLeadsAPI(),
            getFollowUpsAPI(),
            getDocumentsAPI(),
            getBanksAPI(),
            getSchemesAPI("activeOnly=true"),
            getApplicationsAPI(),
            getCallLogsAPI(),
            getStaffPerformanceAPI()
        ]);

        if (leadsRes.status === 200) setLeads(leadsRes.data);
        if (followRes.status === 200) setFollowUps(followRes.data);
        if (docsRes.status === 200) setDocuments(docsRes.data);
        if (banksRes.status === 200) setBanks(banksRes.data);
        if (schemesRes.status === 200) setSchemes(schemesRes.data);
        if (appsRes.status === 200) setApplications(appsRes.data);
        if (callsRes.status === 200) setCallLogs(callsRes.data);
        if (perfRes.status === 200) setPerformance(perfRes.data);
        setLoading(false);
    }, []);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        const storedUser = sessionStorage.getItem("exitstingUser") || sessionStorage.getItem("existingUser");
        if (!token || !storedUser) {
            navigate("/login");
            return;
        }
        try {
            const parsed = JSON.parse(storedUser);
            const isAdmin = parsed.role === "admin" || parsed.email?.toLowerCase() === "admin@gmail.com";
            if (isAdmin) {
                navigate("/admin-home");
                return;
            }
        } catch {
            navigate("/login");
            return;
        }
        const loadTimer = window.setTimeout(() => {
            void loadStaffData();
        }, 0);

        return () => window.clearTimeout(loadTimer);
    }, [loadStaffData, navigate]);

    const p = performance || {};
    const callsDone = p.callsCompletedToday || 0;
    const dailyTarget = p.dailyTarget || 100;
    const targetPct = p.targetPercent || 0;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Navbar />
            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Daily Target Banner */}
                <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-200 mb-1">
                                <FaBullseye /> Staff Call Centre Portal
                            </div>
                            <h1 className="text-2xl font-extrabold">
                                Daily Call Target: {callsDone} / {dailyTarget} Calls
                            </h1>
                            <p className="text-sm text-blue-100 mt-1">
                                {p.remainingCalls ?? dailyTarget} calls remaining today • {p.followUpsPending || 0} follow-ups pending • {p.interestedLeads || 0} interested leads
                            </p>
                        </div>
                        <div className="w-full lg:w-80 bg-white/15 rounded-xl p-3.5 backdrop-blur-xs">
                            <div className="flex justify-between text-xs font-bold mb-1.5">
                                <span>Today's Progress</span>
                                <span>{targetPct}%</span>
                            </div>
                            <div className="w-full h-3 bg-white/25 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-400 rounded-full transition-all"
                                    style={{ width: `${targetPct}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex flex-wrap gap-2">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                    activeTab === tab.id
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    {loading && (
                        <span className="text-xs font-semibold text-blue-600 px-3">Updating...</span>
                    )}
                </div>

                {/* Active Tab Content */}
                {activeTab === "leads" && (
                    <StaffLeadsTab
                        leads={leads}
                        schemes={schemes}
                        onRefresh={loadStaffData}
                        onGoToDocs={(leadId) => {
                            setPreselectedLeadId(leadId);
                            setActiveTab("documents");
                        }}
                        onGoToApply={(leadId) => {
                            setPreselectedLeadId(leadId);
                            setActiveTab("applications");
                        }}
                    />
                )}
                {activeTab === "followups" && (
                    <StaffFollowUpsTab followUps={followUps} onRefresh={loadStaffData} />
                )}
                {activeTab === "documents" && (
                    <StaffDocumentsTab
                        leads={leads}
                        documents={documents}
                        preselectedLeadId={preselectedLeadId}
                        onRefresh={loadStaffData}
                    />
                )}
                {activeTab === "applications" && (
                    <StaffApplicationsTab
                        leads={leads}
                        banks={banks}
                        schemes={schemes}
                        applications={applications}
                        preselectedLeadId={preselectedLeadId}
                        onRefresh={loadStaffData}
                    />
                )}
                {activeTab === "performance" && (
                    <StaffPerformanceTab performance={performance} callLogs={callLogs} />
                )}
            </div>
        </div>
    );
}
