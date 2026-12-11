export const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(num);
};

export const formatDate = (dateVal) => {
    if (!dateVal) return "-";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatDateTime = (dateVal) => {
    if (!dateVal) return "-";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
};

export const getStatusBadgeClass = (status) => {
    const map = {
        New: "bg-slate-100 text-slate-700 border-slate-200",
        Called: "bg-sky-50 text-sky-700 border-sky-200",
        Interested: "bg-emerald-50 text-emerald-700 border-emerald-200",
        "Not Interested": "bg-rose-50 text-rose-700 border-rose-200",
        "Follow-Up": "bg-amber-50 text-amber-700 border-amber-200",
        "No Answer": "bg-orange-50 text-orange-700 border-orange-200",
        "Documents Pending": "bg-indigo-50 text-indigo-700 border-indigo-200",
        "Application Submitted": "bg-purple-50 text-purple-700 border-purple-200",
        "Document Collection": "bg-indigo-50 text-indigo-700 border-indigo-200",
        "Bank Submitted": "bg-blue-50 text-blue-700 border-blue-200",
        "Under Review": "bg-amber-50 text-amber-700 border-amber-200",
        "Credit Check": "bg-cyan-50 text-cyan-700 border-cyan-200",
        Approved: "bg-teal-50 text-teal-700 border-teal-200",
        Disbursed: "bg-green-100 text-green-800 border-green-300",
        Rejected: "bg-rose-100 text-rose-800 border-rose-300",
        Closed: "bg-slate-200 text-slate-700 border-slate-300",
        Pending: "bg-amber-50 text-amber-700 border-amber-200",
        Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
        active: "bg-emerald-50 text-emerald-700 border-emerald-200",
        inactive: "bg-amber-50 text-amber-700 border-amber-200",
        blocked: "bg-rose-50 text-rose-700 border-rose-200"
    };
    return map[status] || "bg-slate-100 text-slate-700 border-slate-200";
};

export const exportToCSV = (filename, headers, rows) => {
    const csvLines = [headers.join(",")];
    rows.forEach((row) => {
        const line = row
            .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
            .join(",");
        csvLines.push(line);
    });
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
