export type EvidenceType = 'DIGITAL_TRACE' | 'CONTENT' | 'TEMPORAL' | 'BEHAVIORAL';

export interface Link {
  targetEvidenceId: string;
  strength: number; // 0-1 confidence
  conflict?: boolean;
}

export interface Evidence {
  id: string;
  type: EvidenceType;
  title: string;
  description: string;
  source: string;
  confidence?: number; // 0-1
  tags?: string[];
  foundAt?: number; // timestamp
  linkedEvidenceIds?: Link[];
  metadata?: Record<string, any>;
  isKeyEvidence?: boolean;
}

export interface EvidenceBoard {
  evidence: Map<string, Evidence>;
  links: Map<string, Link[]>;
}
