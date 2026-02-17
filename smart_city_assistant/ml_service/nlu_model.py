# ml_service/nlu_model.py
try:
    from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
    HF_OK = True
except Exception:
    HF_OK = False

INTENTS = ["Report_Issue", "Track_Status", "Schedule_Info", "Feedback", "General_Query"]

def detect_intent(text: str):
    t = (text or "").lower()
    if HF_OK:
        pass
    if any(w in t for w in ["report", "broken", "pothole", "leak", "garbage", "light"]):
        return "Report_Issue"
    if any(w in t for w in ["status", "track", "ticket", "update"]):
        return "Track_Status"
    if "schedule" in t:
        return "Schedule_Info"
    if "feedback" in t or "thanks" in t:
        return "Feedback"
    return "General_Query"
