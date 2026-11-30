import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QRCodeProps {
  value: string;
  size?: number;
  title?: string;
}

/**
 * Standards-compliant ISO/IEC 18004 QR code renderer powered by qrcode.react.
 * Generates an authentic scannable QR code that any normal phone camera,
 * Google Lens, or scanner app can instantly read.
 */
export const QRCode: React.FC<QRCodeProps> = ({ value, size = 180, title = 'BolSauda Deal QR' }) => {
  return (
    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 inline-flex flex-col items-center justify-center">
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        includeMargin={false}
        title={title}
        aria-label={title}
        fgColor="#0F172A"
        bgColor="#FFFFFF"
      />
    </div>
  );
};
