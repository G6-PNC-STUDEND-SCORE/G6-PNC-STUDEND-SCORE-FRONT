import { http } from './apiHttp'
import type { Generation } from '@/types'

export type { Generation }

export interface GenerationsResponse {
  data: Generation[]
}

export async function getGenerations(): Promise<GenerationsResponse> {
  const res = await http.get<GenerationsResponse>('/generations')
  return res.data
}

export async function createGeneration(payload: { year: number; is_current: boolean }) {
  const res = await http.post('/generations', payload)
  return res.data
}

export async function updateGeneration(id: number, payload: { year: number; is_current: boolean }) {
  const res = await http.put(`/generations/${id}`, payload)
  return res.data
}

export async function deleteGeneration(id: number) {
  const res = await http.delete(`/generations/${id}`)
  return res.data
}
