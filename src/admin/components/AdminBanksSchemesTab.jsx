import { useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaTrash, FaUniversity } from "react-icons/fa";
import { addBankAPI, deleteBankAPI, addSchemeAPI, deleteSchemeAPI, updateSchemeAPI } from "../../services/allApi";
import { formatCurrency } from "../../utils/formatters";

export default function AdminBanksSchemesTab({ banks, schemes, onRefresh }) {
    const [bankForm, setBankForm] = useState({
        name: "",
        code: "",
        contactPerson: "",
        contactPhone: "",
        branch: ""
    });

    const [schemeForm, setSchemeForm] = useState({
        bankId: "",
        schemeName: "",
        loanType: "Personal Loan",
        interestRate: "",
        processingFee: "1%",
        minAmount: 50000,
        maxAmount: 5000000,
        maxTenureMonths: 60,
        requiredDocs: "PAN Card, Aadhaar Card, Bank Statement, Salary Slip",
        description: ""
    });

    const handleAddBank = async (e) => {
        e.preventDefault();
        const res = await addBankAPI(bankForm);
        if (res.status === 200) {
            toast.success("Partner bank added");
            setBankForm({ name: "", code: "", contactPerson: "", contactPhone: "", branch: "" });
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to add bank");
        }
    };

    const handleDeleteBank = async (id) => {
        if (!window.confirm("Delete this bank and all its loan schemes?")) return;
        const res = await deleteBankAPI(id);
        if (res.status === 200) {
            toast.success("Bank removed");
            onRefresh();
        }
    };

    const handleAddScheme = async (e) => {
        e.preventDefault();
        const res = await addSchemeAPI(schemeForm);
        if (res.status === 200) {
            toast.success("Loan scheme added");
            setSchemeForm({
                bankId: "",
                schemeName: "",
                loanType: "Personal Loan",
                interestRate: "",
                processingFee: "1%",
                minAmount: 50000,
                maxAmount: 5000000,
                maxTenureMonths: 60,
                requiredDocs: "PAN Card, Aadhaar Card, Bank Statement, Salary Slip",
                description: ""
            });
            onRefresh();
        } else {
            toast.error(res.response?.data || "Failed to add scheme");
        }
    };

    const handleToggleScheme = async (scheme) => {
        const nextStatus = scheme.status === "active" ? "inactive" : "active";
        const res = await updateSchemeAPI(scheme._id, { status: nextStatus });
        if (res.status === 200) {
            toast.success(`Scheme marked ${nextStatus}`);
            onRefresh();
        }
    };

    const handleDeleteScheme = async (id) => {
        if (!window.confirm("Delete this loan scheme?")) return;
        const res = await deleteSchemeAPI(id);
        if (res.status === 200) {
            toast.success("Loan scheme deleted");
            onRefresh();
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Add Partner Bank */}
                <form onSubmit={handleAddBank} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <FaUniversity className="text-blue-600" /> Add Partner Bank
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            required
                            placeholder="Bank Name *"
                            value={bankForm.name}
                            onChange={(e) => setBankForm({ ...bankForm, name: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Bank Code (e.g. HDFC)"
                            value={bankForm.code}
                            onChange={(e) => setBankForm({ ...bankForm, code: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Coordinator Name"
                            value={bankForm.contactPerson}
                            onChange={(e) => setBankForm({ ...bankForm, contactPerson: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Coordinator Phone"
                            value={bankForm.contactPhone}
                            onChange={(e) => setBankForm({ ...bankForm, contactPhone: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                    </div>
                    <input
                        placeholder="Branch / Location"
                        value={bankForm.branch}
                        onChange={(e) => setBankForm({ ...bankForm, branch: e.target.value })}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                    >
                        <FaPlus /> Save Bank
                    </button>
                </form>

                {/* Add Loan Scheme */}
                <form onSubmit={handleAddScheme} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                    <h3 className="font-bold text-slate-900">Add Loan Scheme</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            required
                            value={schemeForm.bankId}
                            onChange={(e) => setSchemeForm({ ...schemeForm, bankId: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                            <option value="">Select Partner Bank *</option>
                            {banks.map((b) => (
                                <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                        </select>
                        <input
                            required
                            placeholder="Scheme Name *"
                            value={schemeForm.schemeName}
                            onChange={(e) => setSchemeForm({ ...schemeForm, schemeName: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <select
                            value={schemeForm.loanType}
                            onChange={(e) => setSchemeForm({ ...schemeForm, loanType: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                            {["Personal Loan", "Home Loan", "Business Loan", "Car Loan", "Education Loan", "Gold Loan", "Loan Against Property"].map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                        <input
                            required
                            type="number"
                            step="0.01"
                            placeholder="Interest Rate (% p.a.) *"
                            value={schemeForm.interestRate}
                            onChange={(e) => setSchemeForm({ ...schemeForm, interestRate: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Processing Fee (e.g. 1%)"
                            value={schemeForm.processingFee}
                            onChange={(e) => setSchemeForm({ ...schemeForm, processingFee: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                            type="number"
                            placeholder="Max Tenure (Months)"
                            value={schemeForm.maxTenureMonths}
                            onChange={(e) => setSchemeForm({ ...schemeForm, maxTenureMonths: e.target.value })}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                    </div>
                    <input
                        placeholder="Required Docs (comma separated)"
                        value={schemeForm.requiredDocs}
                        onChange={(e) => setSchemeForm({ ...schemeForm, requiredDocs: e.target.value })}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                    >
                        <FaPlus /> Save Loan Scheme
                    </button>
                </form>
            </div>

            {/* Banks List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="font-bold text-slate-900 mb-3">Partner Banks ({banks.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {banks.map((b) => (
                        <div key={b._id} className="border border-slate-200 rounded-xl p-3.5 flex items-start justify-between">
                            <div>
                                <div className="font-bold text-slate-900">{b.name} {b.code ? `(${b.code})` : ""}</div>
                                <div className="text-xs text-slate-500">{b.branch || "Main Branch"}</div>
                                <div className="text-xs text-slate-600 mt-1">
                                    Coordinator: {b.contactPerson || "N/A"} • {b.contactPhone || ""}
                                </div>
                            </div>
                            <button
                                onClick={() => handleDeleteBank(b._id)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                                <FaTrash />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Loan Schemes Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <div className="p-4 border-b border-slate-200 font-bold text-slate-900">
                    Active & Inactive Loan Schemes ({schemes.length})
                </div>
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Scheme</th>
                            <th className="p-3.5">Bank</th>
                            <th className="p-3.5">Loan Type</th>
                            <th className="p-3.5">Interest / Fee</th>
                            <th className="p-3.5">Limits & Tenure</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {schemes.map((sc) => (
                            <tr key={sc._id} className="hover:bg-slate-50/70">
                                <td className="p-3.5 font-semibold text-slate-900">{sc.schemeName}</td>
                                <td className="p-3.5 text-xs font-medium text-blue-700">{sc.bankId?.name || sc.bankName}</td>
                                <td className="p-3.5 text-xs">{sc.loanType}</td>
                                <td className="p-3.5 text-xs font-semibold">
                                    {sc.interestRate}% p.a. • Fee: {sc.processingFee}
                                </td>
                                <td className="p-3.5 text-xs text-slate-600">
                                    {formatCurrency(sc.minAmount)} - {formatCurrency(sc.maxAmount)} ({sc.maxTenureMonths}m)
                                </td>
                                <td className="p-3.5">
                                    <button
                                        onClick={() => handleToggleScheme(sc)}
                                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer ${
                                            sc.status === "active"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-slate-100 text-slate-600 border-slate-300"
                                        }`}
                                    >
                                        {sc.status}
                                    </button>
                                </td>
                                <td className="p-3.5 text-right">
                                    <button
                                        onClick={() => handleDeleteScheme(sc._id)}
                                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                    >
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
