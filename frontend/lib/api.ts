const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(error.message || `HTTP error ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

export const api = {
  projects: {
    list: (status?: string) => fetchApi<Project[]>(`/projects${status ? `?status=${status}` : ""}`),
    get: (id: number) => fetchApi<Project>(`/projects/${id}`),
    create: (data: CreateProjectInput) => fetchApi<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateProjectInput) => fetchApi<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<void>(`/projects/${id}`, { method: "DELETE" }),
    complete: (id: number) => fetchApi<Project>(`/projects/${id}/complete`, { method: "PATCH" }),
    reopen: (id: number) => fetchApi<Project>(`/projects/${id}/reopen`, { method: "PATCH" }),
  },

  loadNotes: {
    list: (projectId: number) => fetchApi<LoadNote[]>(`/projects/${projectId}/load-notes`),
    get: (id: number) => fetchApi<LoadNote>(`/load-notes/${id}`),
    create: (projectId: number, data: CreateLoadNoteInput) => fetchApi<LoadNote>(`/projects/${projectId}/load-notes`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateLoadNoteInput) => fetchApi<LoadNote>(`/load-notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<void>(`/load-notes/${id}`, { method: "DELETE" }),
  },

  returnNotes: {
    list: (projectId: number) => fetchApi<ReturnNote[]>(`/projects/${projectId}/return-notes`),
    get: (id: number) => fetchApi<ReturnNote>(`/return-notes/${id}`),
    create: (projectId: number, data: CreateReturnNoteInput) => fetchApi<ReturnNote>(`/projects/${projectId}/return-notes`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateReturnNoteInput) => fetchApi<ReturnNote>(`/return-notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<void>(`/return-notes/${id}`, { method: "DELETE" }),
  },

  washReports: {
    list: (projectId: number) => fetchApi<WashReport[]>(`/projects/${projectId}/wash-reports`),
    listWithGroups: (projectId: number) => fetchApi<WashReportWithGroups[]>(`/projects/${projectId}/wash-reports/groups`),
    get: (id: number) => fetchApi<WashReport>(`/wash-reports/${id}`),
    getWithGroups: (id: number) => fetchApi<WashReportWithGroups>(`/wash-reports/${id}/groups`),
    create: (projectId: number, data: CreateWashReportInput) => fetchApi<WashReport>(`/projects/${projectId}/wash-reports`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateWashReportInput) => fetchApi<WashReport>(`/wash-reports/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<void>(`/wash-reports/${id}`, { method: "DELETE" }),
    finish: (id: number) => fetchApi<WashReport>(`/wash-reports/${id}/finish`, { method: "PATCH" }),
  },

  cupTypes: {
    list: () => fetchApi<CupType[]>("/cup-types"),
    get: (id: number) => fetchApi<CupType>(`/cup-types/${id}`),
    create: (data: CreateCupTypeInput) => fetchApi<CupType>("/cup-types", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateCupTypeInput) => fetchApi<CupType>(`/cup-types/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<void>(`/cup-types/${id}`, { method: "DELETE" }),
    uploadPhoto: (id: number, field: "cup" | "box", file: File) => {
      const formData = new FormData()
      formData.append("photo", file)
      return fetch(`${API_BASE}/cup-types/${id}/photo/${field}`, { method: "POST", body: formData }).then(r => r.json())
    },
    getPhoto: (id: number, field: "cup" | "box") => `${API_BASE}/cup-types/${id}/photo/${field}`,
  },

  photos: {
    upload: (projectId: number, entityType: string, entityId: number, file: File, palletNumber?: number) => {
      const formData = new FormData()
      formData.append("entity_type", entityType)
      formData.append("entity_id", String(entityId))
      formData.append("photo", file)
      if (palletNumber) formData.append("pallet_number", String(palletNumber))
      return fetch(`${API_BASE}/projects/${projectId}/photos`, { method: "POST", body: formData }).then(r => r.json())
    },
    list: (projectId: number, entityType?: string, entityId?: number) => {
      const params = new URLSearchParams()
      if (entityType) params.append("entity_type", entityType)
      if (entityId) params.append("entity_id", String(entityId))
      return fetchApi<Photo[]>(`/projects/${projectId}/photos?${params}`)
    },
    get: (projectId: number, photoId: number) => `${API_BASE}/projects/${projectId}/photos/${photoId}`,
    delete: (projectId: number, photoId: number) => fetchApi<void>(`/projects/${projectId}/photos/${photoId}`, { method: "DELETE" }),
  },
}

export type { Project, LoadNote, ReturnNote, WashReport, WashReportWithGroups, CupType, Photo, CreateProjectInput, UpdateProjectInput, CreateLoadNoteInput, UpdateLoadNoteInput, CreateReturnNoteInput, UpdateReturnNoteInput, CreateWashReportInput, UpdateWashReportInput, CreateCupTypeInput, UpdateCupTypeInput } from "./types"