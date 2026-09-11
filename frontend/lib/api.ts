import type {
  Project,
  Laadbon,
  Retourbon,
  Wasrapport,
  WasrapportWithGroups,
  CupType,
  Photo,
  CreateProjectInput,
  UpdateProjectInput,
  CreateLaadbonInput,
  UpdateLaadbonInput,
  CreateRetourbonInput,
  UpdateRetourbonInput,
  CreateWasrapportInput,
  UpdateWasrapportInput,
  CreateCupTypeInput,
  UpdateCupTypeInput,
} from "./types"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Onbekende fout" }))
    throw new Error(error.message || `HTTP-fout ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

export const api = {
  projects: {
    list: (status?: string) => fetchApi<Project[]>(`/projects${status ? `?status=${status}` : ""}`),
    get: (id: string) => fetchApi<Project>(`/projects/${id}`),
    create: (data: CreateProjectInput) => fetchApi<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateProjectInput) => fetchApi<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/projects/${id}`, { method: "DELETE" }),
    complete: (id: string) => fetchApi<Project>(`/projects/${id}/complete`, { method: "PATCH" }),
    reopen: (id: string) => fetchApi<Project>(`/projects/${id}/reopen`, { method: "PATCH" }),
    completed: () => fetchApi<Project[]>("/projects/completed"),
  },

  loadNotes: {
    list: (projectId: string) => fetchApi<Laadbon[]>(`/projects/${projectId}/load-notes`),
    get: (id: string) => fetchApi<Laadbon>(`/load-notes/${id}`),
    create: (projectId: string, data: CreateLaadbonInput) => fetchApi<Laadbon>(`/projects/${projectId}/load-notes`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateLaadbonInput) => fetchApi<Laadbon>(`/load-notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/load-notes/${id}`, { method: "DELETE" }),
  },

  returnNotes: {
    list: (projectId: string) => fetchApi<Retourbon[]>(`/projects/${projectId}/return-notes`),
    get: (id: string) => fetchApi<Retourbon>(`/return-notes/${id}`),
    create: (projectId: string, data: CreateRetourbonInput) => fetchApi<Retourbon>(`/projects/${projectId}/return-notes`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateRetourbonInput) => fetchApi<Retourbon>(`/return-notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/return-notes/${id}`, { method: "DELETE" }),
  },

  washReports: {
    list: (projectId: string) => fetchApi<Wasrapport[]>(`/projects/${projectId}/wash-reports`),
    listWithGroups: (projectId: string) => fetchApi<WasrapportWithGroups[]>(`/projects/${projectId}/wash-reports/groups`),
    get: (id: string) => fetchApi<Wasrapport>(`/wash-reports/${id}`),
    getWithGroups: (id: string) => fetchApi<WasrapportWithGroups>(`/wash-reports/${id}/groups`),
    create: (projectId: string, data: CreateWasrapportInput) => fetchApi<Wasrapport>(`/projects/${projectId}/wash-reports`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateWasrapportInput) => fetchApi<Wasrapport>(`/wash-reports/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/wash-reports/${id}`, { method: "DELETE" }),
    finish: (id: string) => fetchApi<Wasrapport>(`/wash-reports/${id}/finish`, { method: "PATCH" }),
  },

  cupTypes: {
    list: () => fetchApi<CupType[]>("/cup-types"),
    get: (id: string) => fetchApi<CupType>(`/cup-types/${id}`),
    create: (data: CreateCupTypeInput) => fetchApi<CupType>("/cup-types", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateCupTypeInput) => fetchApi<CupType>(`/cup-types/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/cup-types/${id}`, { method: "DELETE" }),
    uploadPhoto: (id: string, field: "cup" | "box", file: File) => {
      const formData = new FormData()
      formData.append("photo", file)
      return fetch(`${API_BASE}/cup-types/${id}/photo/${field}`, { method: "POST", body: formData }).then(r => r.json())
    },
    getPhoto: (id: string, field: "cup" | "box") => `${API_BASE}/cup-types/${id}/photo/${field}`,
  },

  photos: {
    upload: (projectId: string, entityType: string, entityId: string, file: File, palletNumber?: number) => {
      const formData = new FormData()
      formData.append("entity_type", entityType)
      formData.append("entity_id", entityId)
      formData.append("photo", file)
      if (palletNumber) formData.append("pallet_number", String(palletNumber))
      return fetch(`${API_BASE}/projects/${projectId}/photos`, { method: "POST", body: formData }).then(r => r.json())
    },
    list: (projectId: string, entityType?: string, entityId?: string) => {
      const params = new URLSearchParams()
      if (entityType) params.append("entity_type", entityType)
      if (entityId) params.append("entity_id", entityId)
      return fetchApi<Photo[]>(`/projects/${projectId}/photos?${params}`)
    },
    get: (projectId: string, photoId: string) => `${API_BASE}/projects/${projectId}/photos/${photoId}`,
    delete: (projectId: string, photoId: string) => fetchApi<void>(`/projects/${projectId}/photos/${photoId}`, { method: "DELETE" }),
  },
}

export type {
  Project,
  Laadbon,
  Retourbon,
  Wasrapport,
  WasrapportWithGroups,
  CupType,
  Photo,
  CreateProjectInput,
  UpdateProjectInput,
  CreateLaadbonInput,
  UpdateLaadbonInput,
  CreateRetourbonInput,
  UpdateRetourbonInput,
  CreateWasrapportInput,
  UpdateWasrapportInput,
  CreateCupTypeInput,
  UpdateCupTypeInput,
}
