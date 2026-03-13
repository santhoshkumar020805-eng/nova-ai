import { useState, useRef, useEffect } from 'react';
import { Sparkles, ChevronDown, Menu, Mic } from 'lucide-react';
import MessageBubble from './MessageBubble';
import InputBox from './InputBox';
import { nlpEngine } from '../services/nlp_engine';
import './ChatArea.css';

export default function ChatArea({ sessionId, messages, onUpdateMessages, onUpdateTitle, isSidebarOpen, onToggleSidebar, voiceEnabled, onOpenVoiceMode, userName }) {
    const [isTyping, setIsTyping] = useState(false);
    const [showScrollBtn, setShowScrollBtn] = useState(false);
    const messagesEndRef = useRef(null);
    const containerRef = useRef(null);

    const scrollToBottom = (behavior = 'smooth') => {
        messagesEndRef.current?.scrollIntoView({ behavior });
    };

    useEffect(() => {
        scrollToBottom('auto');
    }, [sessionId]);

    useEffect(() => {
        if (!showScrollBtn) {
            scrollToBottom('smooth');
        }
    }, [messages]);

    const handleScroll = () => {
        if (!containerRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        setShowScrollBtn(!isNearBottom);
    };

    const handleSendMessage = (text) => {
        if (messages.length === 0 && onUpdateTitle) {
            const newTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;
            onUpdateTitle(newTitle);
        }

        const userMsg = { id: Date.now(), role: 'user', text };
        const updatedWithUser = [...messages, userMsg];
        onUpdateMessages(updatedWithUser);

        setIsTyping(true);

        setTimeout(() => {
            try {
                const response = nlpEngine.generateResponse(text, userName);

                const aiMsg = {
                    id: Date.now() + 1,
                    role: 'ai',
                    text: response?.text || "I encountered an issue generating a response. Please try again!",
                    intent: response?.intent || 'error'
                };

                onUpdateMessages([...updatedWithUser, aiMsg]);
            } catch (error) {
                console.error("NLP Engine Error:", error);
                const errorMsg = {
                    id: Date.now() + 1,
                    role: 'ai',
                    text: `⚠️ Something went wrong while processing your message. Error: ${error.message}`,
                    intent: 'error'
                };
                onUpdateMessages([...updatedWithUser, errorMsg]);
            }

            setIsTyping(false);
        }, 1200 + Math.random() * 800);
    };

    return (
        <div className="chat-area">
            {/* Mobile Header */}
            <header className="mobile-header">
                <button className="menu-toggle" onClick={onToggleSidebar}>
                    <Menu size={24} />
                </button>
                <h1 className="mobile-brand">NOVA <span>AI</span></h1>
                <button className="menu-toggle" onClick={onOpenVoiceMode} title="Voice Mode">
                    <Mic size={22} />
                </button>
            </header>

            <div
                className="messages-container"
                ref={containerRef}
                onScroll={handleScroll}
            >
                {messages.length === 0 ? (
                    <div className="empty-state animate-fade-in">
                        <div className="branding-icon">
                            <Sparkles size={40} />
                        </div>
                        <h2>Hello, {userName || "there"}! How can I help you today?</h2>
                        <p>I'm NOVA, your personal AI assistant. Ask me about coding, data, AI, or anything else!</p>

                        <div className="suggestion-chips">
                            <button onClick={() => handleSendMessage("What can you do?")}>What can you do?</button>
                            <button onClick={() => handleSendMessage("Explain React Hooks")}>Explain React Hooks</button>
                            <button onClick={() => handleSendMessage("Python vs JavaScript")}>Python vs JS</button>
                            <button onClick={() => handleSendMessage("What is machine learning?")}>Machine Learning</button>
                            <button onClick={() => handleSendMessage("SQL joins explained")}>SQL Joins</button>
                            <button onClick={() => handleSendMessage("JavaScript closures")}>JS Closures</button>
                        </div>
                    </div>

                ) : (
                    <div className="messages-list">
                        {messages.map(msg => (
                            <MessageBubble key={msg.id} message={msg} voiceEnabled={voiceEnabled} />
                        ))}
                        {isTyping && <MessageBubble isTyping={true} />}
                        <div ref={messagesEndRef} className="scroll-anchor" />
                    </div>
                )}
            </div>

            {showScrollBtn && (
                <button
                    className="scroll-to-bottom-btn animate-bounce"
                    onClick={() => scrollToBottom('smooth')}
                >
                    <ChevronDown size={16} /> New Messages
                </button>
            )}

            <div className="input-section">
                <InputBox onSendMessage={handleSendMessage} isTyping={isTyping} />
            </div>
        </div>
    );
}
