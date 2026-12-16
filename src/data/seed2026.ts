import { ConcreteGrade, ConcreteType } from '../types/qc';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const DEFAULT_MONTHLY_ABSTRACT = [
  1029.0, 916.5, 577.0, 629.0, 220.5, 1574.0,
  621.0, 704.5, 396.0, 395.5, 300.0, 0,
];

export const MATERIAL_FOLDERS = [
  { name: 'Red Brick', tests: 7, spec: 'IS 1077' },
  { name: 'AAC Blocks', tests: 5, spec: 'IS 2185' },
  { name: 'RMC Concrete (M25)', tests: 6, spec: 'IS 456 / 4926' },
  { name: 'TMT Steel (Fe500)', tests: 6, spec: 'IS 1786' },
  { name: 'Cement (OPC/PPC)', tests: 5, spec: 'IS 269 / 1489' },
  { name: 'River / M-Sand', tests: 5, spec: 'IS 383' },
  { name: 'Coarse Aggregates', tests: 5, spec: 'IS 383' },
  { name: 'Waterproofing', tests: 5, spec: 'IS 2645' },
  { name: 'Tiles & Granite', tests: 5, spec: 'IS 15622' },
  { name: 'MEP Materials', tests: 5, spec: 'IS / Project Spec' },
] as const;

export const CONCRETE_GRADES: ConcreteGrade[] = ['M-10', 'M-20', 'M-20 SC', 'M-25', 'M-25 WPC'];

export const QC_STAGES = [
  'Excavation & Footing',
  'Plinth & Columns',
  'GF Roof Slab',
  'FF Roof Slab',
  'Head Room / Pitched Roof',
  'Brickwork & Plastering',
  'Waterproofing & Finishing',
] as const;

export const QC_TRADES = [
  'Civil & RCC',
  'Masonry & Plaster',
  'Waterproofing',
  'MEP & Electrical',
  'Finishing & Painting',
] as const;

