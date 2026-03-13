import { useState, useEffect } from 'react';
import './LoginScreen.css';

export default function LoginScreen({ onLogin }) {
    const [name, setName] = useState('');

    useEffect(() => {
        const introSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
        introSound.volume = 0.5;
        introSound.play().catch(err => {
            console.log("Audio playback failed (usually requires user interaction):", err);
        });
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Login Confirmation Sound
        const loginSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2569/2569-preview.mp3');
        loginSound.volume = 0.4;
        loginSound.play().catch(() => { });

        // Short delay to allow sound to play before transition
        setTimeout(() => {
            onLogin(name || 'User');
        }, 150);
    };

    return (
        <div className="login-container">
            <video autoPlay loop muted playsInline className="login-video">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-network-connection-background-30911-large.mp4" type="video/mp4" />
                <source src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4" type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            <div className="login-overlay"></div>
            <div className="login-box animate-pop-in">
                <div className="login-logo">
                    <span className="logo-icon">🌌</span>
                    <h1>NOVA AI</h1>
                </div>
                <p className="login-subtitle">Your personal intelligent assistant</p>
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Enter your name to continue..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="login-btn">
                        Enter Workspace
                    </button>
                </form>
            </div>
        </div>
    );
}
