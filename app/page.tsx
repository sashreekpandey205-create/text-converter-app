'use client';

import { useState, useEffect } from 'react';

type AppMode = 'voice-converter' | 'tone-refiner' | 'mistake-detective' | 'tense-transformer';
type VoiceMode = 'active-to-passive' | 'passive-to-active';
type ToneType = 'casual' | 'professional' | 'academic' | 'friendly' | 'persuasive' | 'concise' | 'creative';
type TenseType = 'simple-present' | 'present-continuous' | 'present-perfect' | 'present-perfect-continuous' |
    'simple-past' | 'past-continuous' | 'past-perfect' | 'past-perfect-continuous' |
    'simple-future' | 'future-continuous' | 'future-perfect' | 'future-perfect-continuous';

interface GrammarError {
    original: string;
    correction: string;
    type: string;
    explanation: string;
}

interface HistoryItem {
    id: number;
    mode: AppMode;
    input: string;
    output: string;
    timestamp: Date;
    metadata?: string;
}

const toneOptions: { value: ToneType; label: string; icon: string }[] = [
    { value: 'professional', label: 'Professional', icon: '💼' },
    { value: 'friendly', label: 'Friendly', icon: '😊' },
    { value: 'academic', label: 'Academic', icon: '🎓' },
    { value: 'casual', label: 'Casual', icon: '💬' },
    { value: 'persuasive', label: 'Persuasive', icon: '🎯' },
    { value: 'concise', label: 'Concise', icon: '✂️' },
    { value: 'creative', label: 'Creative', icon: '🎨' },
];

const tenseOptions: { value: TenseType; label: string; group: string }[] = [
    { value: 'simple-present', label: 'Simple Present (I write)', group: 'Present' },
    { value: 'present-continuous', label: 'Present Continuous (I am writing)', group: 'Present' },
    { value: 'present-perfect', label: 'Present Perfect (I have written)', group: 'Present' },
    { value: 'present-perfect-continuous', label: 'Present Perfect Continuous (I have been writing)', group: 'Present' },
    { value: 'simple-past', label: 'Simple Past (I wrote)', group: 'Past' },
    { value: 'past-continuous', label: 'Past Continuous (I was writing)', group: 'Past' },
    { value: 'past-perfect', label: 'Past Perfect (I had written)', group: 'Past' },
    { value: 'past-perfect-continuous', label: 'Past Perfect Continuous (I had been writing)', group: 'Past' },
    { value: 'simple-future', label: 'Simple Future (I will write)', group: 'Future' },
    { value: 'future-continuous', label: 'Future Continuous (I will be writing)', group: 'Future' },
    { value: 'future-perfect', label: 'Future Perfect (I will have written)', group: 'Future' },
    { value: 'future-perfect-continuous', label: 'Future Perfect Continuous (I will have been writing)', group: 'Future' },
];

const tenseLabels: Record<TenseType, string> = {
    'simple-present': 'Simple Present',
    'present-continuous': 'Present Continuous',
    'present-perfect': 'Present Perfect',
    'present-perfect-continuous': 'Present Perfect Continuous',
    'simple-past': 'Simple Past',
    'past-continuous': 'Past Continuous',
    'past-perfect': 'Past Perfect',
    'past-perfect-continuous': 'Past Perfect Continuous',
    'simple-future': 'Simple Future',
    'future-continuous': 'Future Continuous',
    'future-perfect': 'Future Perfect',
    'future-perfect-continuous': 'Future Perfect Continuous',
};

const toneLabels: Record<ToneType, string> = {
    'casual': 'Casual',
    'professional': 'Professional',
    'academic': 'Academic',
    'friendly': 'Friendly',
    'persuasive': 'Persuasive',
    'concise': 'Concise',
    'creative': 'Creative',
};

