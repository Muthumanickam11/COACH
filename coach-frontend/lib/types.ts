export interface Habit {
  id: string
  name: string
  description: string
  frequency: 'daily' | 'weekly'
  icon: string
  color: string
  currentStreak: number
  longestStreak: number
  lastCompleted?: string
  createdAt: string
}

export interface HabitCheckIn {
  id: string
  habitId: string
  completedAt: string
  notes?: string
}

export interface User {
  id: string
  email: string
  name?: string
  createdAt: string
}

export interface PredictionExplanation {
  feature: string
  importance: number
  description?: string
  impact: 'positive' | 'negative' | 'neutral'
}

export interface PredictionResponse {
  habit_id: string
  prob_maintain: number
  predict_date: string
  horizon_days: number
  explanation?: PredictionExplanation[]
  created_at: string
}

export interface WeeklySummaryHabit {
  habit: Habit
  completion_rate: number
  streak: number
  prediction?: PredictionResponse
  at_risk: boolean
}

export interface WeeklyReportResponse {
  start_date: string
  end_date: string
  total_habits: number
  active_habits: number
  overall_completion_rate: number
  habits: WeeklySummaryHabit[]
  at_risk_count: number
}
