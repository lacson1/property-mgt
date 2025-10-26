import { Property, Tenant, MaintenanceRequest, Transaction } from '../types';

const API_BASE_URL = '/api'; // Using a relative URL for same-origin requests

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

const handleResponse = async (response: Response) => {
    const contentType = response.headers.get("content-type");
    if (response.status === 204 || !contentType || !contentType.includes("application/json")) {
        if (!response.ok) {
            throw new ApiError(response.statusText || 'An error occurred', response.status);
        }
        return;
    }

    const data = await response.json();
    if (!response.ok) {
        throw new ApiError(data.message || 'An error occurred with the API request.', response.status);
    }
    return data;
};


const getAuthHeaders = (token: string) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

// Auth Services
export const login = async (email: string, password: string): Promise<{ token: string; name: string; email: string }> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
};

export const register = async (name: string, email: string, password: string): Promise<{ token: string; name: string; email: string }> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
    });
    return handleResponse(response);
};

export const forgotPassword = async (email: string): Promise<{ message: string; token: string }> => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    return handleResponse(response);
};

export const resetPassword = async (token: string, password: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
    });
    return handleResponse(response);
};


// Data Transformation Helpers
const transformProperty = (p: any): Property => ({ ...p, id: p._id });
const transformTenant = (t: any): Tenant => ({ ...t, id: t._id, propertyId: t.property._id, propertyAddress: t.property.address });
const transformMaintenance = (m: any): MaintenanceRequest => ({ ...m, id: m._id, propertyId: m.property._id, propertyAddress: m.property.address });
const transformTransaction = (t: any): Transaction => ({ ...t, id: t._id, propertyId: t.property._id, propertyAddress: t.property.address });


// Property Services
export const getProperties = async (token: string): Promise<Property[]> => {
    const response = await fetch(`${API_BASE_URL}/properties`, { headers: { 'Authorization': `Bearer ${token}` } });
    const properties = await handleResponse(response);
    return properties.map(transformProperty);
};

// Tenant Services
export const getTenants = async (token: string): Promise<Tenant[]> => {
    const response = await fetch(`${API_BASE_URL}/tenants`, { headers: { 'Authorization': `Bearer ${token}` } });
    const tenants = await handleResponse(response);
    return tenants.map(transformTenant);
};

export const addTenant = async (tenantData: Omit<Tenant, 'id' | 'propertyAddress'>, token: string): Promise<Tenant> => {
    const response = await fetch(`${API_BASE_URL}/tenants`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(tenantData)
    });
    const newTenant = await handleResponse(response);
    return transformTenant(newTenant);
};

// Maintenance Services
export const getMaintenanceRequests = async (token: string): Promise<MaintenanceRequest[]> => {
    const response = await fetch(`${API_BASE_URL}/maintenance`, { headers: { 'Authorization': `Bearer ${token}` } });
    const requests = await handleResponse(response);
    return requests.map(transformMaintenance);
};

export const addMaintenanceRequest = async (requestData: Omit<MaintenanceRequest, 'id' | 'propertyAddress'>, token: string): Promise<MaintenanceRequest> => {
    const response = await fetch(`${API_BASE_URL}/maintenance`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(requestData)
    });
    const newRequest = await handleResponse(response);
    return transformMaintenance(newRequest);
};

// Transaction Services
export const getTransactions = async (token: string): Promise<Transaction[]> => {
    const response = await fetch(`${API_BASE_URL}/transactions`, { headers: { 'Authorization': `Bearer ${token}` } });
    const transactions = await handleResponse(response);
    return transactions.map(transformTransaction);
};

export const addTransaction = async (transactionData: Omit<Transaction, 'id' | 'propertyAddress'>, token: string): Promise<Transaction> => {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(transactionData)
    });
    const newTransaction = await handleResponse(response);
    return transformTransaction(newTransaction);
};