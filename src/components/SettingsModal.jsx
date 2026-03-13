import { X, Trash2, Sun, Moon, Palette, Volume2, Eye } from 'lucide-react';
import './SettingsModal.css';

export default function SettingsModal({
    isOpen,
    onClose,
    theme,
    onThemeChange,
    onClearHistory,
    voiceEnabled,
    onToggleVoice,
    eyeControlEnabled,
    onToggleEyeControl
}) {
    if (!isOpen) return null;

    const themes = [
        { id: 'dark', label: 'Pro Dark', icon: <Moon size={18} /> },
        { id: 'light', label: 'Soft Light', icon: <Sun size={18} /> },
        { id: 'slate', label: 'Slate Blue', icon: <Palette size={18} /> }
    ];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content animate-pop-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Settings</h3>
                    <button className="close-btn" onClick={onClose}><X size={20} /></button>
                </div>

                <div className="modal-body">
                    <section className="settings-section">
                        <h4>Appearance</h4>
                        <div className="theme-grid">
                            {themes.map(t => (
                                <button
                                    key={t.id}
                                    className={`theme-card ${theme === t.id ? 'active' : ''}`}
                                    onClick={() => onThemeChange(t.id)}
                                >
                                    {t.icon}
                                    <span>{t.label}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="settings-section">
                        <h4>Audio Features</h4>
                        <div className="setting-toggle">
                            <div className="toggle-info">
                                <Volume2 size={20} />
                                <div>
                                    <p className="toggle-label">Enable Voice (TTS)</p>
                                    <p className="toggle-desc">Read AI responses aloud</p>
                                </div>
                            </div>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={voiceEnabled}
                                    onChange={onToggleVoice}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </section>

                    <section className="settings-section">
                        <h4>Accessibility</h4>
                        <div className="setting-toggle">
                            <div className="toggle-info">
                                <Eye size={20} />
                                <div>
                                    <p className="toggle-label">Eye Control Mode</p>
                                    <p className="toggle-desc">Navigate UI using eye gaze (Beta)</p>
                                </div>
                            </div>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={eyeControlEnabled}
                                    onChange={onToggleEyeControl}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </section>

                    <section className="settings-section">
                        <h4>Data Management</h4>
                        <button className="danger-btn" onClick={onClearHistory}>
                            <Trash2 size={18} />
                            <span>Clear Chat History</span>
                        </button>
                        <p className="danger-desc">This will permanently delete all your sessions and messages.</p>
                    </section>
                </div>

                <div className="modal-footer">
                    <p>NOVA AI v2.0.0 • Local Knowledge Engine</p>
                </div>
            </div>
        </div>
    );
}
