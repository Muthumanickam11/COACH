const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

export async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options?.headers,
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  return response.json()
}

import { PredictionResponse, WeeklyReportResponse } from './types'

export async function getHabitPrediction(habitId: string): Promise<PredictionResponse> {
  return apiCall<PredictionResponse>(`/predictions/habits/${habitId}/prediction`)
}

export async function getWeeklyReport(startDate?: string): Promise<WeeklyReportResponse> {
  const query = startDate ? `?start=${startDate}` : ''
  return apiCall<WeeklyReportResponse>(`/reports/weekly${query}`)
}
