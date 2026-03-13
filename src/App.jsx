import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import SettingsModal from './components/SettingsModal';
import VoiceMode from './components/VoiceMode';
import EyeControl from './components/EyeControl';
import LoginScreen from './components/LoginScreen';
import SplashAnimation from './components/SplashAnimation';
import './App.css';

function App() {
    // ─── Persistence Logic ───
    const loadFromStorage = (key, defaultValue) => {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : defaultValue;
        } catch (e) {
            console.error(`Error loading ${key} from storage:`, e);
            return defaultValue;
        }
    };

    const [sessions, setSessions] = useState(() =>
        loadFromStorage('nova_sessions', [{ id: Date.now(), title: 'New Chat' }])
    );

    const [messagesBySession, setMessagesBySession] = useState(() =>
        loadFromStorage('nova_messages', {})
    );

    const [theme, setTheme] = useState(() => loadFromStorage('nova_theme', 'dark'));
    const [voiceEnabled, setVoiceEnabled] = useState(() => loadFromStorage('nova_voice', true));
    const [eyeControlEnabled, setEyeControlEnabled] = useState(() => loadFromStorage('nova_eye_control', false));
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isVoiceModeOpen, setIsVoiceModeOpen] = useState(false);

    const [currentSessionId, setCurrentSessionId] = useState(sessions[0].id);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(() => loadFromStorage('nova_logged_in', false));
    const [userName, setUserName] = useState(() => loadFromStorage('nova_user_name', ''));
    const [showSplash, setShowSplash] = useState(true);

    // ─── PWA Install Listener ───
    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallApp = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') setDeferredPrompt(null);
    };

    // Save to storage on every change
    useEffect(() => {
        localStorage.setItem('nova_sessions', JSON.stringify(sessions));
    }, [sessions]);

    useEffect(() => {
        localStorage.setItem('nova_messages', JSON.stringify(messagesBySession));
    }, [messagesBySession]);

    useEffect(() => {
        localStorage.setItem('nova_theme', JSON.stringify(theme));
        document.documentElement.className = `theme-${theme}`;
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('nova_voice', JSON.stringify(voiceEnabled));
    }, [voiceEnabled]);

    useEffect(() => {
        localStorage.setItem('nova_eye_control', JSON.stringify(eyeControlEnabled));
    }, [eyeControlEnabled]);

    useEffect(() => {
        localStorage.setItem('nova_logged_in', JSON.stringify(isLoggedIn));
    }, [isLoggedIn]);

    useEffect(() => {
        localStorage.setItem('nova_user_name', JSON.stringify(userName));
    }, [userName]);

    // ─── Handlers ───
    const handleNewChat = () => {
        const newSession = { id: Date.now(), title: 'New Chat' };
        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newSession.id);
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    };

    const handleSelectSession = (id) => {
        setCurrentSessionId(id);
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    };

    const handleUpdateSessionTitle = (id, title) => {
        setSessions(prev => prev.map(s => s.id === id ? { ...s, title } : s));
    };

    const handleUpdateMessages = (sessionId, newMessages) => {
        setMessagesBySession(prev => ({
            ...prev,
            [sessionId]: newMessages
        }));
    };

    const handleClearHistory = () => {
        if (window.confirm("Are you sure you want to clear ALL chat history? This cannot be undone.")) {
            const newSession = { id: Date.now(), title: 'New Chat' };
            setSessions([newSession]);
            setMessagesBySession({});
            setCurrentSessionId(newSession.id);
            localStorage.removeItem('nova_sessions');
            localStorage.removeItem('nova_messages');
            setIsSettingsOpen(false);
        }
    };

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handleLogin = (name) => {
        setUserName(name);
        setIsLoggedIn(true);
    };

    if (showSplash) {
        return <SplashAnimation onComplete={() => setShowSplash(false)} />;
    }

    if (!isLoggedIn) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return (
        <div className={`app-container theme-${theme} ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <Sidebar
                sessions={sessions}
                currentSessionId={currentSessionId}
                onSelectSession={handleSelectSession}
                onNewChat={handleNewChat}
                isOpen={isSidebarOpen}
                onToggle={toggleSidebar}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenVoiceMode={() => setIsVoiceModeOpen(true)}
                onInstallApp={deferredPrompt ? handleInstallApp : null}
            />
            <ChatArea
                key={currentSessionId}
                sessionId={currentSessionId}
                messages={messagesBySession[currentSessionId] || []}
                onUpdateMessages={(msgs) => handleUpdateMessages(currentSessionId, msgs)}
                onUpdateTitle={(title) => handleUpdateSessionTitle(currentSessionId, title)}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={toggleSidebar}
                voiceEnabled={voiceEnabled}
                onOpenVoiceMode={() => setIsVoiceModeOpen(true)}
                userName={userName}
            />

            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                theme={theme}
                onThemeChange={setTheme}
                onClearHistory={handleClearHistory}
                voiceEnabled={voiceEnabled}
                onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
                eyeControlEnabled={eyeControlEnabled}
                onToggleEyeControl={() => setEyeControlEnabled(!eyeControlEnabled)}
            />

            <VoiceMode
                isOpen={isVoiceModeOpen}
                onClose={() => setIsVoiceModeOpen(false)}
            />

            {eyeControlEnabled && (
                <EyeControl
                    enabled={eyeControlEnabled}
                    onDisable={() => setEyeControlEnabled(false)}
                />
            )}
        </div>
    );
}

export default App;
