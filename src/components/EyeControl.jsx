import { useEffect, useState, useRef, useCallback } from 'react';
import './EyeControl.css';

const DWELL_TIME = 1800; // ms to hold gaze on a button to click it
const SMOOTHING_FACTOR = 0.10; // Lower value for more stability and accuracy
const JITTER_THRESHOLD = 5; // Pixels to ignore small movements to prevent jitter

// 9-point calibration for high accuracy
const CAL_POINTS = [
    { x: '50%', y: '50%', label: 'Centre' },
    { x: '10%', y: '10%', label: 'Top-Left' },
    { x: '50%', y: '10%', label: 'Top-Middle' },
    { x: '90%', y: '10%', label: 'Top-Right' },
    { x: '90%', y: '50%', label: 'Right-Middle' },
    { x: '90%', y: '90%', label: 'Bottom-Right' },
    { x: '50%', y: '90%', label: 'Bottom-Middle' },
    { x: '10%', y: '90%', label: 'Bottom-Left' },
    { x: '10%', y: '50%', label: 'Left-Middle' },
];

// How to use instructions
const HOW_TO_STEPS = [
    { icon: '👁️', text: 'Look at any button on the screen' },
    { icon: '⏱️', text: 'Hold your gaze for 1.5 seconds' },
    { icon: '✅', text: 'The button clicks automatically!' },
    { icon: '💡', text: 'Cyan dot shows where your eyes are' },
];

