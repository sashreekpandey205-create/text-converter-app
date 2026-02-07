import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Tone definitions with descriptions for better prompting
const toneDescriptions: Record<string, string> = {
    'casual': 'relaxed, conversational, and informal - like talking to a friend',
    'professional': 'polished, business-appropriate, and authoritative',
    'academic': 'scholarly, precise, and formal with sophisticated vocabulary',
    'friendly': 'warm, approachable, and personable',
    'persuasive': 'compelling, convincing, and action-oriented',
    'concise': 'brief, to-the-point, and without unnecessary words',
    'creative': 'imaginative, expressive, and engaging with vivid language',
};

const validTones = Object.keys(toneDescriptions);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text, tone } = body;

        // Validate input
        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Text is required and must be a string' },
                { status: 400 }
            );
        }

        if (!tone || !validTones.includes(tone)) {
            return NextResponse.json(
                { error: `Invalid tone. Must be one of: ${validTones.join(', ')}` },
                { status: 400 }
            );
        }

        // Check API key
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return NextResponse.json(
                { error: 'Gemini API key is not configured' },
                { status: 500 }
            );
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const toneDescription = toneDescriptions[tone];
        const prompt = `Rewrite the following text to sound more ${tone} (${toneDescription}). 
Keep the original meaning intact. Only return the rewritten text without any explanations.

Original text: "${text}"`;

        const result = await model.generateContent(prompt);
        const refinedText = result.response.text();

        return NextResponse.json({
            refinedText: refinedText.trim(),
            originalText: text,
            tone: tone,
        });
    } catch (error) {
        console.error('Error refining text:', error);

        if (error instanceof Error) {
            return NextResponse.json(
                { error: `Refinement failed: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}
