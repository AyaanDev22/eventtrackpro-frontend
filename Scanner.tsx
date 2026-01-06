import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  QrCode, CheckCircle2, XCircle, Camera, CameraOff, Keyboard, ChevronRight, Scan, Loader2
} from 'lucide-react';

interface Attendee {
  id: string;
  name: string;
  email: string;
}

export default function Scanner() {
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; data?: Attendee } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [isManualMode, setIsManualMode] = useState(false);
  const [manualId, setManualId] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const lastScannedId = useRef<string>('');

  useEffect(() => {
    Html5Qrcode.getCameras()
      .then(devices => {
        if (devices.length > 0) {
          setCameras(devices.map((d, i) => ({ id: d.id, label: d.label || `Camera ${i + 1}` })));
          setSelectedCameraId(devices[0].id);
        } else setError('No cameras found on this device.');
      })
      .catch(() => setError('Camera permission denied or unavailable.'));

    return () => stopScanner();
  }, []);

  const startScanner = async () => {
    if (!selectedCameraId) return;
    setError(null);

    try {
      const html5QrCode = new Html5Qrcode('reader');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        selectedCameraId,
        { fps: 20, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
        (decodedText) => handleProcessEntry(decodedText),
        () => {}
      );

      setIsCameraActive(true);
    } catch {
      setError('Could not start camera. Please ensure permissions are granted.');
      setIsCameraActive(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try { await html5QrCodeRef.current.stop(); } catch {}
      setIsCameraActive(false);
    }
  };

const handleProcessEntry = async (decodedText: string, isManual = false) => {
  if (isProcessing || (!isManual && decodedText === lastScannedId.current)) return;

  setIsProcessing(true);
  if (!isManual) lastScannedId.current = decodedText;

  const regId = decodedText.includes(':') ? decodedText.split(':')[1] : decodedText;

  try {
    const res = await fetch('https://eventtrackpro-xi.vercel.app/attendance_mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        registrationId: regId,      // backend expects this
        qrCodeData: decodedText     // backend now requires this
      })
    });

    const data = await res.json();

    if (data.success) {
      setScanResult({ success: true, message: data.message, data: data.attendee });
    } else {
      setScanResult({ success: false, message: data.message });
    }
  } catch (err) {
    console.error(err);
    setScanResult({ success: false, message: 'Backend error. Try again.' });
  }

  setTimeout(() => {
    setScanResult(null);
    setIsProcessing(false);
    if (!isManual) lastScannedId.current = '';
  }, isManual ? 5000 : 3000);
};

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;

    handleProcessEntry(manualId.trim(), true);
    setManualId('');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
          <QrCode size={24} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Attendance Scanner</h1>
        <p className="text-slate-500">Fast, secure check-ins for your attendees.</p>
      </div>

      {/* Mode Switch */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
        <button onClick={() => { setIsManualMode(false); stopScanner(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${!isManualMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <Camera size={18} /> Camera Scan
        </button>
        <button onClick={() => { setIsManualMode(true); stopScanner(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${isManualMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <Keyboard size={18} /> Manual Entry
        </button>
      </div>

      <div className="relative">
        {!isManualMode ? (
          <div className="space-y-6">
            <div className="relative aspect-square bg-slate-950 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white group">
              <div id="reader" className="w-full h-full [&>video]:object-cover [&>video]:w-full [&>video]:h-full"></div>

              {!isCameraActive && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center p-8 bg-slate-900/90 backdrop-blur-md">
                  <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400 mb-6 border border-indigo-500/20">
                    <CameraOff size={40} />
                  </div>
                  {error && <p className="text-red-400 text-sm font-semibold mb-6">{error}</p>}
                  <select value={selectedCameraId} onChange={(e) => setSelectedCameraId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-center mb-4">
                    {cameras.map(cam => <option key={cam.id} value={cam.id}>{cam.label}</option>)}
                  </select>
                  <button onClick={startScanner} disabled={cameras.length === 0}
                    className="bg-indigo-600 text-white py-3 px-3 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    <Scan size={20} /> Initialize Scanner
                  </button>
                </div>
              )}

              {isCameraActive && !scanResult && !isProcessing && (
                <button onClick={stopScanner} className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-red-500/20 hover:bg-red-500 text-white px-6 py-3 rounded-2xl text-xs font-bold border border-white/20 uppercase tracking-widest shadow-lg">Disable Camera</button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl">
            <h2 className="text-xl font-bold mb-6 text-slate-800">Manual Check-in</h2>
            <form onSubmit={handleManualSubmit} className="space-y-6">
              <input type="text" placeholder="e.g. reg_xyz123" className="w-full pl-6 pr-16 py-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-lg shadow-inner"
                value={manualId} onChange={(e) => setManualId(e.target.value)} />
            <button 
                    type="submit"
                    className="absolute right-12 top-1/2 -translate-y-1/2 w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                  >
                    <ChevronRight size={28} />
                  </button>
            </form>
          </div>
        )}

        {/* Overlay */}
        {scanResult && (
          <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-8 text-center rounded-[3rem] ${scanResult.success ? 'bg-emerald-600/95' : 'bg-red-600/95'} backdrop-blur-md text-white shadow-2xl`}>
            {scanResult.success ? (
              <>
                <div className="w-28 h-28 bg-white/20 rounded-full flex items-center justify-center mb-8"><CheckCircle2 size={72} /></div>
                <h2 className="text-4xl font-extrabold mb-3 tracking-tight">Verified</h2>
                <p className="text-2xl font-bold">{scanResult.data?.name}</p>
                <p className="text-emerald-100 font-medium bg-emerald-700/30 px-4 py-1.5 rounded-full inline-block">{scanResult.data?.email}</p>
              </>
            ) : (
              <>
                <div className="w-28 h-28 bg-white/20 rounded-full flex items-center justify-center mb-8"><XCircle size={72} /></div>
                <h2 className="text-4xl font-extrabold mb-4 tracking-tight">Rejected</h2>
                <p className="text-lg font-bold">{scanResult.message}</p>
              </>
            )}
          </div>
        )}

        {isProcessing && !scanResult && (
          <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-indigo-600/95 backdrop-blur-sm rounded-[3rem] text-white">
            <div className="w-20 h-20 border-4 border-white/30 border-t-white rounded-full animate-spin mb-8 relative">
              <Loader2 className="absolute inset-0 m-auto animate-pulse" size={32} />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">Attendance marked</h2>
            <p className="text-indigo-200 mt-2 font-medium">Checking credentials...</p>
          </div>
        )}
      </div>
    </div>
  );
}
