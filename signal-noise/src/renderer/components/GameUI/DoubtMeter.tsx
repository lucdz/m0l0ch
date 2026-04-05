import React from 'react';

interface DoubtMeterProps {
  value: number; // 0-100
}

export const DoubtMeter: React.FC<DoubtMeterProps> = ({ value }) => {
  const clamp = Math.max(0, Math.min(100, value));

  return (
    <div className="doubt-meter">
      <div className="doubt-meter-bar-bg">
        <div
          className="doubt-meter-bar-fill"
          style={{ width: `${clamp}%` }}
        />
      </div>
      <div className="doubt-meter-value">{clamp}%</div>
    </div>
  );
};
