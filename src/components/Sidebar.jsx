import { Settings, Compass, Plus, Star, MessageSquare, X, Mic } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({
    sessions,
    currentSessionId,
    onSelectSession,
    onNewChat,
    isOpen,
    onToggle,
    onOpenSettings,
    onOpenVoiceMode,
    onInstallApp
}) {
    return (
        <div className={`sidebar ${isOpen ? 'open' : 'closed'} animate-fade-in`}>
            <div className="sidebar-header">
                <div className="brand-group">
                    <h2 className="brand-title">NOVA<span className="brand-ai"> AI</span></h2>
                    <button className="mobile-close-btn" onClick={onToggle}>
                        <X size={20} />
                    </button>
                </div>
            </div>

            <button className="new-chat-btn" onClick={onNewChat} title="Create New Chat">
                <Plus size={20} />
                <span>New Chat</span>
            </button>

            <nav className="sidebar-nav">
                <div className="nav-group">
                    <p className="nav-label">General</p>
                    <div className="nav-item">
                        <Compass size={18} />
                        <span>Explore Domains</span>
                    </div>
                    <div className="nav-item user-knowledge">
                        <Star size={18} />
                        <span>My Knowledge</span>
                    </div>
                </div>

                <div className="nav-group history-group">
                    <p className="nav-label">Recent Chats</p>
                    <div className="history-list">
                        {sessions.map(session => (
                            <div
                                key={session.id}
                                className={`nav-item history-item ${session.id === currentSessionId ? 'active' : ''}`}
                                onClick={() => onSelectSession(session.id)}
                            >
                                <MessageSquare size={16} />
                                <span className="session-title">{session.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </nav>

            <div className="sidebar-footer">
                <button className="footer-item" onClick={onOpenVoiceMode} title="Voice Mode">
                    <Mic size={18} />
                    <span>Voice Mode</span>
                </button>
                {onInstallApp && (
                    <button className="footer-item install-app-btn" onClick={onInstallApp} title="Install App">
                        <Star size={18} fill="currentColor" />
                        <span>Install App</span>
                    </button>
                )}
                <button className="footer-item" onClick={onOpenSettings} title="Settings">
                    <Settings size={18} />
                    <span>Settings</span>
                </button>
            </div>
        </div>
    );
}
