# ml_service/image_model.py
import random
try:
    import torch
    import torchvision.transforms as T
    from PIL import Image
    from torchvision.models import mobilenet_v3_small, MobileNet_V3_Small_Weights
    TORCH_OK = True
except Exception:
    TORCH_OK = False

LABELS = ["pothole", "garbage", "light"]
SEVERITIES = ["Minor", "Moderate", "Critical"]

if TORCH_OK:
    model = mobilenet_v3_small(weights=MobileNet_V3_Small_Weights.DEFAULT)
    model.eval()

    transform = T.Compose([
        T.Resize((224,224)),
        T.ToTensor(),
        T.Normalize(mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225])
    ])

def classify_issue(imageBase64: str | None, text: str = ""):
    if TORCH_OK:
        try:
            # TODO: decode base64 -> PIL.Image, then apply transform and model
            pass
        except Exception as e:
            print("Model inference failed, falling back:", e)
    return random.choice(LABELS), random.choice(SEVERITIES)