export default function EyeControl({ enabled, onDisable }) {
    const [phase, setPhase] = useState('intro'); // intro | calibrating | active | error
    const [calStep, setCalStep] = useState(0);
    const [calClicks, setCalClicks] = useState(0); // Multiple clicks per point
    const [gazePt, setGazePt] = useState({ x: -200, y: -200 });
    const [dwellPct, setDwellPct] = useState(0);
    const [errorMsg, setErrorMsg] = useState('');
    const [gazeActive, setGazeActive] = useState(false); // true once data flows

    const dwellTimerRef = useRef(null);
    const dwellIntervalRef = useRef(null);
    const lastElRef = useRef(null);
    const dwellStartRef = useRef(null);
    const smoothedGazeRef = useRef({ x: -200, y: -200 });

    // ── Cleanup helper ──────────────────────────────────────────────────────
    const clearDwell = () => {
        clearTimeout(dwellTimerRef.current);
        clearInterval(dwellIntervalRef.current);
        lastElRef.current = null;
        setDwellPct(0);
    };

    const pauseWebgazer = () => {
        clearDwell();
        try { window.webgazer?.pause(); } catch (_) { }
    };

    // ── Cancel – closes everything ──────────────────────────────────────────
    const handleCancel = useCallback(() => {
        clearDwell();
        try { window.webgazer?.pause(); } catch (_) { }
        document.body.classList.remove('eye-tracking-active');
        setPhase('intro');
        setCalStep(0);
        setGazeActive(false);
        onDisable?.();
    }, [onDisable]);

    // Pause if parent disables
    useEffect(() => {
        if (!enabled) pauseWebgazer();
    }, [enabled]);

    // ── Start WebGazer + begin calibration ────────────────────────────────
    const beginCalibration = useCallback(async () => {
        if (!window.webgazer) {
            setErrorMsg(
                'WebGazer library not loaded. Make sure you are connected to the internet, ' +
                'refresh the page, and try again.'
            );
            setPhase('error');
            return;
        }

        try {
            // Ask for camera permission explicitly
            await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (err) {
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setErrorMsg(
                    '🚫 Camera permission denied. Click the camera icon 🔒 in your browser\'s ' +
                    'address bar → set Camera to "Allow" → refresh and try again.'
                );
            } else {
                setErrorMsg(`Camera error: ${err.message}`);
            }
            setPhase('error');
            return;
        }

        try {
            // Configure webgazer
            if (window.webgazer.params) {
                window.webgazer.params.img_Processing_Size = 120;
            }

            // Disable storage to prevent "Tracking Prevention" errors
            window.webgazer.saveDataAcrossSessions(false);

            setErrorMsg('Initializing AI models... please wait.');

            // Clear previous calibration data to ensure a fresh start
            try { window.webgazer.clearData(); } catch (e) { console.log("Clear data ignored"); }

            // Small delay for script parsing
            await new Promise(r => setTimeout(r, 800));

            // Set the listener UP FRONT so we know when data starts flowing
            window.webgazer.setGazeListener((data) => {
                if (!data) return;

                const { x: rawX, y: rawY } = data;

                // Initial point
                if (smoothedGazeRef.current.x === -200) {
                    smoothedGazeRef.current = { x: rawX, y: rawY };
                } else {
                    // Exponential smoothing (Low-pass filter)
                    const smoothX = smoothedGazeRef.current.x + (rawX - smoothedGazeRef.current.x) * SMOOTHING_FACTOR;
                    const smoothY = smoothedGazeRef.current.y + (rawY - smoothedGazeRef.current.y) * SMOOTHING_FACTOR;

                    // Only update if movement is significant (Deadzone to stop micro-jitter)
                    const dx = Math.abs(smoothX - smoothedGazeRef.current.x);
                    const dy = Math.abs(smoothY - smoothedGazeRef.current.y);

                    if (dx > JITTER_THRESHOLD || dy > JITTER_THRESHOLD) {
                        smoothedGazeRef.current = { x: smoothX, y: smoothY };
                        setGazePt({ x: smoothX, y: smoothY });
                    }
                }

                if (!gazeActive) console.log("Eye Tracking Active: Data received");
                setGazeActive(true);
            });

            // ── START WEBGAZER ──
            await window.webgazer.begin();

            window.webgazer.showVideoPreview(true)
                .showPredictionPoints(false)
                .applyKalmanFilter(true)
                .setRegression('ridge'); // Ridge regression is generally more stable than weightedRidge

            setCalStep(0);
            setPhase('calibrating');
            setErrorMsg('');
        } catch (err) {
            console.error("WebGazer Error:", err);
            let msg = err.message;
            if (msg.includes('fetch')) {
                msg = "Failed to load AI models. Please ensure your internet is connected and Tracking Prevention is disabled for this site.";
            }
            setErrorMsg(`Failed to start eye tracking: ${msg}`);
            setPhase('error');
        }
    }, []);

    // We need a ref to track the phase inside the WebGazer listener closure
    const phaseRef = useRef(phase);
    useEffect(() => { phaseRef.current = phase; }, [phase]);

    // Update the listener once to include the click logic with the ref
    useEffect(() => {
        if (window.webgazer && (phase === 'calibrating' || phase === 'active')) {
            window.webgazer.setGazeListener((data) => {
                if (!data) return;

                const { x: rawX, y: rawY } = data;

                // 1. SMOOTHING
                let smoothX = rawX;
                let smoothY = rawY;

                if (smoothedGazeRef.current.x !== -200) {
                    smoothX = smoothedGazeRef.current.x + (rawX - smoothedGazeRef.current.x) * SMOOTHING_FACTOR;
                    smoothY = smoothedGazeRef.current.y + (rawY - smoothedGazeRef.current.y) * SMOOTHING_FACTOR;
                }

                // 2. DEADZONE / JITTER FILTER
                const dx = Math.abs(smoothX - smoothedGazeRef.current.x);
                const dy = Math.abs(smoothY - smoothedGazeRef.current.y);

                if (dx > JITTER_THRESHOLD || dy > JITTER_THRESHOLD || smoothedGazeRef.current.x === -200) {
                    smoothedGazeRef.current = { x: smoothX, y: smoothY };
                    setGazePt({ x: smoothX, y: smoothY });
                }

                if (!gazeActive) console.log("Eye Tracking Data Flowing:");
                setGazeActive(true);

                // Only click if active
                if (phaseRef.current !== 'active') return;

                // 3. SELECTION LOGIC (using smoothed points)
                const targetX = smoothedGazeRef.current.x;
                const targetY = smoothedGazeRef.current.y;
                const el = document.elementFromPoint(targetX, targetY);
                const target = el?.tagName === 'BUTTON' ? el : el?.closest?.('button') ?? null;

                if (target && !target.classList.contains('eye-hud-btn')) {
                    if (target !== lastElRef.current) {
                        clearDwell();
                        lastElRef.current = target;
                        dwellStartRef.current = Date.now();
                        dwellIntervalRef.current = setInterval(() => {
                            const pct = Math.min(((Date.now() - dwellStartRef.current) / DWELL_TIME) * 100, 100);
                            setDwellPct(pct);
                        }, 30);
                        dwellTimerRef.current = setTimeout(() => {
                            clearInterval(dwellIntervalRef.current);
                            setDwellPct(0);
                            lastElRef.current = null;
                            target.click();
                        }, DWELL_TIME);
                    }
                } else if (!target && lastElRef.current) {
                    clearDwell();
                }
            });
        }
    }, [phase]);

    // ── Calibration point clicked ────────────────────────────────────────
    const handleCalClick = (index) => {
        if (calStep !== index) return;

        // Explicitly tell webgazer to train on this specific screen coordinate
        const point = CAL_POINTS[index];
        const pxX = (parseFloat(point.x) / 100) * window.innerWidth;
        const pxY = (parseFloat(point.y) / 100) * window.innerHeight;

        try {
            window.webgazer.recordScreenPosition(pxX, pxY, 'click');
        } catch (e) { console.log("Record failed", e); }

        const nextClicks = calClicks + 1;
        if (nextClicks >= 10) {
            // Move to next point or finish
            if (index === CAL_POINTS.length - 1) {
                window.webgazer.showVideoPreview(false);
                document.body.classList.add('eye-tracking-active');
                setPhase('active');
            } else {
                setCalStep(index + 1);
                setCalClicks(0);
            }
        } else {
            setCalClicks(nextClicks);
        }
    };

    const recalibrate = () => {
        pauseWebgazer();
        setGazeActive(false);
        beginCalibration();
    };

    if (!enabled) return null;

    return (
        <div className="eye-control-overlay">

            {/* ── Gaze cursor (only shown when data is flowing) ── */}
            {phase === 'active' && gazeActive && (
                <div className="gaze-cursor" style={{ left: gazePt.x, top: gazePt.y }}>
                    {dwellPct > 0 && (
                        <svg className="dwell-ring" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15.9"
                                fill="none" stroke="rgba(0,210,255,0.15)" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.9"
                                fill="none" stroke="#00d2ff" strokeWidth="3"
                                strokeDasharray={`${dwellPct} 100`}
                                strokeLinecap="round" strokeDashoffset="25"
                            />
                        </svg>
                    )}
                    <div className="gaze-dot-inner" />
                </div>
            )}

            {/* ══ INTRO SCREEN ══ */}
            {phase === 'intro' && (
                <div className="eye-backdrop">
                    <div className="eye-card animate-pop-in">
                        <button className="eye-close-btn" onClick={handleCancel}>✕</button>
                        <div className="eye-card-icon">👁️</div>
                        <h2>Eye Control Mode</h2>
                        <p>Control NOVA using your eyes. No data is sent to any server.</p>

                        <div className="how-to-grid">
                            {HOW_TO_STEPS.map((s, i) => (
                                <div key={i} className="how-to-item">
                                    <span className="how-to-icon">{s.icon}</span>
                                    <span>{s.text}</span>
                                </div>
                            ))}
                        </div>

                        <p className="eye-note">📷 9 points × 10 clicks each for maximum precision. Face the camera and sit still.</p>
                        <p className="eye-note-small">💡 Multiple clicks ensure the AI learns your eye position accurately.</p>
                        <button className="eye-primary-btn" onClick={beginCalibration}>
                            Start Setup →
                        </button>
                        <button className="eye-secondary-btn" onClick={handleCancel}>Cancel</button>
                    </div>
                </div>
            )}

            {/* ══ CALIBRATION SCREEN ══ */}
            {phase === 'calibrating' && (
                <div className="eye-backdrop">
                    <div className="cal-hint-bar">
                        <div>
                            <strong>Step {calStep + 1}/{CAL_POINTS.length}:</strong>
                            &nbsp;Stare at the dot and click it <strong>{10 - calClicks}</strong> more times until it turns green.
                        </div>
                        <button className="eye-cancel-inline" onClick={handleCancel}>✕ Cancel</button>
                    </div>

                    {/* Progress bar */}
                    <div className="cal-progress-bar">
                        <div className="cal-progress-fill" style={{ width: `${(calStep / CAL_POINTS.length) * 100}%` }} />
                    </div>

                    {CAL_POINTS.map((p, i) => (
                        <button
                            key={i}
                            className={`cal-dot ${calStep === i ? 'active' : ''} ${calStep > i ? 'done' : ''}`}
                            style={{ left: p.x, top: p.y }}
                            onClick={() => handleCalClick(i)}
                            disabled={calStep !== i}
                        >
                            {calStep > i ? '✓' : (calStep === i ? (10 - calClicks) : i + 1)}
                        </button>
                    ))}
                </div>
            )}

            {/* ══ ERROR SCREEN ══ */}
            {phase === 'error' && (
                <div className="eye-backdrop">
                    <div className="eye-card animate-pop-in">
                        <button className="eye-close-btn" onClick={handleCancel}>✕</button>
                        <div className="eye-card-icon">⚠️</div>
                        <h2>Setup Failed</h2>
                        <p className="eye-error-msg">{errorMsg}</p>
                        <button className="eye-primary-btn" onClick={beginCalibration}>Try Again</button>
                        <button className="eye-secondary-btn" onClick={handleCancel}>Cancel</button>
                    </div>
                </div>
            )}

            {/* ══ ACTIVE HUD ══ */}
            {phase === 'active' && (
                <div className="eye-hud">
                    <span className="eye-hud-label">
                        👁️ {gazeActive ? 'Tracking' : 'Warming up…'}
                    </span>
                    <button className="eye-hud-btn" onClick={recalibrate}>⟳ Recalibrate</button>
                    <button className="eye-hud-btn eye-hud-cancel" onClick={handleCancel}>✕ Cancel</button>
                </div>
            )}
        </div>
    );
}
