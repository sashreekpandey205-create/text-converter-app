import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// All 12 English tenses
const tenseDescriptions: Record<string, string> = {
    'simple-present': 'Simple Present (e.g., "I write")',
    'present-continuous': 'Present Continuous (e.g., "I am writing")',
    'present-perfect': 'Present Perfect (e.g., "I have written")',
    'present-perfect-continuous': 'Present Perfect Continuous (e.g., "I have been writing")',
    'simple-past': 'Simple Past (e.g., "I wrote")',
    'past-continuous': 'Past Continuous (e.g., "I was writing")',
    'past-perfect': 'Past Perfect (e.g., "I had written")',
    'past-perfect-continuous': 'Past Perfect Continuous (e.g., "I had been writing")',
    'simple-future': 'Simple Future (e.g., "I will write")',
    'future-continuous': 'Future Continuous (e.g., "I will be writing")',
    'future-perfect': 'Future Perfect (e.g., "I will have written")',
    'future-perfect-continuous': 'Future Perfect Continuous (e.g., "I will have been writing")',
};

const validTenses = Object.keys(tenseDescriptions);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text, targetTense } = body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Text is required and must be a string' },
                { status: 400 }
            );
        }

        if (!targetTense || !validTenses.includes(targetTense)) {
            return NextResponse.json(
                { error: `Invalid tense. Must be one of: ${validTenses.join(', ')}` },
                { status: 400 }
            );
        }

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return NextResponse.json(
                { error: 'Gemini API key is not configured' },
                { status: 500 }
            );
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const tenseName = tenseDescriptions[targetTense];
        const prompt = `Convert the following text to ${tenseName}. 
Change all verbs to the target tense while keeping the meaning intact.
Only return the converted text without any explanations.

Original text: "${text}"`;

        const result = await model.generateContent(prompt);
        const convertedText = result.response.text();

        return NextResponse.json({
            convertedText: convertedText.trim(),
            originalText: text,
            targetTense: targetTense,
            tenseName: tenseName,
        });
    } catch (error) {
        console.error('Error converting tense:', error);

        if (error instanceof Error) {
            return NextResponse.json(
                { error: `Tense conversion failed: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}
