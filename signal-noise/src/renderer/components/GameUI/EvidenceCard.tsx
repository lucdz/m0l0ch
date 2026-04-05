import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Evidence } from '../../types/Evidence';
import { selectEvidence } from '../../store/evidenceSlice';
import { AppDispatch } from '../../store/store';

interface EvidenceCardProps {
  evidence: Evidence;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({ evidence }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    dispatch(selectEvidence(evidence.id));
    setIsExpanded(!isExpanded);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'DIGITAL_TRACE':
        return '◆';
      case 'CONTENT':
        return '◈';
      case 'TEMPORAL':
        return '◊';
      case 'BEHAVIORAL':
        return '◉';
      default:
        return '●';
    }
  };

  return (
    <div className="evidence-card" onClick={handleClick}>
      <div className="evidence-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span className="evidence-card-type">{getTypeIcon(evidence.type)}</span>
          <span className="evidence-card-type">{evidence.type}</span>
        </div>
        {evidence.isKeyEvidence && <span style={{ color: '#ffaa00' }}>★</span>}
      </div>
      <div className="evidence-card-title">{evidence.title}</div>
      <div className="evidence-card-source">{evidence.source}</div>

      {isExpanded && (
        <div style={{ marginTop: '8px', fontSize: '10px', color: '#999' }}>
          <p>{evidence.description}</p>
          {evidence.confidence !== undefined && (
            <p>Confidence: {Math.round(evidence.confidence * 100)}%</p>
          )}
          {evidence.foundAt && (
            <p>
              Found:{' '}
              {new Date(evidence.foundAt).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
