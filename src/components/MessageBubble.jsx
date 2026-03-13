import { Sparkles, User, Volume2, VolumeX, Copy, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './MessageBubble.css';

const CopyCodeButton = ({ code }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy code:', err);
        }
    };

    return (
        <button className="copy-code-btn" onClick={handleCopy} title="Copy Code">
            {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
    );
};

export default function MessageBubble({ message, isTyping, voiceEnabled }) {
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    const handleSpeak = () => {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        const utterance = new SpeechSynthesisUtterance(message.text);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
    };

    if (isTyping) {
        return (
            <div className="message-wrapper ai animate-fade-in">
                <div className="avatar ai-avatar">
                    <Sparkles size={16} />
                </div>
                <div className="bubble typing-bubble">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                </div>
            </div>
        );
    }

    const isUser = message?.role === 'user';

    return (
        <div className={`message-wrapper ${isUser ? 'user' : 'ai'} animate-fade-in`}>
            <div className={`avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
                {isUser ? <User size={16} /> : <Sparkles size={16} />}
            </div>
            <div className="message-content">
                <div className="message-header">
                    <div className="header-left">
                        <span className="sender">{isUser ? 'You' : 'NOVA'}</span>
                        {!isUser && message.intent && <span className="intent-badge">{message.intent} Domain</span>}
                    </div>
                    {!isUser && voiceEnabled && (
                        <button
                            className={`speak-btn ${isSpeaking ? 'active' : ''}`}
                            onClick={handleSpeak}
                            title={isSpeaking ? "Stop speaking" : "Read aloud"}
                        >
                            {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                        </button>
                    )}
                </div>
                <div className="bubble">
                    {isUser ? (
                        <p>{message.text}</p>
                    ) : (
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                code({ node, inline, className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || '');
                                    const codeString = String(children).replace(/\n$/, '');

                                    return !inline && match ? (
                                        <div className="code-block-wrapper">
                                            <CopyCodeButton code={codeString} />
                                            <SyntaxHighlighter
                                                style={atomDark}
                                                language={match[1]}
                                                PreTag="div"
                                                {...props}
                                            >
                                                {codeString}
                                            </SyntaxHighlighter>
                                        </div>
                                    ) : (
                                        <code className={className} {...props}>
                                            {children}
                                        </code>
                                    );
                                }
                            }}
                        >
                            {message.text}
                        </ReactMarkdown>
                    )}
                </div>
            </div>
        </div>
    );
}
