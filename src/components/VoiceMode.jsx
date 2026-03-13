import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Radio, Loader, Wifi } from 'lucide-react';
import { nlpEngine } from '../services/nlp_engine';
import './VoiceMode.css';

const VOICE_STATES = {
    IDLE: 'idle',
    LISTENING: 'listening',
    PROCESSING: 'processing',
    SPEAKING: 'speaking',
};

// ─── Sound wave bars component ─────────────────────────────────────────────
function SoundWaveBars({ active }) {
    return (
        <div className={`vm-wave-bars ${active ? 'active' : ''}`}>
            {[1, 2, 3, 4, 5].map(i => (
                <span key={i} className="vm-bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
        </div>
    );
}

// ─── Listening dots component ──────────────────────────────────────────────
function ListeningDots() {
    return (
        <div className="vm-listening-dots">
            {[0, 1, 2].map(i => (
                <span key={i} className="vm-listen-dot" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
        </div>
    );
}

export default function VoiceMode({ isOpen, onClose }) {
    const [voiceState, setVoiceState] = useState(VOICE_STATES.IDLE);
    const [transcript, setTranscript] = useState('');
    const [conversation, setConversation] = useState([]);
    const [error, setError] = useState('');
    const [isAutoMode, setIsAutoMode] = useState(false);
    const [voicesLoaded, setVoicesLoaded] = useState(false);
    const [recLang, setRecLang] = useState('en-US');

    const recognitionRef = useRef(null);
    const synthRef = useRef(window.speechSynthesis);
    const convEndRef = useRef(null);
    const isAutoModeRef = useRef(false); // Ref to avoid stale closure
    const transcriptRef = useRef('');    // Ref to capture latest transcript in onend

    // Sync ref with state
    useEffect(() => { isAutoModeRef.current = isAutoMode; }, [isAutoMode]);

    // ─── Load voices eagerly ──────────────────────────────────────────────────
    useEffect(() => {
        const load = () => setVoicesLoaded(true);
        if (window.speechSynthesis.getVoices().length > 0) {
            setVoicesLoaded(true);
        } else {
            window.speechSynthesis.addEventListener('voiceschanged', load);
            return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
        }
    }, []);

    // ─── Pick best voice ──────────────────────────────────────────────────────
    const getPreferredVoice = useCallback(() => {
        const voices = synthRef.current.getVoices();

        // Try to match the selected language first
        const langCode = recLang.split('-')[0]; // 'en' or 'ta'
        let langVoices = voices.filter(v => v.lang.startsWith(langCode));

        if (langVoices.length > 0) {
            return (
                langVoices.find(v => v.name.includes('Google UK English Female')) ||
                langVoices.find(v => v.name.includes('Google') && v.name.includes('Female')) ||
                langVoices.find(v => /female|woman/i.test(v.name)) ||
                langVoices[0]
            );
        }

        // Fallback
        return voices[0];
    }, [recLang]);

    // ─── Speak text with TTS ──────────────────────────────────────────────────
    const speak = useCallback((text, onDone) => {
        synthRef.current.cancel();

        // Strip markdown for clean speech
        const cleanText = text
            .replace(/#{1,6}\s+/g, '')
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/```[\s\S]*?```/g, 'See code example in chat.')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/---/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/\n{2,}/g, '. ')
            .replace(/\n/g, ' ')
            .replace(/•\s*/g, '')
            .replace(/\s{2,}/g, ' ')
            .trim()
            .substring(0, 700);

        if (!cleanText) { if (onDone) onDone(); return; }

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.92;
        utterance.pitch = 1.08;
        utterance.volume = 1;

        const voice = getPreferredVoice();
        if (voice) utterance.voice = voice;

        utterance.onstart = () => setVoiceState(VOICE_STATES.SPEAKING);
        utterance.onend = () => {
            setVoiceState(VOICE_STATES.IDLE);
            if (onDone) onDone();
        };
        utterance.onerror = (e) => {
            if (e.error !== 'interrupted') {
                setError('Speech error. Try again.');
            }
            setVoiceState(VOICE_STATES.IDLE);
            if (onDone) onDone();
        };

        synthRef.current.speak(utterance);
    }, [getPreferredVoice]);

    // ─── Process user speech through NLP ─────────────────────────────────────
    const handleUserSpeech = useCallback((spokenText) => {
        if (!spokenText.trim()) { setVoiceState(VOICE_STATES.IDLE); return; }

        setVoiceState(VOICE_STATES.PROCESSING);
        setConversation(prev => [...prev, { role: 'user', text: spokenText }]);

        setTimeout(() => {
            try {
                const response = nlpEngine.generateResponse(spokenText);
                const aiText = response.text;
                setConversation(prev => [...prev, { role: 'ai', text: aiText }]);

                speak(aiText, () => {
                    if (isAutoModeRef.current) {
                        setTimeout(() => startListeningInternal(), 900);
                    }
                });
            } catch (err) {
                setError('Processing error. Please try again.');
                setVoiceState(VOICE_STATES.IDLE);
            }
        }, 400);
    }, [speak]); // eslint-disable-line

    // ─── Internal start listening (avoids stale closure in callbacks) ─────────
    const startListeningInternal = useCallback(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setError("Voice recognition not supported. Try Chrome or Edge.");
            return;
        }

        synthRef.current.cancel();

        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = recLang;
        rec.maxAlternatives = 1;

        transcriptRef.current = '';

        rec.onstart = () => {
            setVoiceState(VOICE_STATES.LISTENING);
            setTranscript('');
            setError('');
        };

        rec.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
                else interim += event.results[i][0].transcript;
            }
            const current = final || interim;
            transcriptRef.current = current;
            setTranscript(current);
        };

        rec.onend = () => {
            const captured = transcriptRef.current;
            if (captured.trim()) {
                handleUserSpeech(captured.trim());
            } else {
                setVoiceState(VOICE_STATES.IDLE);
            }
        };

        rec.onerror = (e) => {
            const ignored = ['no-speech', 'aborted'];
            if (!ignored.includes(e.error)) {
                setError(`Mic error: ${e.error}. Check microphone permissions.`);
            }
            setVoiceState(VOICE_STATES.IDLE);
        };

        recognitionRef.current = rec;
        try {
            rec.start();
        } catch (e) {
            setError('Could not start mic. Try again.');
            setVoiceState(VOICE_STATES.IDLE);
        }
    }, [handleUserSpeech]);

    // Public-facing start
    const startListening = useCallback(() => {
        startListeningInternal();
    }, [startListeningInternal]);

    // ─── Stop everything ──────────────────────────────────────────────────────
    const stopAll = useCallback(() => {
        synthRef.current.cancel();
        if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch (e) { /* ignore */ }
            recognitionRef.current = null;
        }
        setVoiceState(VOICE_STATES.IDLE);
        setIsAutoMode(false);
        isAutoModeRef.current = false;
    }, []);

    // ─── Cleanup on close ─────────────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) {
            stopAll();
            setConversation([]);
            setTranscript('');
            setError('');
        }
    }, [isOpen, stopAll]);

    // Auto-scroll conversation
    useEffect(() => {
        convEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    if (!isOpen) return null;

    const isBusy = voiceState !== VOICE_STATES.IDLE;

    const STATE_CONFIG = {
        [VOICE_STATES.IDLE]: {
            label: 'Tap mic to speak',
            sublabel: voicesLoaded ? 'Voice ready' : 'Loading voices...',
            icon: <Mic size={30} />,
        },
        [VOICE_STATES.LISTENING]: {
            label: 'Listening...',
            sublabel: transcript ? `"${transcript}"` : 'Speak now',
            icon: <ListeningDots />,
        },
        [VOICE_STATES.PROCESSING]: {
            label: 'Thinking...',
            sublabel: 'NOVA is generating a response',
            icon: <Loader size={30} className="vm-spin" />,
        },
        [VOICE_STATES.SPEAKING]: {
            label: 'Speaking...',
            sublabel: 'NOVA is responding',
            icon: <SoundWaveBars active={true} />,
        },
    };

    const cfg = STATE_CONFIG[voiceState];

    return (
        <div className="voice-mode-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="voice-mode-panel">

                {/* ── Header ── */}
                <div className="vm-header">
                    <div className="vm-title">
                        <Wifi size={18} />
                        <span>Voice Mode</span>
                        {isAutoMode && <span className="vm-auto-badge">AUTO</span>}
                    </div>
                    <div className="vm-header-actions">
                        <select
                            className="vm-lang-select"
                            value={recLang}
                            onChange={(e) => setRecLang(e.target.value)}
                            disabled={isBusy}
                        >
                            <option value="en-US">English</option>
                            <option value="ta-IN">Tamil</option>
                        </select>
                        <button className="vm-close" onClick={onClose} title="Close"><X size={20} /></button>
                    </div>
                </div>

                {/* ── Visualizer Ring ── */}
                <div className="vm-visualizer-area">
                    <div className={`vm-ring vm-ring-${voiceState}`}>
                        {/* Ripple rings for listening */}
                        {voiceState === VOICE_STATES.LISTENING && (
                            <>
                                <span className="vm-ripple vm-ripple-1" />
                                <span className="vm-ripple vm-ripple-2" />
                            </>
                        )}
                        <div className="vm-ring-inner">
                            {cfg.icon}
                        </div>
                    </div>

                    <div className="vm-state-info">
                        <p className="vm-state-label">{cfg.label}</p>
                        <p className="vm-state-sub">{cfg.sublabel}</p>
                    </div>

                    {error && <p className="vm-error">{error}</p>}
                </div>

                {/* ── Conversation History ── */}
                {conversation.length > 0 && (
                    <div className="vm-conversation">
                        {conversation.map((msg, i) => (
                            <div key={i} className={`vm-msg vm-msg-${msg.role}`}>
                                <span className="vm-msg-role">
                                    {msg.role === 'user' ? '🎤 You' : '🤖 NOVA'}
                                </span>
                                <p className="vm-msg-text">
                                    {msg.text
                                        .replace(/\*\*(.*?)\*\*/g, '$1')
                                        .replace(/#{1,6}\s/g, '')
                                        .replace(/\n+/g, ' ')
                                        .substring(0, 180)}
                                    {msg.text.length > 180 ? '…' : ''}
                                </p>
                            </div>
                        ))}
                        <div ref={convEndRef} />
                    </div>
                )}

                {/* ── Controls ── */}
                <div className="vm-controls">
                    {/* Stop speaking button */}
                    {voiceState === VOICE_STATES.SPEAKING && (
                        <button
                            className="vm-ctrl-btn vm-stop-speaking"
                            onClick={() => { synthRef.current.cancel(); setVoiceState(VOICE_STATES.IDLE); }}
                            title="Stop speaking"
                        >
                            <VolumeX size={18} />
                        </button>
                    )}

                    {/* Main mic button */}
                    <button
                        className={`vm-mic-btn ${voiceState === VOICE_STATES.LISTENING ? 'listening' : ''} ${isBusy ? 'busy' : ''}`}
                        onClick={isBusy ? stopAll : startListening}
                        title={isBusy ? 'Stop' : 'Start speaking'}
                        disabled={voiceState === VOICE_STATES.PROCESSING}
                    >
                        <div className="vm-mic-icon">
                            {voiceState === VOICE_STATES.LISTENING
                                ? <MicOff size={26} />
                                : voiceState === VOICE_STATES.PROCESSING
                                    ? <Loader size={26} className="vm-spin" />
                                    : <Mic size={26} />}
                        </div>
                    </button>

                    {/* Auto mode toggle */}
                    <button
                        className={`vm-ctrl-btn vm-auto-btn ${isAutoMode ? 'active' : ''}`}
                        onClick={() => setIsAutoMode(m => !m)}
                        title={isAutoMode ? 'Disable continuous mode' : 'Enable continuous conversation'}
                    >
                        <Radio size={18} />
                    </button>
                </div>

                {/* ── Hint bar ── */}
                <div className="vm-hint-bar">
                    {isAutoMode
                        ? <span>🔄 <strong>Auto Mode ON</strong> — NOVA listens again automatically after each response</span>
                        : <span>💡 Tap mic to speak, tap again to stop • Enable <strong>Auto</strong> for hands-free</span>}
                </div>

            </div>
        </div>
    );
}
