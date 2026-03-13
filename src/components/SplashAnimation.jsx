import { useState } from 'react';
import './SplashAnimation.css';

export default function SplashAnimation({ onComplete }) {
    const [started, setStarted] = useState(false);
    const [phase, setPhase] = useState(0);

    const startSequence = () => {
        setStarted(true);

        // Play Intro Sound
        const introSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2567/2567-preview.mp3');
        introSound.volume = 0.4;
        introSound.play().catch(err => console.log("Audio playback failed:", err));

        // Phase 1: Show logo
        setTimeout(() => setPhase(1), 500);
        // Phase 2: Show text
        setTimeout(() => setPhase(2), 1500);
        // Phase 3: Fade out everything
        setTimeout(() => setPhase(3), 3000);
        // Phase 4: Tell parent we are done
        setTimeout(() => onComplete(), 3800);
    };

    return (
        <div className={`splash-container ${phase === 3 ? 'fade-out' : ''}`}>
            {!started ? (
                <div className="start-screen">
                    <button className="start-btn" onClick={startSequence}>
                        <span className="btn-glow"></span>
                        INITIALIZE NOVA
                    </button>
                    <p className="start-hint">Tap to start the sequence</p>
                </div>
            ) : (
                <div className="splash-content">
                    <div className={`splash-logo ${phase >= 1 ? 'animate-logo' : ''}`}>
                        🌌
                    </div>
                    <h1 className={`splash-title ${phase >= 2 ? 'animate-text' : ''}`}>
                        NOVA AI
                    </h1>
                    <p className={`splash-subtitle ${phase >= 2 ? 'animate-text-delay' : ''}`}>
                        Powered by Advanced Intelligence
                    </p>
                </div>
            )}
            <div className="splash-grid"></div>
        </div>
    );
}