export interface SeedPourCard {
  id: string;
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

export const INITIAL_POUR_CARDS: SeedPourCard[] = [
  { id: 'pc-1', pcNo: 1, date: '2026-12-01', villa: 'V-51', structure: 'Head Room Columns', type: 'RCC', grade: 'M-25', qty: 1.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-2', pcNo: 2, date: '2026-12-01', villa: 'V-53', structure: 'Head Room Columns', type: 'RCC', grade: 'M-25', qty: 1.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-3', pcNo: 3, date: '2026-12-01', villa: 'V-50&51', structure: 'Compound Wall Footing', type: 'PCC', grade: 'M-10', qty: 2.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-4', pcNo: 4, date: '2026-12-01', villa: 'V-50&55', structure: 'Compound Wall Footing', type: 'PCC', grade: 'M-10', qty: 2.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-5', pcNo: 5, date: '2026-12-03', villa: 'V-01', structure: 'North Side Compound Wall Pedestals', type: 'RCC', grade: 'M-25', qty: 0.3, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-6', pcNo: 6, date: '2026-12-03', villa: 'V-28&29', structure: 'Compound Wall Columns', type: 'RCC', grade: 'M-25', qty: 0.7, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-7', pcNo: 7, date: '2026-12-03', villa: 'V-22', structure: 'Compound Wall Footings 1No', type: 'RCC', grade: 'M-25', qty: 0.3, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-8', pcNo: 8, date: '2026-12-03', villa: 'V-20', structure: 'Entrance Steps PCC', type: 'PCC', grade: 'M-25', qty: 1.7, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-9', pcNo: 9, date: '2026-12-03', villa: 'V-50', structure: 'Compound Wall Footing', type: 'RCC', grade: 'M-25', qty: 5.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-10', pcNo: 10, date: '2026-12-04', villa: 'V-54', structure: 'Pitched Roof', type: 'RCC', grade: 'M-25 WPC', qty: 22.5, contractor: 'CONNECT', remarks: '', verified: true, verifies: 3 },
  { id: 'pc-11', pcNo: 11, date: '2026-12-04', villa: 'V-09', structure: 'Gazebo PCC', type: 'PCC', grade: 'M-25 WPC', qty: 0.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-12', pcNo: 12, date: '2026-12-05', villa: 'V-21&22', structure: 'Compound Wall Footing PCC', type: 'PCC', grade: 'M-10', qty: 1.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-13', pcNo: 13, date: '2026-12-05', villa: 'V-08', structure: 'Gazebo Footings PCC', type: 'PCC', grade: 'M-10', qty: 0.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-14', pcNo: 14, date: '2026-12-05', villa: 'V-33', structure: 'Toilets PCC', type: 'PCC', grade: 'M-10', qty: 0.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-15', pcNo: 15, date: '2026-12-05', villa: 'V-07', structure: 'Sitout Steps', type: 'PCC', grade: 'M-10', qty: 1.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-16', pcNo: 16, date: '2026-12-05', villa: 'V-16&30', structure: 'North Side Compound Wall Footings', type: 'PCC', grade: 'M-10', qty: 3.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-17', pcNo: 17, date: '2026-12-05', villa: 'V-22&23', structure: 'Compound Wall Pedestals', type: 'RCC', grade: 'M-25', qty: 1.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-18', pcNo: 18, date: '2026-12-05', villa: 'V-19&27', structure: 'Compound Wall Footings', type: 'RCC', grade: 'M-25', qty: 2.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-19', pcNo: 19, date: '2026-12-05', villa: 'V-22&24', structure: 'Compound Wall Footings', type: 'RCC', grade: 'M-25', qty: 0.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-20', pcNo: 20, date: '2026-12-07', villa: 'V-50&56', structure: 'Compound Wall Pedestals', type: 'RCC', grade: 'M-25', qty: 1.2, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-21', pcNo: 21, date: '2026-12-07', villa: 'V-20&26', structure: 'Compound Wall Footings', type: 'RCC', grade: 'M-25', qty: 1.8, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-22', pcNo: 22, date: '2026-12-08', villa: 'V-08', structure: 'Gazebo Footings RCC', type: 'RCC', grade: 'M-25', qty: 3.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-23', pcNo: 23, date: '2026-12-08', villa: 'V-21&22', structure: 'Compound Wall Footings', type: 'RCC', grade: 'M-25', qty: 3.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-24', pcNo: 24, date: '2026-12-09', villa: 'V-46', structure: 'Pitched Roof', type: 'RCC', grade: 'M-25 WPC', qty: 22.0, contractor: 'CONNECT', remarks: '', verified: true, verifies: 2 },
  { id: 'pc-25', pcNo: 25, date: '2026-12-09', villa: 'V-53', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-26', pcNo: 26, date: '2026-12-09', villa: 'V-20', structure: 'Backside Compound Wall Footings', type: 'RCC', grade: 'M-25', qty: 1.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-27', pcNo: 27, date: '2026-12-10', villa: 'V-24&25', structure: 'Middle Compound Wall 6 Footings', type: 'RCC', grade: 'M-25', qty: 2.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-28', pcNo: 28, date: '2026-12-10', villa: 'V-19&20', structure: 'Backside Pedestals', type: 'RCC', grade: 'M-25', qty: 1.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-29', pcNo: 29, date: '2026-12-10', villa: 'V-18&19', structure: 'Compound Wall Plinth Beam', type: 'RCC', grade: 'M-25', qty: 5.5, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-30', pcNo: 30, date: '2026-12-10', villa: 'V-50', structure: 'Compound Wall Plinth Beam PCC', type: 'PCC', grade: 'M-25', qty: 2.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-31', pcNo: 31, date: '2026-12-10', villa: 'V-09', structure: 'Gazebo Footing', type: 'RCC', grade: 'M-25', qty: 2.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 0 },
  { id: 'pc-32', pcNo: 32, date: '2026-12-12', villa: 'V-45', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-33', pcNo: 33, date: '2026-12-12', villa: 'V-46', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-34', pcNo: 34, date: '2026-12-12', villa: 'V-47', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-35', pcNo: 35, date: '2026-12-12', villa: 'V-48', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: false, verifies: 1 },
  { id: 'pc-36', pcNo: 36, date: '2026-12-12', villa: 'V-51', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: true, verifies: 2 },
  { id: 'pc-37', pcNo: 37, date: '2026-12-12', villa: 'V-54', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: true, verifies: 2 },
  { id: 'pc-38', pcNo: 38, date: '2026-12-12', villa: 'V-55', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: true, verifies: 2 },
  { id: 'pc-39', pcNo: 39, date: '2026-12-12', villa: 'V-56', structure: 'Head Room Slab', type: 'RCC', grade: 'M-25', qty: 6.0, contractor: 'CONNECT', remarks: '', verified: true, verifies: 2 },
];
