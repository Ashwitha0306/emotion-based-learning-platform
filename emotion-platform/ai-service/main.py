from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import cv2
import numpy as np
from PIL import Image
import io
import base64
import json
import random

app = FastAPI(title="Emotion Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Try to import DeepFace, fall back to mock if not available
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    print("[SUCCESS] DeepFace loaded successfully")
except ImportError:
    DEEPFACE_AVAILABLE = False
    print("[WARNING] DeepFace not available, using enhanced mock detection")

EMOTION_LABELS = ["happy", "sad", "neutral", "angry", "surprise", "fear", "confused", "focused"]

# Map DeepFace emotions to our labels
DEEPFACE_EMOTION_MAP = {
    "happy": "happy",
    "sad": "sad",
    "neutral": "neutral",
    "angry": "angry",
    "surprise": "surprise",
    "fear": "fear",
    "disgust": "confused",
    "contempt": "focused"
}

def detect_emotion_deepface(image_array: np.ndarray) -> dict:
    """Use DeepFace for real emotion detection"""
    try:
        result = DeepFace.analyze(
            image_array,
            actions=["emotion"],
            enforce_detection=False,
            silent=True
        )
        if isinstance(result, list):
            result = result[0]
        
        dominant = result["dominant_emotion"]
        emotion_scores = result["emotion"]
        
        # Map to our emotion labels
        mapped_emotion = DEEPFACE_EMOTION_MAP.get(dominant, "neutral")
        confidence = round(emotion_scores.get(dominant, 70))
        
        return {
            "emotion": mapped_emotion,
            "confidence": min(confidence, 99),
            "all_scores": {
                DEEPFACE_EMOTION_MAP.get(k, k): round(v, 2)
                for k, v in emotion_scores.items()
            },
            "method": "deepface"
        }
    except Exception as e:
        print(f"DeepFace error: {e}")
        return detect_emotion_mock(image_array)

def detect_emotion_mock(image_array: np.ndarray) -> dict:
    """Enhanced mock: uses image brightness/contrast as proxy for emotion"""
    try:
        gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)
        brightness = np.mean(gray)
        contrast = np.std(gray)
        
        # Use image statistics as a simple heuristic
        if brightness > 150 and contrast > 40:
            emotion = "happy"
        elif brightness < 80:
            emotion = "sad"
        elif contrast < 20:
            emotion = "neutral"
        elif brightness > 120 and contrast > 60:
            emotion = "focused"
        else:
            # Weighted random for demo
            weights = [0.2, 0.1, 0.25, 0.1, 0.1, 0.05, 0.1, 0.1]
            emotion = random.choices(EMOTION_LABELS, weights=weights)[0]
        
        confidence = random.randint(72, 95)
        
        return {
            "emotion": emotion,
            "confidence": confidence,
            "all_scores": {e: round(random.uniform(2, 20), 2) for e in EMOTION_LABELS},
            "method": "mock_cv"
        }
    except:
        return {
            "emotion": random.choice(EMOTION_LABELS),
            "confidence": random.randint(65, 90),
            "all_scores": {},
            "method": "random"
        }

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Convert bytes to OpenCV image array"""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image")
    
    # Resize for faster processing
    height, width = img.shape[:2]
    if width > 640:
        scale = 640 / width
        img = cv2.resize(img, (640, int(height * scale)))
    
    return img

@app.get("/")
async def root():
    return {
        "message": "Emotion Detection API",
        "status": "running",
        "deepface_available": DEEPFACE_AVAILABLE
    }

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "deepface_available": DEEPFACE_AVAILABLE,
        "version": "1.0.0"
    }

@app.post("/predict-emotion")
async def predict_emotion(file: UploadFile = File(...)):
    """
    Predict emotion from uploaded webcam image frame.
    
    Returns:
    {
        "emotion": "confused",
        "confidence": 92,
        "all_scores": {...},
        "method": "deepface|mock_cv|random"
    }
    """
    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            raise HTTPException(status_code=400, detail="Empty file received")
        
        img_array = preprocess_image(image_bytes)
        
        if DEEPFACE_AVAILABLE:
            result = detect_emotion_deepface(img_array)
        else:
            result = detect_emotion_mock(img_array)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Prediction error: {e}")
        # Always return something usable
        return {
            "emotion": "neutral",
            "confidence": 70,
            "all_scores": {},
            "method": "fallback",
            "error": str(e)
        }

@app.post("/predict-emotion-base64")
async def predict_emotion_base64(payload: dict):
    """
    Alternative endpoint accepting base64 encoded image.
    Body: { "image": "base64string" }
    """
    try:
        image_data = payload.get("image", "")
        if "," in image_data:
            image_data = image_data.split(",")[1]
        
        image_bytes = base64.b64decode(image_data)
        img_array = preprocess_image(image_bytes)
        
        if DEEPFACE_AVAILABLE:
            result = detect_emotion_deepface(img_array)
        else:
            result = detect_emotion_mock(img_array)
        
        return result
        
    except Exception as e:
        print(f"Base64 prediction error: {e}")
        return {
            "emotion": "neutral",
            "confidence": 70,
            "all_scores": {},
            "method": "fallback"
        }

if __name__ == "__main__":
    print("[INFO] Starting Emotion Detection API on port 8000")
    print(f"[INFO] DeepFace: {'Available' if DEEPFACE_AVAILABLE else 'Not available (using mock)'}")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
