import { useState, useRef, useEffect } from 'react';
import { Send, Image, Mic } from 'lucide-react';
import './InputBox.css';

export default function InputBox({ onSendMessage, isTyping }) {
    const [text, setText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const textareaRef = useRef(null);
    const recognitionRef = useRef(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    }, [text]);

    useEffect(() => {
        // Initialize Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setText(prev => prev ? `${prev} ${transcript}` : transcript);
                setIsListening(false);
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech Recognition Error:", event.error);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const toggleVoiceInput = () => {
        if (!recognitionRef.current) {
            alert("Speech recognition is not supported in this browser.");
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (err) {
                console.error("Failed to start speech recognition:", err);
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim() && !isTyping) {
            onSendMessage(text.trim());
            setText('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto'; // Reset height
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <div className="input-container animate-fade-in">
            <div className="input-wrapper glass-panel">
                <button type="button" className="icon-btn action-btn">
                    <Image size={20} />
                </button>
                <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={isListening ? "Listening..." : "Ask NOVA anything..."}
                    rows={1}
                    disabled={isTyping}
                />
                <button
                    type="button"
                    className={`icon-btn action-btn ${isListening ? 'listening' : ''}`}
                    onClick={toggleVoiceInput}
                    title={isListening ? "Stop listening" : "Voice input"}
                >
                    <Mic size={20} color={isListening ? "#ff4d4d" : "currentColor"} />
                    {isListening && <span className="mic-pulse"></span>}
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={!text.trim() || isTyping}
                    className={`icon-btn send-btn ${text.trim() && !isTyping ? 'active' : ''}`}
                >
                    <Send size={18} />
                </button>
            </div>
            <div className="input-footer">
                NOVA AI can make mistakes. Consider verifying important information.
            </div>
        </div>
    );
}
