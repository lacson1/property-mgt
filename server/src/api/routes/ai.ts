import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { protect } from '../middleware/auth';
import { MaintenanceUrgency } from '../../../../types';

const router = express.Router();

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set. AI routes will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// @desc    Get AI guidance
// @route   POST /api/ai/guidance
// @access  Private
router.post('/guidance', protect, async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ message: 'Prompt is required' });
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: "You are an expert on UK landlord and property management regulations. Provide clear, concise, and accurate guidance. Use markdown for formatting."
            }
        });
        res.json({ text: response.text });
    } catch (error) {
        console.error('Error getting guidance from Gemini:', error);
        res.status(500).json({ message: 'Failed to fetch guidance from AI service.' });
    }
});

// @desc    Triage a maintenance request
// @route   POST /api/ai/triage
// @access  Private
router.post('/triage', protect, async (req, res) => {
    const { issueDescription } = req.body;
    if (!issueDescription) {
        return res.status(400).json({ message: 'issueDescription is required' });
    }

    const triageSchema = {
        type: Type.OBJECT,
        properties: {
            urgency: {
                type: Type.STRING,
                description: 'The urgency of the maintenance request.',
                enum: Object.values(MaintenanceUrgency),
            },
            suggestedTradesperson: {
                type: Type.STRING,
                description: 'The type of tradesperson needed, e.g., Plumber, Electrician, General Handyman.',
            },
        },
        required: ['urgency', 'suggestedTradesperson'],
    };

    const prompt = `A tenant has reported the following issue: "${issueDescription}".
    Based on this, determine the urgency and suggest an appropriate tradesperson.
    Urgency must be one of: ${Object.values(MaintenanceUrgency).join(', ')}.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: triageSchema,
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        res.json(result);
       
    } catch (error) {
        console.error('Error triaging maintenance request with Gemini:', error);
        res.status(500).json({ message: 'Failed to triage request with AI service.' });
    }
});

// NOTE: You would add other AI-related routes here, like document analysis.

export default router;
