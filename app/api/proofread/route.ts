import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface GrammarError {
    original: string;
    correction: string;
    type: string;
    explanation: string;
}

export interface ProofreadResponse {
    errors: GrammarError[];
    correctedText: string;
    hasErrors: boolean;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Text is required and must be a string' },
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

        const prompt = `You are a proofreading assistant. Analyze the following text for grammar, spelling, punctuation, and style errors.

Return your response as a JSON object with this exact structure:
{
  "errors": [
    {
      "original": "the exact word or phrase with the error",
      "correction": "the corrected word or phrase",
      "type": "Error Type (e.g., Subject-Verb Agreement, Tense Error, Spelling, Punctuation, Word Choice)",
      "explanation": "Brief explanation of why this is wrong and how to fix it"
    }
  ],
  "correctedText": "The full text with all corrections applied",
  "hasErrors": true or false
}

If there are no errors, return:
{
  "errors": [],
  "correctedText": "original text unchanged",
  "hasErrors": false
}

IMPORTANT: Return ONLY the JSON object, no markdown code blocks or additional text.

Text to proofread:
"${text}"`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();

        // Try to parse the JSON response
        let parsedResponse: ProofreadResponse;
        try {
            // Remove any potential markdown code blocks
            const cleanedResponse = responseText
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/\s*```$/i, '')
                .trim();

            parsedResponse = JSON.parse(cleanedResponse);
        } catch {
            // If parsing fails, return a structured error
            console.error('Failed to parse Gemini response:', responseText);
            return NextResponse.json({
                errors: [],
                correctedText: text,
                hasErrors: false,
                warning: 'Could not parse AI response. Please try again.',
            });
        }

        return NextResponse.json(parsedResponse);
    } catch (error) {
        console.error('Error proofreading text:', error);

        if (error instanceof Error) {
            return NextResponse.json(
                { error: `Proofreading failed: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}
