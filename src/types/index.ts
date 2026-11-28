export type Shift = 'matutino' | 'vespertino' | 'noturno';

export type ClassPeriodNumber = 1 | 2 | 3 | 4 | 5;

export type ResourceId = 
  | 'datashow'
  | 'caixa_som'
  | 'chromebook'
  | 'tv'
  | 'biblioteca'
  | 'laboratorio'
  | 'patio';

export interface ResourceItem {
  id: ResourceId;
  name: string;
  category: 'equipamento' | 'espaco';
  icon: string;
  totalUnits: number;
  description: string;
}

export interface Booking {
  id: string;
  date: string; // YYYY-MM-DD
  shift: Shift;
  periods: ClassPeriodNumber[]; // e.g. [1, 2] for 1ª and 2ª aula
  turma: string; // e.g. '9º Ano A', '1ª Série B - EM'
  disciplina: string; // e.g. 'História', 'Matemática'
  professor: string; // Teacher name
  resources: ResourceId[]; // Reserved resources
  chromebookCount?: number; // If chromebook is selected
  labType?: 'informatica' | 'ciencias' | 'multiuso'; // If laboratorio is selected
  patioArea?: 'coberto' | 'externo' | 'quadra'; // If patio is selected
  activityDescription: string; // Atividade programada / objetivo pedagógico
  notes?: string;
  createdAt: string;
  status: 'confirmado' | 'pendente' | 'cancelado';
}

export interface ShiftPeriodInfo {
  period: ClassPeriodNumber;
  label: string;
  startTime: string;
  endTime: string;
}

export interface MonthInfo {
  year: number;
  month: number; // 0-11
  diasLetivos?: number;
  observacoes?: string;
  theme?: string;
}

export interface ConflictAlert {
  resource: ResourceId;
  period: ClassPeriodNumber;
  conflictingBooking: Booking;
}
