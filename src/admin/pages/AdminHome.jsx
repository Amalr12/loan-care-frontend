import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaTachometerAlt,
    FaUsers,
    FaUserTie,
    FaBullseye,
    FaCalendarCheck,
    FaFileAlt,
    FaUniversity,
    FaClipboardCheck,
    FaChartPie
} from "react-icons/fa";
import Navbar from "../../components/navbar";
import {
    distributeLeadsAPI,
    getAdminAnalyticsAPI,
    getApplicationsAPI,
    getBanksAPI,
    getCallLogsAPI,
    getDocumentsAPI,
    getEmployeesAPI,
    getFollowUpsAPI,
    getLeadsAPI,
    getSchemesAPI,
    seedDemoDataAPI
} from "../../services/allApi";
import AdminOverviewTab from "../components/AdminOverviewTab";
import AdminLeadsTab from "../components/AdminLeadsTab";
import AdminEmployeesTab from "../components/AdminEmployeesTab";
import AdminTargetsTab from "../components/AdminTargetsTab";
import AdminCustomersFollowUpsTab from "../components/AdminCustomersFollowUpsTab";
import AdminDocumentsTab from "../components/AdminDocumentsTab";
import AdminBanksSchemesTab from "../components/AdminBanksSchemesTab";
import AdminApplicationsTab from "../components/AdminApplicationsTab";
import AdminReportsTab from "../components/AdminReportsTab";

const TABS = [
    { id: "overview", label: "Dashboard", icon: <FaTachometerAlt /> },
    { id: "leads", label: "Leads & Distribution", icon: <FaUsers /> },
    { id: "employees", label: "Employees & Access", icon: <FaUserTie /> },
    { id: "targets", label: "Daily Call Targets", icon: <FaBullseye /> },
    { id: "followups", label: "Customers & Follow-Ups", icon: <FaCalendarCheck /> },
    { id: "documents", label: "Docs Verification", icon: <FaFileAlt /> },
    { id: "banks", label: "Banks & Schemes", icon: <FaUniversity /> },
    { id: "applications", label: "Loan Applications", icon: <FaClipboardCheck /> },
    { id: "reports", label: "Reports & Analytics", icon: <FaChartPie /> }
];

export default function AdminHome() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);

    const [analytics, setAnalytics] = useState(null);
    const [leads, setLeads] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [callLogs, setCallLogs] = useState([]);
    const [followUps, setFollowUps] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [banks, setBanks] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [applications, setApplications] = useState([]);

    const loadAllAdminData = useCallback(async (dateVal) => {
        const [
            analyticsRes,
            leadsRes,
            empRes,
            callsRes,
            followRes,
            docsRes,
            banksRes,
            schemesRes,
            appsRes
        ] = await Promise.all([
            getAdminAnalyticsAPI(dateVal),
            getLeadsAPI(),
            getEmployeesAPI(),
            getCallLogsAPI(),
            getFollowUpsAPI(),
            getDocumentsAPI(),
            getBanksAPI(),
            getSchemesAPI(),
            getApplicationsAPI()
        ]);

        if (analyticsRes.status === 200) setAnalytics(analyticsRes.data);
        if (leadsRes.status === 200) setLeads(leadsRes.data);
        if (empRes.status === 200) setEmployees(empRes.data);
        if (callsRes.status === 200) setCallLogs(callsRes.data);
        if (followRes.status === 200) setFollowUps(followRes.data);
        if (docsRes.status === 200) setDocuments(docsRes.data);
        if (banksRes.status === 200) setBanks(banksRes.data);
        if (schemesRes.status === 200) setSchemes(schemesRes.data);
        if (appsRes.status === 200) setApplications(appsRes.data);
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
            if (!isAdmin) {
                navigate("/dashboard");
                return;
            }
        } catch {
            navigate("/login");
            return;
        }
        const loadTimer = window.setTimeout(() => {
            void loadAllAdminData(selectedDate);
        }, 0);

        return () => window.clearTimeout(loadTimer);
    }, [loadAllAdminData, navigate, selectedDate]);

    const handleDateChange = (newDate) => {
        setSelectedDate(newDate);
    };

    const handleSeedDemo = async () => {
        setSeeding(true);
        const res = await seedDemoDataAPI();
        setSeeding(false);
        if (res.status === 200) {
            toast.success(res.data?.message || "Demo data seeded");
            void loadAllAdminData(selectedDate);
        } else {
            toast.error("Failed to seed demo data");
        }
    };

    const handleMorningAutoDistribute = async () => {
        const res = await distributeLeadsAPI({ mode: "auto", leadsPerEmployee: 100 });
        if (res.status === 200) {
            toast.success(res.data?.message || "Leads distributed");
            void loadAllAdminData(selectedDate);
        } else {
            toast.warning(res.response?.data || "No unassigned leads or active staff found");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Navbar />
            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">Admin Portal</h1>
                        <p className="text-sm text-slate-500">
                            Loan Sales & Call Centre Management • 100 Calls/Day Target Tracking
                        </p>
                    </div>
                    {loading && (
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 w-fit">
                            Refreshing data...
                        </span>
                    )}
                </div>

                {/* Tab Navigation */}
                <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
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

                {/* Active Tab Content */}
                {activeTab === "overview" && (
                    <AdminOverviewTab
                        analytics={analytics}
                        onQuickTab={setActiveTab}
                        onSeedDemo={handleSeedDemo}
                        onAutoDistribute={handleMorningAutoDistribute}
                        seeding={seeding}
                    />
                )}
                {activeTab === "leads" && (
                    <AdminLeadsTab
                        leads={leads}
                        employees={employees}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "employees" && (
                    <AdminEmployeesTab
                        employees={employees}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "targets" && (
                    <AdminTargetsTab
                        analytics={analytics}
                        selectedDate={selectedDate}
                        onDateChange={handleDateChange}
                    />
                )}
                {activeTab === "followups" && (
                    <AdminCustomersFollowUpsTab
                        leads={leads}
                        callLogs={callLogs}
                        followUps={followUps}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "documents" && (
                    <AdminDocumentsTab
                        documents={documents}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "banks" && (
                    <AdminBanksSchemesTab
                        banks={banks}
                        schemes={schemes}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "applications" && (
                    <AdminApplicationsTab
                        applications={applications}
                        onRefresh={() => loadAllAdminData(selectedDate)}
                    />
                )}
                {activeTab === "reports" && <AdminReportsTab analytics={analytics} />}
            </div>
        </div>
    );
}
