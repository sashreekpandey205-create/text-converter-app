'use client';

import { useState } from 'react';

export default function Home() {
    const [inputText, setInputText] = useState('');
    const [mode, setMode] = useState<'active-to-passive' | 'passive-to-active'>('active-to-passive');
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleConvert = async () => {
        if (!inputText.trim()) {
            setError('Please enter some text to convert');
            return;
        }

        setLoading(true);
        setError('');
        setResult('');

        try {
            const response = await fetch('/api/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: inputText,
                    mode: mode,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to convert text');
            }

            setResult(data.convertedText);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <header className="header">
                <h1>Text Converter</h1>
                <p>Transform text between active and passive voice with AI</p>
            </header>

            <div className="card">
                <div className="form-group">
                    <label htmlFor="input-text">Your Text</label>
                    <textarea
                        id="input-text"
                        className="textarea"
                        placeholder="Enter your text here to convert..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="conversion-mode">Conversion Mode</label>
                    <div className="select-wrapper">
                        <select
                            id="conversion-mode"
                            className="select"
                            value={mode}
                            onChange={(e) => setMode(e.target.value as typeof mode)}
                        >
                            <option value="active-to-passive">Active to Passive</option>
                            <option value="passive-to-active">Passive to Active</option>
                        </select>
                    </div>
                </div>

                <button
                    className="button"
                    onClick={handleConvert}
                    disabled={loading}
                >
                    {loading && <span className="loading"></span>}
                    {loading ? 'Converting...' : 'Convert Text'}
                </button>

                {result && (
                    <div className="result-card">
                        <div className="result-header">
                            <div className="result-icon">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M2 7L5.5 10.5L12 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <h3>Converted Text</h3>
                        </div>
                        <p className="result-text">{result}</p>
                    </div>
                )}

                {error && (
                    <div className="result-card error">
                        <div className="result-header">
                            <div className="result-icon">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M7 3V7M7 9.5V10" stroke="white" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                            </div>
                            <h3>Error</h3>
                        </div>
                        <p className="result-text">{error}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