export default function Home() {
    const [inputText, setInputText] = useState('');
    const [appMode, setAppMode] = useState<AppMode>('voice-converter');
    const [voiceMode, setVoiceMode] = useState<VoiceMode>('active-to-passive');
    const [selectedTone, setSelectedTone] = useState<ToneType>('professional');
    const [selectedTense, setSelectedTense] = useState<TenseType>('simple-present');
    const [result, setResult] = useState('');
    const [grammarInsight, setGrammarInsight] = useState('');
    const [insightExpanded, setInsightExpanded] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Mistake Detective state
    const [proofreadErrors, setProofreadErrors] = useState<GrammarError[]>([]);
    const [correctedText, setCorrectedText] = useState('');
    const [hasErrors, setHasErrors] = useState(false);

    // New UI features state
    const [showCopied, setShowCopied] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [compareMode, setCompareMode] = useState(false);
    const [originalText, setOriginalText] = useState('');

    // Word/character counter
    const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
    const charCount = inputText.length;
    const readingTime = Math.ceil(wordCount / 200); // avg 200 wpm

    const resetResults = () => {
        setResult('');
        setGrammarInsight('');
        setProofreadErrors([]);
        setCorrectedText('');
        setHasErrors(false);
        setShowSuccess(false);
    };

    // Add to history
    const addToHistory = (input: string, output: string, metadata?: string) => {
        const newItem: HistoryItem = {
            id: Date.now(),
            mode: appMode,
            input,
            output,
            timestamp: new Date(),
            metadata,
        };
        setHistory(prev => [newItem, ...prev].slice(0, 10)); // Keep last 10
    };

    // Restore from history
    const restoreFromHistory = (item: HistoryItem) => {
        setInputText(item.input);
        setResult(item.output);
        setOriginalText(item.input);
        setHistoryOpen(false);
    };

    // Copy to clipboard
    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setShowCopied(true);
            setTimeout(() => setShowCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleSubmit = async () => {
        if (!inputText.trim()) {
            setError('Please enter some text');
            return;
        }

        setLoading(true);
        setError('');
        resetResults();
        setOriginalText(inputText);

        try {
            let outputText = '';
            let metadata = '';

            if (appMode === 'voice-converter') {
                const response = await fetch('/api/convert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: inputText, mode: voiceMode }),
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Failed to convert text');

                setResult(data.convertedText);
                setGrammarInsight(data.grammarInsight || '');
                outputText = data.convertedText;
                metadata = voiceMode === 'active-to-passive' ? 'Active → Passive' : 'Passive → Active';
            } else if (appMode === 'tone-refiner') {
                const response = await fetch('/api/refine', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: inputText, tone: selectedTone }),
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Failed to refine text');

                setResult(data.refinedText);
                outputText = data.refinedText;
                metadata = `Tone: ${toneLabels[selectedTone]}`;
            } else if (appMode === 'mistake-detective') {
                const response = await fetch('/api/proofread', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: inputText }),
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Failed to proofread text');

                setProofreadErrors(data.errors || []);
                setCorrectedText(data.correctedText || '');
                setHasErrors(data.hasErrors || false);
                outputText = data.correctedText || inputText;
                metadata = `${data.errors?.length || 0} issues found`;
            } else if (appMode === 'tense-transformer') {
                const response = await fetch('/api/tense', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: inputText, targetTense: selectedTense }),
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Failed to convert tense');

                setResult(data.convertedText);
                outputText = data.convertedText;
                metadata = `Tense: ${tenseLabels[selectedTense]}`;
            }

            // Show success animation
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 1500);

            // Add to history
            if (outputText) {
                addToHistory(inputText, outputText, metadata);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const formatMarkdown = (text: string): string => {
        return text
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/(?<!\n)\*(?!\s)(.+?)(?<!\s)\*(?!\*)/g, '<em>$1</em>')
            .replace(/^[\*\-]\s+(.+)$/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
            .replace(/\n(?!<)/g, '<br>');
    };

    const getButtonText = () => {
        if (loading) {
            if (appMode === 'voice-converter') return 'Converting...';
            if (appMode === 'tone-refiner') return 'Refining...';
            if (appMode === 'tense-transformer') return 'Transforming...';
            return 'Analyzing...';
        }
        if (appMode === 'voice-converter') return 'Convert Voice';
        if (appMode === 'tone-refiner') return 'Refine Tone';
        if (appMode === 'tense-transformer') return 'Transform Tense';
        return 'Detect Mistakes';
    };

    const getResultTitle = () => {
        if (appMode === 'voice-converter') return 'Converted Text';
        if (appMode === 'tone-refiner') return 'Refined Text';
        if (appMode === 'tense-transformer') return 'Transformed Text';
        return 'Corrected Text';
    };

    const getPlaceholder = () => {
        if (appMode === 'voice-converter') return 'Enter your text to convert between voices...';
        if (appMode === 'tone-refiner') return 'Enter your text to refine the tone...';
        if (appMode === 'tense-transformer') return 'Enter your text to change the tense...';
        return 'Paste your text here to check for grammar, spelling, and punctuation errors...';
    };

    const getMetadataTag = () => {
        if (appMode === 'voice-converter') {
            return voiceMode === 'active-to-passive' ? 'Passive Voice' : 'Active Voice';
        }
        if (appMode === 'tone-refiner') return toneLabels[selectedTone];
        if (appMode === 'tense-transformer') return tenseLabels[selectedTense];
        return null;
    };

    const getErrorTypeColor = (type: string): string => {
        const lowerType = type.toLowerCase();
        if (lowerType.includes('spelling')) return 'error-spelling';
        if (lowerType.includes('grammar') || lowerType.includes('subject') || lowerType.includes('verb')) return 'error-grammar';
        if (lowerType.includes('punctuation')) return 'error-punctuation';
        if (lowerType.includes('tense')) return 'error-tense';
        return 'error-other';
    };

    const groupedTenses = tenseOptions.reduce((acc, tense) => {
        if (!acc[tense.group]) acc[tense.group] = [];
        acc[tense.group].push(tense);
        return acc;
    }, {} as Record<string, typeof tenseOptions>);

    const getModeIcon = (mode: AppMode) => {
        switch (mode) {
            case 'voice-converter': return '🔄';
            case 'tone-refiner': return '✨';
            case 'tense-transformer': return '⏰';
            case 'mistake-detective': return '🔍';
        }
    };

    return (
        <div className="app-container">
            {/* Toast Notification */}
            {showCopied && (
                <div className="toast">
                    <span>✓</span> Copied to clipboard!
                </div>
            )}

            {/* History Sidebar */}
            <div className={`history-sidebar ${historyOpen ? 'open' : ''}`}>
                <div className="history-header">
                    <h3>📜 History</h3>
                    <button className="history-close" onClick={() => setHistoryOpen(false)}>×</button>
                </div>
                <div className="history-list">
                    {history.length === 0 ? (
                        <p className="history-empty">No history yet. Start transforming!</p>
                    ) : (
                        history.map((item) => (
                            <div key={item.id} className="history-item" onClick={() => restoreFromHistory(item)}>
                                <div className="history-item-header">
                                    <span className="history-mode">{getModeIcon(item.mode)}</span>
                                    <span className="history-meta">{item.metadata}</span>
                                </div>
                                <p className="history-preview">{item.input.slice(0, 60)}...</p>
                                <span className="history-time">
                                    {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* History Toggle Button */}
            <button className="history-toggle" onClick={() => setHistoryOpen(!historyOpen)}>
                📜 <span className="history-count">{history.length}</span>
            </button>

            <div className="container">
                <header className="header">
                    <h1>Text Transformer</h1>
                    <p>Transform your writing with AI-powered tools</p>
                </header>

                <div className="card">
                    {/* Mode Switcher */}
                    <div className="mode-switcher">
                        <button
                            className={`mode-tab ${appMode === 'voice-converter' ? 'active' : ''}`}
                            onClick={() => { setAppMode('voice-converter'); resetResults(); }}
                        >
                            <span className="mode-icon">🔄</span>
                            Voice
                        </button>
                        <button
                            className={`mode-tab ${appMode === 'tense-transformer' ? 'active' : ''}`}
                            onClick={() => { setAppMode('tense-transformer'); resetResults(); }}
                        >
                            <span className="mode-icon">⏰</span>
                            Tense
                        </button>
                        <button
                            className={`mode-tab ${appMode === 'tone-refiner' ? 'active' : ''}`}
                            onClick={() => { setAppMode('tone-refiner'); resetResults(); }}
                        >
                            <span className="mode-icon">✨</span>
                            Tone
                        </button>
                        <button
                            className={`mode-tab ${appMode === 'mistake-detective' ? 'active' : ''}`}
                            onClick={() => { setAppMode('mistake-detective'); resetResults(); }}
                        >
                            <span className="mode-icon">🔍</span>
                            Proofread
                        </button>
                    </div>

                    <div className="form-group">
                        <div className="textarea-header">
                            <label htmlFor="input-text">Your Text</label>
                            {result && appMode !== 'mistake-detective' && (
                                <button
                                    className={`compare-toggle ${compareMode ? 'active' : ''}`}
                                    onClick={() => setCompareMode(!compareMode)}
                                >
                                    {compareMode ? '📄 Single View' : '📊 Compare View'}
                                </button>
                            )}
                        </div>

                        {compareMode && result ? (
                            <div className="compare-container">
                                <div className="compare-panel">
                                    <span className="compare-label">Original</span>
                                    <div className="compare-text">{originalText}</div>
                                </div>
                                <div className="compare-divider"></div>
                                <div className="compare-panel">
                                    <span className="compare-label">Transformed</span>
                                    <div className="compare-text transformed">{result}</div>
                                </div>
                            </div>
                        ) : (
                            <textarea
                                id="input-text"
                                className="textarea"
                                placeholder={getPlaceholder()}
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                            />
                        )}

                        {/* Word Counter */}
                        <div className="text-stats">
                            <span>{wordCount} words</span>
                            <span className="stat-divider">•</span>
                            <span>{charCount} chars</span>
                            <span className="stat-divider">•</span>
                            <span>~{readingTime} min read</span>
                        </div>
                    </div>

                    {/* Voice Converter Options */}
                    {appMode === 'voice-converter' && (
                        <div className="form-group">
                            <label htmlFor="conversion-mode">Conversion Direction</label>
                            <div className="select-wrapper">
                                <select
                                    id="conversion-mode"
                                    className="select"
                                    value={voiceMode}
                                    onChange={(e) => setVoiceMode(e.target.value as VoiceMode)}
                                >
                                    <option value="active-to-passive">Active → Passive</option>
                                    <option value="passive-to-active">Passive → Active</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Tense Transformer Options */}
                    {appMode === 'tense-transformer' && (
                        <div className="form-group">
                            <label htmlFor="tense-mode">Convert to Tense</label>
                            <div className="select-wrapper">
                                <select
                                    id="tense-mode"
                                    className="select"
                                    value={selectedTense}
                                    onChange={(e) => setSelectedTense(e.target.value as TenseType)}
                                >
                                    {Object.entries(groupedTenses).map(([group, tenses]) => (
                                        <optgroup key={group} label={`── ${group} ──`}>
                                            {tenses.map((tense) => (
                                                <option key={tense.value} value={tense.value}>
                                                    {tense.label}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Tone Refiner Options */}
                    {appMode === 'tone-refiner' && (
                        <div className="form-group">
                            <label>Choose a Tone</label>
                            <div className="tone-chips">
                                {toneOptions.map((tone) => (
                                    <button
                                        key={tone.value}
                                        className={`tone-chip ${selectedTone === tone.value ? 'active' : ''}`}
                                        onClick={() => setSelectedTone(tone.value)}
                                    >
                                        <span className="tone-icon">{tone.icon}</span>
                                        {tone.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        className="button"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="loading"></span>
                                <span className="loading-dots">
                                    <span>.</span><span>.</span><span>.</span>
                                </span>
                            </>
                        ) : null}
                        {getButtonText()}
                    </button>

                    {/* Loading Skeleton */}
                    {loading && (
                        <div className="skeleton-card">
                            <div className="skeleton-header">
                                <div className="skeleton-icon"></div>
                                <div className="skeleton-title"></div>
                            </div>
                            <div className="skeleton-line"></div>
                            <div className="skeleton-line short"></div>
                        </div>
                    )}

                    {/* Standard Result Card */}
                    {result && !loading && (appMode === 'voice-converter' || appMode === 'tone-refiner' || appMode === 'tense-transformer') && (
                        <div className={`result-card ${showSuccess ? 'success-glow' : ''}`}>
                            <div className="result-header">
                                <div className="result-icon">
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M2 7L5.5 10.5L12 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <h3>{getResultTitle()}</h3>
                                <div className="result-actions">
                                    {getMetadataTag() && (
                                        <span className="result-tag">{getMetadataTag()}</span>
                                    )}
                                    <button className="copy-btn" onClick={() => copyToClipboard(result)}>
                                        📋 Copy
                                    </button>
                                </div>
                            </div>
                            <p className="result-text">{result}</p>
                        </div>
                    )}

                    {/* Mistake Detective Results */}
                    {appMode === 'mistake-detective' && !loading && (proofreadErrors.length > 0 || correctedText) && (
                        <>
                            <div className={`proofread-summary ${hasErrors ? 'has-errors' : 'no-errors'}`}>
                                <div className="summary-icon">{hasErrors ? '⚠️' : '✅'}</div>
                                <div className="summary-content">
                                    <h3>{hasErrors ? `Found ${proofreadErrors.length} issue${proofreadErrors.length !== 1 ? 's' : ''}` : 'No issues found!'}</h3>
                                    <p>{hasErrors ? 'Click on each error below to learn more' : 'Your text looks great!'}</p>
                                </div>
                            </div>

                            {proofreadErrors.length > 0 && (
                                <div className="error-list">
                                    {proofreadErrors.map((err, index) => (
                                        <div key={index} className={`error-card ${getErrorTypeColor(err.type)}`}>
                                            <div className="error-card-header">
                                                <span className="error-type-badge">{err.type}</span>
                                            </div>
                                            <div className="error-card-body">
                                                <div className="error-comparison">
                                                    <div className="error-original">
                                                        <span className="error-label">Original</span>
                                                        <span className="error-text strikethrough">{err.original}</span>
                                                    </div>
                                                    <div className="error-arrow">→</div>
                                                    <div className="error-correction">
                                                        <span className="error-label">Correction</span>
                                                        <span className="error-text corrected">{err.correction}</span>
                                                    </div>
                                                </div>
                                                <p className="error-explanation">{err.explanation}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {correctedText && hasErrors && (
                                <div className={`result-card corrected ${showSuccess ? 'success-glow' : ''}`}>
                                    <div className="result-header">
                                        <div className="result-icon">
                                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M2 7L5.5 10.5L12 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                        <h3>Corrected Text</h3>
                                        <button className="copy-btn" onClick={() => copyToClipboard(correctedText)}>
                                            📋 Copy
                                        </button>
                                    </div>
                                    <p className="result-text">{correctedText}</p>
                                </div>
                            )}
                        </>
                    )}

                    {grammarInsight && appMode === 'voice-converter' && (
                        <div className="insight-card">
                            <div className="insight-header" onClick={() => setInsightExpanded(!insightExpanded)}>
                                <div className="insight-icon">💡</div>
                                <h3>Grammar Insight</h3>
                                <button className={`insight-toggle ${insightExpanded ? 'expanded' : ''}`}>
                                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>
                            <div className={`insight-content ${insightExpanded ? 'expanded' : ''}`}>
                                <div className="insight-text" dangerouslySetInnerHTML={{ __html: formatMarkdown(grammarInsight) }} />
                            </div>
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
        </div>
    );
}
