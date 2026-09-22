export type UserRole = 'field_patrol' | 'commander';

export type GaitMode = 'trot' | 'crawl';

export type ViewportMode = 'combined' | 'thermal' | 'visual';

export type ThreatCategory = 'EXPLOSIVE_DEVICE' | 'NARCOTICS_CONTRABAND' | 'CLEAR';

export type DispatchTarget = 'BDDS_SQUAD' | 'NCB_INVESTIGATION' | 'RPF_LOCAL_PATROL';

export interface TelemetryData {
  robotStatus: string;
  batteryLogic: number; // 0..1
  batteryMotor: number; // 0..1
  runtimeRemaining: string;
  isTunnelOfflineMode: boolean;
  chassisClearanceCm: number;
  currentGait: GaitMode;
  currentViewport: ViewportMode;
  isEmergencyStopped: boolean;
  role: UserRole;
  officerBadgeId: string;
  deviceId: string;
  lidarDistanceM: number;
  lidarPitchDeg: number;
  lidarRollDeg: number;
  lidarClearanceM: number;
}

export interface ThreatData {
  category: ThreatCategory;
  dispatchTarget: DispatchTarget;
  threatCode: string; // e.g. "CODE RED: IMMINENT DETONATION HAZARD" vs "CODE AMBER: CONTRABAND CONCEALMENT"
  codeClass: string; // "EXPLOSIVE HAZARD — CLASS 1.1" vs "NARCOTICS CONTRABAND — SCHEDULE I"
  visualConfidence: number; // 0..1
  visualTargetClassification: string;
  visualContourDescription: string;
  currentBogieId: string;
  thermalDeltaC: number;
  peakSpotTempC: number;
  baselineTempC: number;
  thermalGradientCheck: string;
  gasConcentrationPpm: number;
  chemicalFingerprintType: string;
  chemicalFingerprintDetails: string;
  escalationProtocol: string;
}

export interface EvidenceRecord {
  incidentId: string;
  deviceId: string;
  officerBadgeId: string;
  timestamp: string;
  bogieId: string;
  threatCategory: ThreatCategory;
  dispatchTarget: DispatchTarget;
  threatScore: number;
  classification: string;
  thermalDelta: number;
  gasPpm: number;
  chemicalSignature: string;
  visualContour: string;
  sha256Signature: string;
  isSynced: boolean;
}
