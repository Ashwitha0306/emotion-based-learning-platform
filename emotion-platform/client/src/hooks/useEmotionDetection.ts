import { useState, useRef, useCallback, useEffect } from 'react';
import { predictEmotion, predictEmotionBase64 } from '../lib/api';
import { EmotionResult } from '../types';

export const useEmotionDetection = (intervalMs = 5000) => {
  const [emotion, setEmotion] = useState<EmotionResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<EmotionResult[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const captureFrame = useCallback(async (): Promise<EmotionResult | null> => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;

    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, 320, 240);

    try {
      // Try blob upload first
      const blob = await new Promise<Blob | null>(resolve => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8);
      });

      let result: EmotionResult;
      if (blob) {
        result = await predictEmotion(blob);
      } else {
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        result = await predictEmotionBase64(base64);
      }

      setEmotion(result);
      setHistory(prev => [result, ...prev].slice(0, 20));
      setError(null);
      return result;
    } catch (err: any) {
      const errMsg = err.message || 'Detection failed';
      // If AI service not running, use mock
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        const mock = getMockEmotion();
        setEmotion(mock);
        setHistory(prev => [mock, ...prev].slice(0, 20));
        setError('AI service offline — using demo mode');
        return mock;
      }
      setError(errMsg);
      return null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setError(null);
    } catch (err: any) {
      setError('Camera access denied. Please allow camera permissions.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsDetecting(false);
  }, []);

  const startDetection = useCallback(async () => {
    await startCamera();
    setIsDetecting(true);
    // Initial detection after camera is ready
    setTimeout(() => captureFrame(), 1500);
    intervalRef.current = setInterval(captureFrame, intervalMs);
  }, [startCamera, captureFrame, intervalMs]);

  const stopDetection = useCallback(() => {
    stopCamera();
  }, [stopCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return {
    emotion,
    isDetecting,
    error,
    history,
    videoRef,
    canvasRef,
    startDetection,
    stopDetection,
    captureFrame,
  };
};

const EMOTIONS = ['happy', 'sad', 'neutral', 'angry', 'surprise', 'fear', 'confused', 'focused'];
const WEIGHTS =  [0.20,   0.08,  0.25,     0.07,    0.10,      0.05,   0.15,      0.10];

function getMockEmotion(): EmotionResult {
  let r = Math.random(), cumulative = 0;
  let emotion = 'neutral';
  for (let i = 0; i < EMOTIONS.length; i++) {
    cumulative += WEIGHTS[i];
    if (r <= cumulative) { emotion = EMOTIONS[i]; break; }
  }
  return { emotion, confidence: Math.floor(70 + Math.random() * 28), method: 'demo' };
}
