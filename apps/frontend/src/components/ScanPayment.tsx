import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Send, Keyboard, ScanLine } from 'lucide-react';
import { PaymentPayload } from '../api/paymentApi';
import { DEMO_UPI_QR, parseUpiQrPayload, ParsedUpiQr } from '../utils/parseUpiQr';

interface ScanPaymentProps {
  onSubmit: (data: PaymentPayload) => void;
  loading: boolean;
}

type ScanMode = 'camera' | 'manual';

const ScanPayment: React.FC<ScanPaymentProps> = ({ onSubmit, loading }) => {
  const [mode, setMode] = useState<ScanMode>('camera');
  const [parsed, setParsed] = useState<ParsedUpiQr | null>(null);
  const [manualUpiId, setManualUpiId] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualCurrency, setManualCurrency] = useState('INR');
  const [qrPaste, setQrPaste] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannedRef = useRef(false);

  const applyParsed = (data: ParsedUpiQr) => {
    setParsed(data);
    setManualUpiId(data.upiId);
    setManualAmount(String(data.amount));
    setManualCurrency(data.currency);
  };

  const handleDecode = (text: string) => {
    const result = parseUpiQrPayload(text);
    if (result) {
      applyParsed(result);
      stopCamera();
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch {
        // ignore
      }
    }
    setScanning(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    scannedRef.current = false;
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 8, qrbox: { width: 220, height: 220 } },
        (decoded) => {
          if (!scannedRef.current) {
            scannedRef.current = true;
            handleDecode(decoded);
          }
        },
        () => {},
      );
    } catch {
      setCameraError('Camera unavailable. Use manual entry or paste QR below.');
      setMode('manual');
      setScanning(false);
    }
  };

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [mode]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUpiId.includes('@') || !manualAmount || Number(manualAmount) <= 0) return;
    onSubmit({
      amount: Number(manualAmount),
      currency: manualCurrency,
      txnType: 'UPI',
      upiId: manualUpiId.trim(),
    });
  };

  const handlePayFromScan = () => {
    if (!parsed) return;
    onSubmit({
      amount: parsed.amount,
      currency: parsed.currency,
      txnType: 'UPI',
      upiId: parsed.upiId,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('camera')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 ${
            mode === 'camera' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <ScanLine size={16} /> Scan QR
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 ${
            mode === 'manual' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <Keyboard size={16} /> Enter UPI
        </button>
      </div>

      {mode === 'camera' && (
        <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-square max-h-64 mx-auto">
          <div id="qr-reader" className="w-full h-full" />
          {!scanning && !cameraError && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
              Starting camera…
            </div>
          )}
          <div className="absolute inset-4 border-2 border-white/40 rounded-lg pointer-events-none" />
          <p className="absolute bottom-2 left-0 right-0 text-center text-xs text-white/80">
            Align UPI QR in frame
          </p>
        </div>
      )}

      {cameraError && (
        <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">{cameraError}</p>
      )}

      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500">Paste QR payload</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={qrPaste}
            onChange={(e) => setQrPaste(e.target.value)}
            className="input-field text-sm flex-1"
            placeholder="upi://pay?pa=..."
          />
          <button
            type="button"
            onClick={() => handleDecode(qrPaste)}
            className="px-3 py-2 bg-slate-200 rounded-lg text-sm font-medium"
          >
            Parse
          </button>
        </div>
        <button
          type="button"
          onClick={() => handleDecode(DEMO_UPI_QR)}
          className="text-xs text-primary-600 font-medium"
        >
          Load demo QR (₹500)
        </button>
      </div>

      {parsed && mode === 'camera' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
          <p className="text-sm font-semibold text-emerald-800 flex items-center gap-1">
            <QrCode size={16} /> QR scanned
          </p>
          <p className="text-sm text-slate-700">UPI: {parsed.upiId}</p>
          <p className="text-sm text-slate-700">
            Amount: {parsed.amount} {parsed.currency}
          </p>
          <button
            type="button"
            onClick={handlePayFromScan}
            disabled={loading}
            className="btn-primary w-full"
          >
            <Send size={18} /> Pay Now
          </button>
        </div>
      )}

      {mode === 'manual' && (
        <form onSubmit={handleManualSubmit} className="space-y-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">UPI ID</label>
            <input
              type="text"
              value={manualUpiId}
              onChange={(e) => setManualUpiId(e.target.value)}
              className="input-field"
              placeholder="merchant@upi"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
              <input
                type="number"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                className="input-field"
                placeholder="500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
              <select
                value={manualCurrency}
                onChange={(e) => setManualCurrency(e.target.value)}
                className="input-field"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Send size={18} /> Pay via UPI
          </button>
        </form>
      )}
    </div>
  );
};

export default ScanPayment;
