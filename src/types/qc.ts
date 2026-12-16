export type ConcreteType = 'RCC' | 'PCC';
export type ConcreteGrade = 'M-10' | 'M-20' | 'M-20 SC' | 'M-25' | 'M-25 WPC';
export type CubeGrade = 'M-20' | 'M-25' | 'M-25 WPC' | 'M-30';
export type NcrType = 'Snag' | 'NCR' | 'Debit Note';
export type NcrStatus = 'Open' | 'Rectified' | 'Closed';
export type MaterialResult = 'PASS' | 'FAIL';
export type CubeCuring = 'In Curing Tank' | '7-Day Tested' | '28-Day Completed';
export type CubeResult = 'PASS' | 'PENDING' | 'FAIL';

export type NavTab = 'home' | 'qc' | 'materials' | 'feed' | 'villas' | 'output';
export type QcSubTab = 'checkings' | 'rect' | 'tbt' | 'cubes';

export interface WorkspaceDoc {
  id: string;
  ownerId: string;
  projectName: string;
  seeded: boolean;
  monthlyAbstract: number[];
}

export interface WorkspaceMember {
  id: string;
  uid: string;
  displayName: string;
  role: 'engineer' | 'manager';
  addedBy: string;
}

export interface PourCard {
  id: string;
  workspaceId: string;
  authorId: string;
  pcNo: number;
  date: string;
  villa: string;
  structure: string;
  type: ConcreteType;
  grade: ConcreteGrade;
  qty: number;
  contractor: string;
  remarks: string;
  verified: boolean;
  verifies: number;
}

export interface QcEntry {
  id: string;
  workspaceId: string;
  authorId: string;
  date: string;
  villa: string;
  stage: string;
  trade: string;
  contractor: string;
  desc: string;
  checkings: number;
  clRaised: number;
  clDone: number;
  rectRaised: number;
  rectDone: number;
  snagsRaised: number;
  snagsClosed: number;
}

export interface NcrItem {
  id: string;
  workspaceId: string;
  authorId: string;
  date: string;
  villa: string;
  type: NcrType;
  status: NcrStatus;
  debit: number;
  contractor: string;
  desc: string;
}

export interface MaterialLot {
  id: string;
  workspaceId: string;
  authorId: string;
  date: string;
  challan: string;
  folder: string;
  qty: string;
  desc: string;
  supplier: string;
  result: MaterialResult;
  note: string;
}

export interface TbtMeeting {
  id: string;
  workspaceId: string;
  authorId: string;
  date: string;
  location: string;
  topic: string;
  conductor: string;
  agency: string;
  count: number;
  notes: string;
}

export interface CubeTest {
  id: string;
  workspaceId: string;
  authorId: string;
  date: string;
  villa: string;
  grade: CubeGrade;
  d7: string;
  d28: string;
  curing: CubeCuring;
  result: CubeResult;
}

export interface QcAggregates {
  checkings: number;
  clRaised: number;
  clDone: number;
  clPct: number;
  rectRaised: number;
  rectDone: number;
  rectPct: number;
  snagsRaised: number;
  snagsClosed: number;
  matTotal: number;
  matPass: number;
  matFail: number;
  matPct: number;
  totalDebit: number;
}

export const SCHEMA_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  DATE_REGEX: /^\d{4}-\d{2}-\d{2}$/,
  VILLA_MAX: 40,
  STRUCTURE_MAX: 120,
  CONTRACTOR_MAX: 60,
  REMARKS_MAX: 300,
  DESC_MAX: 200,
  NCR_DESC_MAX: 300,
  CHALLAN_MAX: 60,
  QTY_STR_MAX: 50,
  MAT_DESC_MAX: 120,
  SUPPLIER_MAX: 80,
  NOTE_MAX: 240,
  LOCATION_MAX: 80,
  TOPIC_MAX: 120,
  CONDUCTOR_MAX: 60,
  TBT_NOTES_MAX: 300,
  MPA_MAX: 16,
} as const;
