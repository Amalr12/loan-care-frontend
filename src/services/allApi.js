import { commonApi } from "./commonApi";
import { serverURL } from "./serverURL";

const getAuthHeader = () => {
    const token = sessionStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Auth APIs
export const registerAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/register`, reqBody);
};

export const loginAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/login`, reqBody);
};

// Employee Management APIs (Admin)
export const getEmployeesAPI = async () => {
    return await commonApi("GET", `${serverURL}/admin/employees`, "", getAuthHeader());
};

export const createEmployeeAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/admin/employees`, reqBody, getAuthHeader());
};

export const updateEmployeeAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/admin/employees/${id}`, reqBody, getAuthHeader());
};

export const deleteEmployeeAPI = async (id) => {
    return await commonApi("DELETE", `${serverURL}/admin/employees/${id}`, "", getAuthHeader());
};

// Lead APIs
export const getLeadsAPI = async (query = "") => {
    const qs = query ? `?${query}` : "";
    return await commonApi("GET", `${serverURL}/leads${qs}`, "", getAuthHeader());
};

export const addLeadAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/leads`, reqBody, getAuthHeader());
};

export const bulkUploadLeadsAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/leads/bulk`, reqBody, getAuthHeader());
};

export const distributeLeadsAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/leads/distribute`, reqBody, getAuthHeader());
};

export const updateLeadAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/leads/${id}`, reqBody, getAuthHeader());
};

export const deleteLeadAPI = async (id) => {
    return await commonApi("DELETE", `${serverURL}/leads/${id}`, "", getAuthHeader());
};

// Call Logs & Follow-ups
export const logCallAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/calls`, reqBody, getAuthHeader());
};

export const getCallLogsAPI = async (query = "") => {
    const qs = query ? `?${query}` : "";
    return await commonApi("GET", `${serverURL}/calls${qs}`, "", getAuthHeader());
};

export const getFollowUpsAPI = async () => {
    return await commonApi("GET", `${serverURL}/followups`, "", getAuthHeader());
};

export const completeFollowUpAPI = async (leadId) => {
    return await commonApi("PUT", `${serverURL}/followups/${leadId}/complete`, {}, getAuthHeader());
};

// Documents & Verification
export const uploadDocumentAPI = async (formData) => {
    return await commonApi("POST", `${serverURL}/documents`, formData, getAuthHeader());
};

export const getDocumentsAPI = async (query = "") => {
    const qs = query ? `?${query}` : "";
    return await commonApi("GET", `${serverURL}/documents${qs}`, "", getAuthHeader());
};

export const verifyDocumentAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/documents/${id}/verify`, reqBody, getAuthHeader());
};

export const deleteDocumentAPI = async (id) => {
    return await commonApi("DELETE", `${serverURL}/documents/${id}`, "", getAuthHeader());
};

// Banks & Loan Schemes
export const getBanksAPI = async () => {
    return await commonApi("GET", `${serverURL}/banks`, "", getAuthHeader());
};

export const addBankAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/banks`, reqBody, getAuthHeader());
};

export const updateBankAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/banks/${id}`, reqBody, getAuthHeader());
};

export const deleteBankAPI = async (id) => {
    return await commonApi("DELETE", `${serverURL}/banks/${id}`, "", getAuthHeader());
};

export const getSchemesAPI = async (query = "") => {
    const qs = query ? `?${query}` : "";
    return await commonApi("GET", `${serverURL}/schemes${qs}`, "", getAuthHeader());
};

export const addSchemeAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/schemes`, reqBody, getAuthHeader());
};

export const updateSchemeAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/schemes/${id}`, reqBody, getAuthHeader());
};

export const deleteSchemeAPI = async (id) => {
    return await commonApi("DELETE", `${serverURL}/schemes/${id}`, "", getAuthHeader());
};

// Loan Applications
export const createApplicationAPI = async (reqBody) => {
    return await commonApi("POST", `${serverURL}/applications`, reqBody, getAuthHeader());
};

export const getApplicationsAPI = async (query = "") => {
    const qs = query ? `?${query}` : "";
    return await commonApi("GET", `${serverURL}/applications${qs}`, "", getAuthHeader());
};

export const updateApplicationStageAPI = async (id, reqBody) => {
    return await commonApi("PUT", `${serverURL}/applications/${id}/stage`, reqBody, getAuthHeader());
};

export const addApplicationFollowUpAPI = async (id, reqBody) => {
    return await commonApi("POST", `${serverURL}/applications/${id}/followups`, reqBody, getAuthHeader());
};

// Analytics & Demo Seed
export const getAdminAnalyticsAPI = async (dateStr = "") => {
    const qs = dateStr ? `?date=${dateStr}` : "";
    return await commonApi("GET", `${serverURL}/admin/analytics${qs}`, "", getAuthHeader());
};

export const getStaffPerformanceAPI = async () => {
    return await commonApi("GET", `${serverURL}/staff/performance`, "", getAuthHeader());
};

export const seedDemoDataAPI = async () => {
    return await commonApi("POST", `${serverURL}/admin/seed-demo`, {}, getAuthHeader());
};
