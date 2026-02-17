# ml_service/app.py
from fastapi import FastAPI
from pydantic import BaseModel
from image_model import classify_issue
from nlu_model import detect_intent
from predictive import predict_hotspots

app = FastAPI(title="Smart City ML Service")

class InputData(BaseModel):
    description: str = ""
    imageBase64: str | None = None

@app.post("/classify")
async def classify(data: InputData):
    """
    Returns: { category: 'pothole'|'garbage'|'light', severity: 'Minor'|'Moderate'|'Critical' }
    """
    cat, sev = classify_issue(data.imageBase64, data.description)
    return {"category": cat, "severity": sev}

@app.post("/nlu")
async def nlu(data: InputData):
    """
    Returns intent label and optional slots
    """
    intent = detect_intent(data.description)
    return {"intent": intent}

@app.post("/predict_hotspots")
async def predict(data: dict):
    """
    Predict hotspots given historical summary or region polygon (demo scaffold)
    """
    res = predict_hotspots()
    return {"hotspots": res}
