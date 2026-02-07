import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
    try {
        // Parse the request body
        const body = await request.json();
        const { text, mode } = body;

        // Validate input
        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Text is required and must be a string' },
                { status: 400 }
            );
        }

        if (!mode || !['active-to-passive', 'passive-to-active'].includes(mode)) {
            return NextResponse.json(
                { error: 'Invalid conversion mode' },
                { status: 400 }
            );
        }

        // Check if API key is configured
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return NextResponse.json(
                { error: 'Gemini API key is not configured. Please add your API key to .env.local' },
                { status: 500 }
            );
        }

        // Get the generative model (using gemini-2.5-flash)
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Create the conversion prompt based on the mode
        const conversionPrompt = mode === 'active-to-passive'
            ? `Convert the following text from active voice to passive voice. Only return the converted text without any explanations or additional commentary:\n\n${text}`
            : `Convert the following text from passive voice to active voice. Only return the converted text without any explanations or additional commentary:\n\n${text}`;

        // Create the grammar explanation prompt
        const fromVoice = mode === 'active-to-passive' ? 'active' : 'passive';
        const toVoice = mode === 'active-to-passive' ? 'passive' : 'active';
        const explanationPrompt = `Explain the grammatical rules used to convert this sentence from ${fromVoice} voice to ${toVoice} voice. Keep it simple for a beginner.

Focus on:
- How the subject and object positions change
- How the verb form changes (including auxiliary verbs like "was", "were", "is", "are")
- When and why "by" is used (or omitted)

Be concise - use 2-3 short bullet points maximum.

Sentence: "${text}"`;

        // Generate both responses in parallel for better performance
        const [conversionResult, explanationResult] = await Promise.all([
            model.generateContent(conversionPrompt),
            model.generateContent(explanationPrompt),
        ]);

        const convertedText = conversionResult.response.text();
        const grammarInsight = explanationResult.response.text();

        return NextResponse.json({
            convertedText: convertedText.trim(),
            grammarInsight: grammarInsight.trim(),
            originalText: text,
            mode: mode,
        });
    } catch (error) {
        console.error('Error converting text:', error);

        // Handle specific error types
        if (error instanceof Error) {
            return NextResponse.json(
                { error: `Conversion failed: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred during conversion' },
            { status: 500 }
        );
    }
}
