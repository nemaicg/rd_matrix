export type AppView =
  | 'showcase'
  | 'dashboard'
  | 'workbench'
  | 'registry'
  | 'heat-detail'
  | 'test-request'
  | 'pilot-melt'
  | 'analytics'
  | 'architecture';

export type MisSource = 'TSJ' | 'TSK' | 'TSM' | 'RND';

export type HeatStatus = 'complete' | 'in-progress';

export interface ChemistryField {
  label: string;
  value: string;
}

export interface TestRecordItem {
  id: string;
  category: 'characterization' | 'performance';
  methodKey?: string;
  stageKey?: string;
  title: string;
  subtitle: string;
  sampleId: string;
  stage: string;
  result: string;
  researcher: string;
  date: string;
  status: 'REPORT ATTACHED' | 'IN PROGRESS' | 'QUEUED';
  isRepeat?: boolean;
  justification?: string;
  externalInstitution?: string;
  externalRef?: string;
  cchpCaseId?: string;
  gpmsProjectId?: string;
}

export interface SampleRecord {
  id: string;
  title: string;
  description: string;
  isCchp?: boolean;
}

export interface SharedProjectLink {
  id: string;
  projectId: string;
  title: string;
  researcher: string;
  scope: string;
  linkedDate: string;
}

export interface ArchiveDataset {
  id: string;
  filename: string;
  formatLabel: string;
  linkedTest: string;
  sizeLabel: string;
  retention: string;
  state: 'ONLINE · READY' | 'COMPRESSED · STAGE' | 'STAGED FOR ANALYSIS';
  stageable?: boolean;
}

export interface HeatRecord {
  id: string;
  mis: MisSource;
  grade: string;
  program: string;
  fullTitle: string;
  subtitle: string;
  plant: string;
  caster?: string;
  coilId?: string;
  castDate: string;
  status: HeatStatus;
  linkedSampleCount: number;
  completedTests: number;
  totalTests: number;
  searchTokens: string;
  chemistry: ChemistryField[];
  tests: TestRecordItem[];
  samples: SampleRecord[];
  sharedProjects: SharedProjectLink[];
  archives: ArchiveDataset[];
  objective?: string;
  furnace?: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  group: string;
  load: number;
  testsMo: number;
  avgTime: string;
  queue: string;
}

export interface SamplePipelineRow {
  id: string;
  sample: string;
  heatId: string;
  heatLabel: string;
  stage: string;
  equip: string;
  tat: string;
  status: 'IN PROGRESS' | 'QUEUED' | 'COMPLETED' | 'EXTERNAL LAB';
  group: string;
}

export interface WorkbenchItem {
  id: string;
  type: 'prep' | 'test' | 'repeat';
  gpms: string;
  sample: string;
  heatId: string;
  heatLabel: string;
  prep: string;
  test: string;
  result: string;
  actionLabel: string;
  targetView: AppView;
}

export interface InquiryRecord {
  id: string;
  program: string;
  email: string;
  scope: string;
  createdAt: string;
}

export interface LimsState {
  heats: HeatRecord[];
  equipment: EquipmentItem[];
  samplePipeline: SamplePipelineRow[];
  workbenchItems: WorkbenchItem[];
  duplicateTestsPrevented: number;
  approvedEnvelopes: Record<string, string>;
  inquiries: InquiryRecord[];
}
