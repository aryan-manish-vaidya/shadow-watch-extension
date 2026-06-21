from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import numpy as np

app = FastAPI(title="Shadow-Watch Security Engine")

# Configure CORS so the Chrome Extension can talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to your extension ID
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TelemetryData(BaseModel):
    url: str
    dwell_times: List[float]
    flight_times: List[float]

# --- MOCK BASELINE PROFILE ---
# Imagine these are the calibrated average typing intervals for the genuine owner
OWNER_DWELL_AVG = 85.0   # ms
OWNER_FLIGHT_AVG = 160.0 # ms
THRESHOLD_VARIANCE = 50.0 # Allowed deviation before flagging an anomaly

@app.post("/api/analyze")
async def analyze_session(data: TelemetryData):
    if not data.dwell_times or not data.flight_times:
        return {"status": "clear", "metrics": "insufficient_data"}

    # Compute descriptive statistics from the inbound browser batch
    avg_dwell = np.mean(data.dwell_times)
    avg_flight = np.mean(data.flight_times)
    
    print(f"\n[Telemetry Received] Evaluating metrics for: {data.url}")
    print(f"-> Batch Avg Dwell Time: {avg_dwell:.2f} ms (Target: {OWNER_DWELL_AVG})")
    print(f"-> Batch Avg Flight Time: {avg_flight:.2f} ms (Target: {OWNER_FLIGHT_AVG})")

    # --- MACHINE LEARNING PLACEHOLDER ---
    # To upgrade this project to ML later, uncomment this block:
    #
    # features = np.array([[avg_dwell, avg_flight]])
    # prediction = ml_model.predict(features) # e.g., IsolationForest outputs -1 for anomaly
    # if prediction == -1:
    #     return {"status": "trigger_lock", "reason": "ML Model flagged anomalous typing behavior."}
    # ------------------------------------

    # Rule-Based Continuous Authentication Engine
    dwell_delta = abs(avg_dwell - OWNER_DWELL_AVG)
    flight_delta = abs(avg_flight - OWNER_FLIGHT_AVG)

    if dwell_delta > THRESHOLD_VARIANCE or flight_delta > THRESHOLD_VARIANCE:
        return {
            "status": "trigger_lock",
            "reason": f"Continuous Authentication Failed. Typing biometrics deviate significantly from owner baseline."
        }

    return {"status": "clear", "reason": "Authentication verified continuously."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)