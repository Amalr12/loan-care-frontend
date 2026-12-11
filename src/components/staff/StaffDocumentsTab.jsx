import { useState } from "react";
import { toast } from "react-toastify";
import { FaCloudUploadAlt, FaExternalLinkAlt, FaTrash } from "react-icons/fa";
import { deleteDocumentAPI, uploadDocumentAPI } from "../../services/allApi";
import { serverURL } from "../../services/serverURL";
import { formatDateTime, getStatusBadgeClass } from "../../utils/formatters";

const DOC_TYPES = [
    "PAN Card",
    "Aadhaar Card",
    "Salary Slip",
    "Bank Statement",
    "ITR / Form 16",
    "Address Proof",
    "Passport Photo",
    "Business Registration",
    "Other"
];

export default function StaffDocumentsTab({ leads, documents, preselectedLeadId, onRefresh }) {
    const [leadId, setLeadId] = useState(preselectedLeadId || "");
    const [docType, setDocType] = useState("PAN Card");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (e) => {
        e.preventDefault();
        const selectedLead = leadId || preselectedLeadId;
        if (!selectedLead || !file) {
            toast.warning("Select a customer lead and attach a document file");
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append("leadId", selectedLead);
        formData.append("docType", docType);
        formData.append("file", file);

        const res = await uploadDocumentAPI(formData);
        setUploading(false);

        if (res.status === 200) {
            toast.success("Customer document uploaded for verification");
            setFile(null);
            onRefresh();
        } else {
            toast.error(res.response?.data || "Upload failed");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Remove this document?")) return;
        const res = await deleteDocumentAPI(id);
        if (res.status === 200) {
            toast.success("Document deleted");
            onRefresh();
        }
    };

    return (
        <div className="space-y-6">
            {/* Upload Form */}
            <form onSubmit={handleUpload} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Collect & Upload Customer Documents</h2>
                    <p className="text-xs text-slate-500">
                        Upload KYC and financial documents collected from customers and track Admin verification status.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Customer Lead *</label>
                        <select
                            required
                            value={leadId || preselectedLeadId || ""}
                            onChange={(e) => setLeadId(e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                            <option value="">-- Select Assigned Customer --</option>
                            {leads.map((l) => (
                                <option key={l._id} value={l._id}>
                                    {l.name} ({l.phone}) - {l.status}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Document Type *</label>
                        <select
                            value={docType}
                            onChange={(e) => setDocType(e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                            {DOC_TYPES.map((dt) => (
                                <option key={dt} value={dt}>{dt}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">File (PDF / Image) *</label>
                        <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                            onChange={(e) => setFile(e.target.files[0] || null)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-sm bg-white"
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={uploading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                    <FaCloudUploadAlt />
                    {uploading ? "Uploading..." : "Upload Document"}
                </button>
            </form>

            {/* Verification Tracker */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <div className="p-4 border-b border-slate-200 font-bold text-slate-900">
                    Document Verification Status ({documents.length})
                </div>
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Document Type & File</th>
                            <th className="p-3.5">Uploaded At</th>
                            <th className="p-3.5">Verification Status</th>
                            <th className="p-3.5">Admin Remarks</th>
                            <th className="p-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {documents.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                    No documents uploaded yet.
                                </td>
                            </tr>
                        ) : (
                            documents.map((doc) => (
                                <tr key={doc._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{doc.leadId?.name}</div>
                                        <div className="text-xs text-slate-500">{doc.leadId?.phone}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-medium text-slate-800">{doc.docType}</div>
                                        <a
                                            href={`${serverURL}${doc.filePath}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                                        >
                                            {doc.fileName} <FaExternalLinkAlt className="text-[10px]" />
                                        </a>
                                    </td>
                                    <td className="p-3.5 text-xs text-slate-500">{formatDateTime(doc.createdAt)}</td>
                                    <td className="p-3.5">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(doc.verificationStatus)}`}>
                                            {doc.verificationStatus}
                                        </span>
                                    </td>
                                    <td className="p-3.5 text-xs text-slate-600">
                                        {doc.verificationRemarks || "Awaiting Admin review"}
                                    </td>
                                    <td className="p-3.5 text-right">
                                        {doc.verificationStatus !== "Verified" && (
                                            <button
                                                onClick={() => handleDelete(doc._id)}
                                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                                title="Delete Document"
                                            >
                                                <FaTrash />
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
