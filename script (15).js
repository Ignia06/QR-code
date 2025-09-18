import { useState, useRef, useCallback } from 'react';
import useUpload from '@/utils/useUpload';

export default function HomePage() {
  const [step, setStep] = useState('cookie'); // cookie, photo, camera, debrief
  const [cookiesAccepted, setCookiesAccepted] = useState(false);
  const [photoTaken, setPhotoTaken] = useState(false);
  const [upload, { loading }] = useUpload();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const handleAcceptCookies = () => {
    setCookiesAccepted(true);
    setStep('photo');
  };

  const handleRejectCookies = () => {
    setStep('debrief');
  };

  const handleConsentPhoto = async () => {
    setStep('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setStep('debrief');
    }
  };

  const handleDeclinePhoto = () => {
    setStep('debrief');
  };

  const takePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    // Convert to blob and upload
    canvas.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
        const result = await upload({ file });
        
        if (!result.error) {
          setPhotoTaken(true);
          // Stop camera stream
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
          }
          setStep('debrief');
        }
      }
    }, 'image/jpeg', 0.8);
  }, [upload]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setStep('debrief');
  };

  if (step === 'cookie') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Cookie Consent</h2>
          <p className="text-gray-700 mb-6">
            This site is part of a controlled security study. We use cookies to record if you scanned this QR code. Do you accept cookies?
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleAcceptCookies}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Accept Cookies
            </button>
            <button
              onClick={handleRejectCookies}
              className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              Reject
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'photo') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Photo Consent</h2>
          <p className="text-gray-700 mb-6">
            We want to take a single photo as part of this awareness study. The photo will be stored anonymously, will only be used for aggregate analysis, and will be deleted after 30 days. You may refuse — nothing will happen if you decline. Do you consent to have your photo taken?

</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleConsentPhoto}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              I Consent & Proceed to Camera
            </button>
            <button
              onClick={handleDeclinePhoto}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              No, I Decline
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'camera') {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-center text-gray-900">Take Photo</h2>
          
          <div className="relative mb-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-lg"
              style={{ transform: 'scaleX(-1)' }}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={takePhoto}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Taking Photo...' : 'Take Photo'}
            </button>
            <button
              onClick={stopCamera}
              className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  if (step === 'debrief') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Study Complete</h2>
          <p className="text-gray-700 mb-6">
            Thank you. This was a controlled test for our QR phishing awareness project. No personal credentials were requested. If you want your data deleted, email: example@domain.com.
          </p>
          <div className="text-sm text-gray-500">
            {cookiesAccepted && <p>✓ Cookies accepted</p>}
            {photoTaken && <p>✓ Photo submitted</p>}
          </div>
        </div>
      </div>
    );
  }

  return null;
}