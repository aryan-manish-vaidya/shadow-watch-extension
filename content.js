// Configuration
const BACKEND_URL = "http://127.0.0.1:8000/api/analyze";
const SHADOW_IT_KEYWORDS = ["dropbox", "unapproved-ai", "mega.nz", "pastebin"];
const BATCH_SIZE = 15;

let keystrokeBuffer = [];
let lastKeyUpTime = 0;
let keyDepressedTimes = {};

// 1. Check for Shadow IT Applications
const currentUrl = window.location.href.toLowerCase();
const isShadowIT = SHADOW_IT_KEYWORDS.some(keyword => currentUrl.includes(keyword));

if (isShadowIT) {
    console.warn("[Shadow-Watch] Security Alert: Accessing an unsanctioned application environment.");
    initSensor();
}

// 2. Initialize the Biometric Keystroke Sensor
function initSensor() {
    window.addEventListener('keydown', (e) => {
        // Ignore modifier keys like Shift, Ctrl, Alt
        if (e.key.length > 1) return; 

        const now = performance.now();
        if (!keyDepressedTimes[e.key]) {
            keyDepressedTimes[e.key] = now;
        }

        // Calculate Flight Time (Time between previous KeyUp and current KeyDown)
        if (lastKeyUpTime > 0) {
            const flightTime = now - lastKeyUpTime;
            // Only capture realistic typing intervals
            if (flightTime < 2000) {
                keystrokeBuffer.push({ type: 'flight', value: flightTime });
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key.length > 1) return;

        const now = performance.now();
        lastKeyUpTime = now;

        // Calculate Dwell Time (Time key was held down)
        if (keyDepressedTimes[e.key]) {
            const dwellTime = now - keyDepressedTimes[e.key];
            delete keyDepressedTimes[e.key];

            if (dwellTime < 1000) {
                keystrokeBuffer.push({ type: 'dwell', value: dwellTime });
            }
        }

        // Process batch transmission when threshold is met
        if (keystrokeBuffer.length >= BATCH_SIZE * 2) { 
            sendTelemetry();
        }
    });
}

// 3. Send Telemetry to FastAPI Backend
async function sendTelemetry() {
    const payload = {
        url: window.location.href,
        dwell_times: keystrokeBuffer.filter(k => k.type === 'dwell').map(k => k.value),
        flight_times: keystrokeBuffer.filter(k => k.type === 'flight').map(k => k.value)
    };

    // Clear buffer immediately to prevent duplicates during async processing
    keystrokeBuffer = [];

    try {
        const response = await fetch(BACKEND_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        if (data.status === "trigger_lock") {
            lockDownSession(data.reason);
        }
    } catch (error) {
        console.error("[Shadow-Watch] Communication error with backend:", error);
    }
}

// 4. Inline Enforcement (Lock Down UI)
function lockDownSession(reason) {
    console.error(`[Shadow-Watch] CRITICAL: Session Locked. Reason: ${reason}`);
    
    // Create an un-closable, full-screen blur overlay
    const overlay = document.createElement('div');
    overlay.id = "shadow-watch-lock";
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100vw";
    overlay.style.height = "100vh";
    overlay.style.backgroundColor = "rgba(0, 0, 0, 0.85)";
    overlay.style.backdropFilter = "blur(15px)";
    overlay.style.zIndex = "9999999";
    overlay.style.display = "flex";
    overlay.style.flexDirection = "column";
    overlay.style.justifyContent = "center";
    overlay.style.alignItems = "center";
    overlay.style.color = "#ff4d4d";
    overlay.style.fontFamily = "Arial, sans-serif";

    overlay.innerHTML = `
        <h1 style="font-size: 3rem; margin-bottom: 10px;">🛑 ACCESS SUSPENDED</h1>
        <p style="color: #fff; font-size: 1.2rem;">${reason}</p>
        <div style="margin-top: 20px; padding: 10px 20px; background: #ff4d4d; color: #fff; border-radius: 5px; font-weight: bold;">
            Identity Verification Required
        </div>
    `;
    document.body.appendChild(overlay);
}