import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n';

interface AudioVisualizerProps {
  isActive: boolean;
  color?: string; // 'blue' | 'emerald' | 'amber'
  speakerName?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isActive,
  color = 'emerald',
  speakerName
}) => {
  const { t } = useLanguage();
  const [waveHeights, setWaveHeights] = useState<number[]>([40, 75, 95, 60, 100, 70, 85, 45, 90, 65, 35, 80, 50]);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setWaveHeights(
        Array.from({ length: 13 }, () => Math.floor(Math.random() * 70) + 30)
      );
    }, 120);
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isActive) return null;

  const barColor = color === 'blue' ? 'bg-blue-500' : color === 'amber' ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="flex flex-col items-center justify-center py-2.5 animate-fadeIn bg-white/60 backdrop-blur-sm rounded-2xl px-4 border border-slate-200/60 shadow-xs my-2">
      <div className="flex items-center gap-1.5 h-12 px-2">
        {waveHeights.map((height, idx) => (
          <div
            key={idx}
            className={`w-1.5 rounded-full ${barColor} transition-all duration-120`}
            style={{
              height: `${Math.max(12, height)}%`,
            }}
          />
        ))}
      </div>
      {speakerName && (
        <span className="text-[11px] font-extrabold tracking-wider text-slate-700 mt-1 uppercase flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          {t('alerts.speakingNow', { name: speakerName })}
        </span>
      )}
    </div>
  );
};

