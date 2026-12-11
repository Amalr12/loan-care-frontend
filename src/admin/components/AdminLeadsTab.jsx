import { useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaUpload, FaShareAlt, FaTrash, FaDownload, FaSearch } from "react-icons/fa";
import { addLeadAPI, bulkUploadLeadsAPI, deleteLeadAPI, distributeLeadsAPI } from "../../services/allApi";
import { formatCurrency, getStatusBadgeClass } from "../../utils/formatters";

export default function AdminLeadsTab({ leads, employees, onRefresh }) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [assignmentFilter, setAssignmentFilter] = useState("All");
    const [selectedLeadIds, setSelectedLeadIds] = useState([]);
    const [targetEmployeeId, setTargetEmployeeId] = useState("");
    const [autoCap, setAutoCap] = useState("100");

    // Single lead form
    const [showAddModal, setShowAddModal] = useState(false);
    const [newLead, setNewLead] = useState({
        name: "",
        phone: "",
        email: "",
        city: "",
        loanType: "Personal Loan",
        requestedAmount: "",
        monthlyIncome: "",
        employmentType: "Salaried",
        assignedTo: ""
    });

    // Bulk upload modal
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [csvFile, setCsvFile] = useState(null);
    const [csvText, setCsvText] = useState("");
    const [uploading, setUploading] = useState(false);

    const activeStaff = employees.filter((e) => e.role === "staff" && e.status === "active");

    const filteredLeads = leads.filter((lead) => {
        if (statusFilter !== "All" && lead.status !== statusFilter) return false;
        if (assignmentFilter === "Unassigned" && lead.assignedTo) return false;
        if (assignmentFilter === "Assigned" && !lead.assignedTo) return false;
        if (search) {
            const q = search.toLowerCase();
            const match =
                lead.name?.toLowerCase().includes(q) ||
                lead.phone?.toLowerCase().includes(q) ||
                lead.city?.toLowerCase().includes(q) ||
                lead.assignedTo?.username?.toLowerCase().includes(q);
            if (!match) return false;
        }
        return true;
    });

    const toggleSelectAll = (checked) => {
        if (checked) {
            setSelectedLeadIds(filteredLeads.map((l) => l._id));
        } else {
            setSelectedLeadIds([]);
        }
    };

    const toggleSelectLead = (id) => {
        setSelectedLeadIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const handleAddLead = async (e) => {
        e.preventDefault();
        if (!newLead.name || !newLead.phone) {
            toast.warning("Name and phone are required");
            return;
        }
        const res = await addLeadAPI(newLead);
        if (res.status === 200) {
            toast.success("Lead added successfully");
            setShowAddModal(false);
            setNewLead({
                name: "",
                phone: "",
                email: "",
                city: "",
                loanType: "Personal Loan",
                requestedAmount: "",
                monthlyIncome: "",
                employmentType: "Salaried",
                assignedTo: ""
            });
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to add lead");
        }
    };

    const handleBulkUpload = async () => {
        if (!csvFile && !csvText.trim()) {
            toast.warning("Choose a CSV file or paste CSV data");
            return;
        }
        setUploading(true);
        let res;
        if (csvFile) {
            const formData = new FormData();
            formData.append("file", csvFile);
            res = await bulkUploadLeadsAPI(formData);
        } else {
            res = await bulkUploadLeadsAPI({ csvText });
        }
        setUploading(false);

        if (res.status === 200) {
            toast.success(res.data?.message || "Bulk upload complete");
            setShowBulkModal(false);
            setCsvFile(null);
            setCsvText("");
            onRefresh();
        } else {
            toast.error(res.response?.data || "Bulk upload failed");
        }
    };

    const handleManualDistribute = async () => {
        if (selectedLeadIds.length === 0 || !targetEmployeeId) {
            toast.warning("Select leads and choose an employee");
            return;
        }
        const res = await distributeLeadsAPI({
            mode: "manual",
            leadIds: selectedLeadIds,
            employeeId: targetEmployeeId
        });
        if (res.status === 200) {
            toast.success(res.data?.message || "Leads assigned");
            setSelectedLeadIds([]);
            onRefresh();
        } else {
            toast.error(res.response?.data || "Assignment failed");
        }
    };

    const handleAutoDistribute = async () => {
        const res = await distributeLeadsAPI({
            mode: "auto",
            leadIds: selectedLeadIds.length > 0 ? selectedLeadIds : undefined,
            leadsPerEmployee: Number(autoCap) || 100
        });
        if (res.status === 200) {
            toast.success(res.data?.message || "Leads auto-distributed");
            setSelectedLeadIds([]);
            onRefresh();
        } else {
            toast.warning(res.response?.data || "No unassigned leads or active staff found");
        }
    };

    const handleDeleteLead = async (id) => {
        if (!window.confirm("Delete this customer lead?")) return;
        const res = await deleteLeadAPI(id);
        if (res.status === 200) {
            toast.success("Lead deleted");
            onRefresh();
        } else {
            toast.error("Failed to delete lead");
        }
    };

    const downloadSampleCSV = () => {
        const sample = [
            "name,phone,email,city,loanType,requestedAmount,monthlyIncome,employmentType,source",
            "Karthik Menon,9876543210,karthik@example.com,Kochi,Personal Loan,500000,65000,Salaried,Website",
            "Meenakshi Iyer,9876501234,meenakshi@example.com,Chennai,Home Loan,3500000,120000,Salaried,Referral",
            "Vikas Agrawal,9822334455,vikas@example.com,Pune,Business Loan,1500000,180000,Self-Employed,Campaign"
        ].join("\n");
        const blob = new Blob([sample], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sample_leads.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-5">
            {/* Top controls */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Lead Management, Bulk Upload & Distribution</h2>
                        <p className="text-xs text-slate-500">
                            Upload daily customer leads via CSV and assign them to call centre staff (100 calls/day target).
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                        >
                            <FaPlus /> Add Lead
                        </button>
                        <button
                            onClick={() => setShowBulkModal(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                        >
                            <FaUpload /> Bulk CSV Upload
                        </button>
                    </div>
                </div>

                {/* Distribution bar */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-slate-700">
                            Selected: {selectedLeadIds.length} lead(s)
                        </span>
                        <select
                            value={targetEmployeeId}
                            onChange={(e) => setTargetEmployeeId(e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-700"
                        >
                            <option value="">-- Assign selected to Employee --</option>
                            {activeStaff.map((emp) => (
                                <option key={emp._id} value={emp._id}>
                                    {emp.username} ({emp.employeeCode || emp.email})
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={handleManualDistribute}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
                        >
                            Assign Selected
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-600 font-medium">Cap/Employee:</span>
                        <input
                            type="number"
                            value={autoCap}
                            onChange={(e) => setAutoCap(e.target.value)}
                            className="w-20 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                            min="1"
                        />
                        <button
                            onClick={handleAutoDistribute}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                            <FaShareAlt /> Auto-Distribute Unassigned
                        </button>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <FaSearch className="absolute left-3 top-3 text-slate-400 text-xs" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by customer name, phone, city, or employee..."
                            className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <select
                        value={assignmentFilter}
                        onChange={(e) => setAssignmentFilter(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="All">All Assignments</option>
                        <option value="Unassigned">Unassigned Only</option>
                        <option value="Assigned">Assigned Only</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                    >
                        <option value="All">All Statuses</option>
                        {["New", "Called", "Interested", "Not Interested", "Follow-Up", "No Answer", "Documents Pending", "Application Submitted", "Approved", "Disbursed", "Closed"].map((st) => (
                            <option key={st} value={st}>{st}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">
                                <input
                                    type="checkbox"
                                    checked={filteredLeads.length > 0 && selectedLeadIds.length === filteredLeads.length}
                                    onChange={(e) => toggleSelectAll(e.target.checked)}
                                />
                            </th>
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Loan Requirement</th>
                            <th className="p-3.5">Assigned To</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Calls / Last Remark</th>
                            <th className="p-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredLeads.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="p-8 text-center text-slate-500">
                                    No leads match the current filters.
                                </td>
                            </tr>
                        ) : (
                            filteredLeads.map((lead) => (
                                <tr key={lead._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <input
                                            type="checkbox"
                                            checked={selectedLeadIds.includes(lead._id)}
                                            onChange={() => toggleSelectLead(lead._id)}
                                        />
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{lead.name}</div>
                                        <div className="text-xs text-slate-500">{lead.phone} • {lead.city || "N/A"}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-medium text-slate-800">{lead.loanType}</div>
                                        <div className="text-xs text-slate-500">
                                            {formatCurrency(lead.requestedAmount)} • {lead.employmentType}
                                        </div>
                                    </td>
                                    <td className="p-3.5">
                                        {lead.assignedTo ? (
                                            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                                                {lead.assignedTo.username}
                                            </span>
                                        ) : (
                                            <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                                                Unassigned
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-3.5">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(lead.status)}`}>
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td className="p-3.5 max-w-[220px]">
                                        <div className="text-xs font-semibold text-slate-700">{lead.totalCalls || 0} call(s)</div>
                                        <div className="text-xs text-slate-500 truncate">{lead.lastRemark || "No calls yet"}</div>
                                    </td>
                                    <td className="p-3.5 text-right">
                                        <button
                                            onClick={() => handleDeleteLead(lead._id)}
                                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                            title="Delete Lead"
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Single Lead Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <form onSubmit={handleAddLead} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">Add Customer Lead</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                                required
                                placeholder="Customer Name *"
                                value={newLead.name}
                                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <input
                                required
                                placeholder="Phone Number *"
                                value={newLead.phone}
                                onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <input
                                placeholder="Email"
                                value={newLead.email}
                                onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <input
                                placeholder="City"
                                value={newLead.city}
                                onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <select
                                value={newLead.loanType}
                                onChange={(e) => setNewLead({ ...newLead, loanType: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            >
                                {["Personal Loan", "Home Loan", "Business Loan", "Car Loan", "Education Loan", "Gold Loan"].map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                            <input
                                type="number"
                                placeholder="Requested Amount"
                                value={newLead.requestedAmount}
                                onChange={(e) => setNewLead({ ...newLead, requestedAmount: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <input
                                type="number"
                                placeholder="Monthly Income"
                                value={newLead.monthlyIncome}
                                onChange={(e) => setNewLead({ ...newLead, monthlyIncome: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            />
                            <select
                                value={newLead.assignedTo}
                                onChange={(e) => setNewLead({ ...newLead, assignedTo: e.target.value })}
                                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                            >
                                <option value="">Leave Unassigned</option>
                                {activeStaff.map((emp) => (
                                    <option key={emp._id} value={emp._id}>{emp.username}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                            >
                                Save Lead
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Bulk Upload Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">Bulk Lead Upload (CSV)</h3>
                            <button
                                type="button"
                                onClick={downloadSampleCSV}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                            >
                                <FaDownload /> Download Sample CSV
                            </button>
                        </div>
                        <p className="text-xs text-slate-500">
                            Supported headers: <code>name, phone, email, city, loanType, requestedAmount, monthlyIncome, employmentType, source</code>
                        </p>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Upload .csv File</label>
                            <input
                                type="file"
                                accept=".csv"
                                onChange={(e) => setCsvFile(e.target.files[0] || null)}
                                className="w-full border border-slate-300 rounded-xl p-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Or Paste CSV Rows</label>
                            <textarea
                                rows={5}
                                value={csvText}
                                onChange={(e) => setCsvText(e.target.value)}
                                placeholder={"name,phone,city,loanType,requestedAmount\nAmit Rao,9811223344,Delhi,Personal Loan,400000"}
                                className="w-full border border-slate-300 rounded-xl p-3 text-xs font-mono"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowBulkModal(false)}
                                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={handleBulkUpload}
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                            >
                                {uploading ? "Uploading..." : "Upload Leads"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
