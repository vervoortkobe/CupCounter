export interface Project {
  id: string;
  name: string;
  status: "active" | "completed";
  created_at: string;
  updated_at: string;
  load_notes?: Laadbon[];
  return_notes?: Retourbon[];
  wash_reports?: Wasrapport[];
  photos?: Photo[];
}

export interface Laadbon {
  id: string;
  project_id: string;
  project?: Project;
  date: string;
  prepared_by: string;
  total_pallets: number;
  total_boxes: number;
  transport_by: string;
  status: string;
  created_at: string;
  updated_at: string;
  cup_types: LaadbonCupType[];
  photos?: Photo[];
}

export interface LaadbonCupType {
  id: string;
  laadbon_id: string;
  cup_type: string;
  box_count: number;
  cups_per_box: number;
}

export interface Retourbon {
  id: string;
  project_id: string;
  project?: Project;
  date: string;
  counted_by: string;
  total_pallets: number;
  total_boxes: number;
  status: string;
  created_at: string;
  updated_at: string;
  cup_types: RetourbonCupType[];
}

export interface RetourbonCupType {
  id: string;
  retourbon_id: string;
  name: string;
  count: number;
  empty_boxes: number;
}

export interface Wasrapport {
  id: string;
  project_id: string;
  project?: Project;
  date: string;
  counted_by: string;
  status: string;
  created_at: string;
  updated_at: string;
  cup_rows: WasrapportCupRow[];
}

export interface WasrapportCupRow {
  id: string;
  wasrapport_id: string;
  category: "clean" | "rejected" | "rewash";
  cup_type: string;
  cups_per_box: number;
  full_boxes: number;
  remaining_in_last_box: number;
  sort_order: number;
}

export interface WasrapportWithGroups {
  id: string;
  project_id: string;
  date: string;
  counted_by: string;
  status: string;
  created_at: string;
  updated_at: string;
  clean_rows: WasrapportCupRow[];
  rejected_rows: WasrapportCupRow[];
  rewash_rows: WasrapportCupRow[];
}

export interface CupType {
  id: string;
  name: string;
  cups_per_box: number;
  cups_per_stack: number;
  stacks_per_box: number;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  project_id: string;
  entity_type: string;
  entity_id: string;
  pallet_number?: number;
  content_type: string;
  created_at: string;
}

export interface CreateProjectInput {
  name: string;
}

export interface UpdateProjectInput {
  name?: string;
  status?: string;
}

export interface CreateLaadbonInput {
  date: string;
  prepared_by: string;
  total_pallets: number;
  total_boxes: number;
  transport_by: string;
  cup_types: Omit<LaadbonCupType, "id" | "laadbon_id">[];
}

export interface UpdateLaadbonInput {
  date?: string;
  prepared_by?: string;
  total_pallets?: number;
  total_boxes?: number;
  transport_by?: string;
  status?: string;
  cup_types?: Omit<LaadbonCupType, "id" | "laadbon_id">[];
}

export interface CreateRetourbonInput {
  date: string;
  counted_by: string;
  total_pallets: number;
  total_boxes: number;
  cup_types: Omit<RetourbonCupType, "id" | "retourbon_id">[];
}

export interface UpdateRetourbonInput {
  date?: string;
  counted_by?: string;
  total_pallets?: number;
  total_boxes?: number;
  status?: string;
  cup_types?: Omit<RetourbonCupType, "id" | "retourbon_id">[];
}

export interface CreateWasrapportInput {
  date: string;
  counted_by: string;
  cup_rows: Omit<WasrapportCupRow, "id" | "wasrapport_id">[];
}

export interface UpdateWasrapportInput {
  date?: string;
  counted_by?: string;
  status?: string;
  cup_rows?: Omit<WasrapportCupRow, "id" | "wasrapport_id">[];
}

export interface CreateCupTypeInput {
  name: string;
  cups_per_box: number;
  cups_per_stack?: number;
  stacks_per_box?: number;
}

export interface UpdateCupTypeInput {
  name?: string;
  cups_per_box?: number;
  cups_per_stack?: number;
  stacks_per_box?: number;
}
