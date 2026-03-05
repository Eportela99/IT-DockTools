import { ApiResponse } from '../types'

const BASE = '/api'

export function useApi() {
  async function post<T = unknown>(path: string, body: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const text = await res.text()
      return { success: false, error: `HTTP ${res.status}: ${text}` }
    }
    return res.json()
  }

  async function postForm<T = unknown>(path: string, formData: FormData): Promise<ApiResponse<T>> {
    const res = await fetch(BASE + path, { method: 'POST', body: formData })
    if (!res.ok) {
      const text = await res.text()
      return { success: false, error: `HTTP ${res.status}: ${text}` }
    }
    return res.json()
  }

  async function get<T = unknown>(path: string): Promise<ApiResponse<T>> {
    const res = await fetch(BASE + path)
    if (!res.ok) {
      return { success: false, error: `HTTP ${res.status}` }
    }
    return res.json()
  }

  return { post, postForm, get }
}

export type Api = ReturnType<typeof useApi>
