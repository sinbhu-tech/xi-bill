import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode'; // Import the qrcode library

interface QRCodeDisplayProps {
  value: string; // The string to encode in the QR code (e.g., barcode UUID)
  size?: number; // Size of the QR code in pixels
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ value, size = 128 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, { width: size, height: size }, (error) => {
        if (error) console.error('Error generating QR code:', error);
      });
    }
  }, [value, size]);

  return <canvas ref={canvasRef} />;
};

export default QRCodeDisplay;