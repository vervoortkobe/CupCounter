export interface Project {
  id: number
  name: string
  status: "active" | "completed"
  created_at: string
  updated_at: string
  load_notes?: LoadNote[]
  return_notes?: ReturnNote[]
  wash_reports?: WashReport[]
  photos?: Photo[]
}

export interface LoadNote {
  id: number
  project_id: number
  project?: Project
  date: string
  prepared_by: string
  total_pallets: number
  total_boxes: number
  transport_by: string
  status: string
  created_at: string
  updated_at: string
  cup_types: LoadNoteCupType[]
  photos?: Photo[]
}

export interface LoadNoteCupType {
  id: number
  laadbon_id: number
  cup_type: string
  box_count: number
  cups_per_box: number
}

export interface ReturnNote {
  id: number
  project_id: number
  project?: Project
  date: string
  counted_by: string
  total_pallets: number
  total_boxes: number
  status: string
  created_at: string
  updated_at: string
  cup_types: ReturnNoteCupType[]
}

export interface ReturnNoteCupType {
  id: number
  retourbon_id: number
  name: string
  count: number
  empty_boxes: number
}

export interface WashReport {
  id: number
  project_id: number
  project?: Project
  date: string
  counted_by: string
  status: string
  created_at: string
  updated_at: string
  cup_rows: WashReportCupRow[]
}

export interface WashReportCupRow {
  id: number
  wasrapport_id: number
  category: "clean" | "rejected" | "rewash"
  cup_type: string
  cups_per_box: number
  full_boxes: number
  remaining_in_last_box: number
  sort_order: number
}

export interface WashReportWithGroups {
  id: number
  project_id: number
  date: string
  counted_by: string
  status: string
  created_at: string
  updated_at: string
  clean_rows: WashReportCupRow[]
  rejected_rows: WashReportCupRow[]
  rewash_rows: WashReportCupRow[]
}

export interface CupType {
  id: number
  name: string
  cups_per_box: number
  cups_per_stack: number
  stacks_per_box: number
  created_at: string
  updated_at: string
}

export interface Photo {
  id: number
  project_id: number
  entity_type: string
  entity_id: number
  pallet_number?: number
  content_type: string
  created_at: string
}

export interface CreateProjectInput {
  name: string
}

export interface UpdateProjectInput {
  name?: string
  status?: string
}

export interface CreateLoadNoteInput {
  date: string
  prepared_by: string
  total_pallets: number
  total_boxes: number
  transport_by: string
  cup_types: Omit<LoadNoteCupType, "id" | "laadbon_id">[]
}

export interface UpdateLoadNoteInput {
  date?: string
  prepared_by?: string
  total_pallets?: number
  total_boxes?: number
  transport_by?: string
  status?: string
  cup_types?: Omit<LoadNoteCupType, "id" | "laadbon_id">[]
}

export interface CreateReturnNoteInput {
  date: string
  counted_by: string
  total_pallets: number
  total_boxes: number
  cup_types: Omit<ReturnNoteCupType, "id" | "retourbon_id">[]
}

export interface UpdateReturnNoteInput {
  date?: string
  counted_by?: string
  total_pallets?: number
  total_boxes?: number
  status?: string
  cup_types?: Omit<ReturnNoteCupType, "id" | "retourbon_id">[]
}

export interface CreateWashReportInput {
  date: string
  counted_by: string
  cup_rows: Omit<WashReportCupRow, "id" | "wasrapport_id">[]
}

export interface UpdateWashReportInput {
  date?: string
  counted_by?: string
  status?: string
  cup_rows?: Omit<WashReportCupRow, "id" | "wasrapport_id">[]
}

export interface CreateCupTypeInput {
  name: string
  cups_per_box: number
  cups_per_stack?: number
  stacks_per_box?: number
}

export interface UpdateCupTypeInput {
  name?: string
  cups_per_box?: number
  cups_per_stack?: number
  stacks_per_box?: number
}