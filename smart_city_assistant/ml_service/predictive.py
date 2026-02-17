# ml_service/predictive.py
import random
def predict_hotspots():
    hotspots = []
    for _ in range(5):
        hotspots.append({
            "lat": 19.0 + random.random()*0.5,
            "lng": 72.7 + random.random()*0.5,
            "score": round(random.random(), 2)
        })
    return hotspots
