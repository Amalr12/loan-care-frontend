import { useState } from "react";
import { toast } from "react-toastify";
import { FaCheck, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { verifyDocumentAPI } from "../../services/allApi";
import { serverURL } from "../../services/serverURL";
import { formatDateTime, getStatusBadgeClass } from "../../utils/formatters";

export default function AdminDocumentsTab({ documents, onRefresh }) {
    const [statusFilter, setStatusFilter] = useState("All");
    const [remarksMap, setRemarksMap] = useState({});

    const filteredDocs = documents.filter((d) =>
        statusFilter === "All" ? true : d.verificationStatus === statusFilter
    );

    const handleVerify = async (docId, status) => {
        const remarks = remarksMap[docId] || (status === "Verified" ? "KYC verified by Admin" : "Document unclear, please re-upload");
        const res = await verifyDocumentAPI(docId, {
            verificationStatus: status,
            verificationRemarks: remarks
        });
        if (res.status === 200) {
            toast.success(`Document marked as ${status}`);
            onRefresh();
        } else {
            toast.error("Failed to update document status");
        }
    };

    return (
        <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Document Collection & Verification</h2>
                    <p className="text-xs text-slate-500">
                        Review customer KYC and income documents uploaded by call centre staff before bank submission.
                    </p>
                </div>
                <div className="flex gap-2">
                    {["All", "Pending", "Verified", "Rejected"].map((st) => (
                        <button
                            key={st}
                            onClick={() => setStatusFilter(st)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                                statusFilter === st
                                    ? "bg-blue-600 text-white border-blue-600"
                                    : "bg-white text-slate-700 border-slate-300"
                            }`}
                        >
                            {st}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="p-3.5">Customer</th>
                            <th className="p-3.5">Document Type & File</th>
                            <th className="p-3.5">Uploaded By</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Verification Remark</th>
                            <th className="p-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredDocs.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                    No documents found.
                                </td>
                            </tr>
                        ) : (
                            filteredDocs.map((doc) => (
                                <tr key={doc._id} className="hover:bg-slate-50/70">
                                    <td className="p-3.5">
                                        <div className="font-semibold text-slate-900">{doc.leadId?.name || "Customer"}</div>
                                        <div className="text-xs text-slate-500">{doc.leadId?.phone} • {doc.leadId?.loanType}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="font-medium text-slate-800">{doc.docType}</div>
                                        <a
                                            href={`${serverURL}${doc.filePath}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-0.5"
                                        >
                                            {doc.fileName} <FaExternalLinkAlt className="text-[10px]" />
                                        </a>
                                    </td>
                                    <td className="p-3.5">
                                        <div className="text-xs font-semibold text-slate-800">{doc.uploadedBy?.username}</div>
                                        <div className="text-[11px] text-slate-500">{formatDateTime(doc.createdAt)}</div>
                                    </td>
                                    <td className="p-3.5">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(doc.verificationStatus)}`}>
                                            {doc.verificationStatus}
                                        </span>
                                    </td>
                                    <td className="p-3.5">
                                        <input
                                            type="text"
                                            placeholder={doc.verificationRemarks || "Add verification note..."}
                                            value={remarksMap[doc._id] ?? ""}
                                            onChange={(e) => setRemarksMap({ ...remarksMap, [doc._id]: e.target.value })}
                                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs w-48"
                                        />
                                    </td>
                                    <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                                        <button
                                            onClick={() => handleVerify(doc._id, "Verified")}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                                        >
                                            <FaCheck /> Verify
                                        </button>
                                        <button
                                            onClick={() => handleVerify(doc._id, "Rejected")}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                                        >
                                            <FaTimes /> Reject
                                        </button>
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
