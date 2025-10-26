import { MaintenanceUrgency, Property, MaintenanceRequest, Tenant, AISuggestion, MaintenanceStatus } from '../types';

const API_BASE_URL = '/api/ai'; // Or your deployed backend URL

const getAuthHeaders = (token: string) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

export const getGuidance = async (prompt: string, token: string): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/guidance`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ prompt })
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'AI Guidance service returned an error.'}));
        throw new Error(errorData.message || 'Failed to fetch guidance from AI service.');
    }
    const data = await response.json();
    return data.text;
};

export interface TriageResult {
    urgency: MaintenanceUrgency;
    suggestedTradesperson: string;
    status: MaintenanceStatus; // Assuming backend might return this too
}

export const triageMaintenanceRequest = async (issueDescription: string, token: string): Promise<TriageResult> => {
    try {
        const response = await fetch(`${API_BASE_URL}/triage`, {
            method: 'POST',
            headers: getAuthHeaders(token),
            body: JSON.stringify({ issueDescription })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'AI Triage service returned an error.'}));
            throw new Error(errorData.message || 'Failed to triage request.');
        }

        const result = await response.json();
        // Basic validation on the client side
        if (result && Object.values(MaintenanceUrgency).includes(result.urgency) && typeof result.suggestedTradesperson === 'string') {
             return { ...result, status: MaintenanceStatus.New }; // Add default status
        } else {
            throw new Error('Invalid triage response from AI.');
        }
    } catch (error) {
        console.error('Error triaging maintenance request:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred during AI Triage.');
    }
};

export interface DocumentInfo {
    expiryDate: string | null;
}

export const extractDocumentInfo = async (base64ImageData: string, mimeType: string, token: string): Promise<DocumentInfo> => {
    // This endpoint would need to be created on the backend
    console.warn("extractDocumentInfo is not yet fully implemented with a backend endpoint.");
    // try {
    //     const response = await fetch(`${API_BASE_URL}/extract-doc`, {
    //         method: 'POST',
    //         headers: getAuthHeaders(token),
    //         body: JSON.stringify({ image: base64ImageData, mimeType })
    //     });
    //     if (!response.ok) throw new Error('Extraction failed');
    //     return await response.json();
    // } catch (error) {
    //     console.error('Error extracting document info:', error);
        return { expiryDate: null }; // Fallback
    // }
};


export const getTopSuggestions = async (
    properties: Property[],
    maintenanceRequests: MaintenanceRequest[],
    tenants: Tenant[],
    token: string
): Promise<AISuggestion[]> => {
     // This endpoint would need to be created on the backend
    console.warn("getTopSuggestions is not yet fully implemented with a backend endpoint.");
    // Example of what the call would look like:
    // try {
    //      const response = await fetch(`${API_BASE_URL}/suggestions`, {
    //         method: 'POST',
    //         headers: getAuthHeaders(token),
    //         body: JSON.stringify({ properties, maintenanceRequests, tenants })
    //     });
    //     if (!response.ok) throw new Error('Suggestion generation failed');
    //     return await response.json();
    // } catch (error) {
    //     console.error('Error getting suggestions:', error);
        return [];
    // }
    return Promise.resolve([]);
};