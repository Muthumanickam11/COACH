'use client'

import { useState } from 'react'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Calendar, Flame } from 'lucide-react'
import Link from 'next/link'
import { HabitCalendar } from '@/components/habit-calendar'
import { StreakChart } from '@/components/streak-chart'
import { CompletionChart } from '@/components/completion-chart'
import { getHabitPrediction } from '@/lib/api'
import { PredictionResponse } from '@/lib/types'
import { useEffect } from 'react'

export default function HabitDetailPage({ params }: { params: { id: string } }) {
  const [habit] = useState({
    id: params.id,
    name: 'Morning Exercise',
    description: 'Do 30 minutes of workout',
    icon: '💪',
    frequency: 'daily',
    currentStreak: 12,
    longestStreak: 45,
    createdAt: '2025-08-01',
    completionData: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(2025, 10, 15 - i).toISOString().split('T')[0],
      completed: Math.random() > 0.3,
    })).reverse(),
    streakHistory: [
      { week: 'Week 1', streak: 5 },
      { week: 'Week 2', streak: 8 },
      { week: 'Week 3', streak: 10 },
      { week: 'Week 4', streak: 12 },
    ],
  })

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null)
  const [predictionLoading, setPredictionLoading] = useState(true)

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        setPredictionLoading(true)
        const data = await getHabitPrediction(params.id)
        setPrediction(data)
      } catch (error) {
        console.error('Failed to fetch prediction:', error)
      } finally {
        setPredictionLoading(false)
      }
    }

    if (params.id) {
      fetchPrediction()
    }
  }, [params.id])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8 pb-20">
        <div className="mb-6">
          <Link href="/habits">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-5xl">{habit.icon}</span>
            <div>
              <h1 className="text-3xl font-bold">{habit.name}</h1>
              <p className="text-muted-foreground">{habit.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-4 h-4 text-accent" />
                <p className="text-xs text-muted-foreground">Current Streak</p>
              </div>
              <p className="text-2xl font-bold text-accent">{habit.currentStreak}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground mb-2">Longest Streak</p>
              <p className="text-2xl font-bold text-primary">{habit.longestStreak}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground mb-2">Frequency</p>
              <p className="text-2xl font-bold capitalize">{habit.frequency}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground mb-2">Started</p>
              <p className="text-sm font-bold">{new Date(habit.createdAt).toLocaleDateString()}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 border-accent/20 bg-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-accent">
              <Flame className="w-5 h-5" />
              AI Maintainability Prediction
            </CardTitle>
            <CardDescription>
              Probability that you will maintain this habit for the next 7 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            {predictionLoading ? (
              <p className="text-sm text-muted-foreground">Analyzing habit patterns...</p>
            ) : prediction ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-4 w-full bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full ${prediction.prob_maintain > 0.7 ? 'bg-green-500' : prediction.prob_maintain > 0.4 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${prediction.prob_maintain * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-bold text-lg">
                    {Math.round(prediction.prob_maintain * 100)}%
                  </span>
                </div>

                {prediction.explanation && prediction.explanation.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Key Factors:</p>
                    <ul className="text-sm space-y-2">
                      {prediction.explanation.map((exp, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className={
                            exp.impact === 'positive' ? 'text-green-500' :
                              exp.impact === 'negative' ? 'text-red-500' : 'text-gray-500'
                          }>
                            {exp.impact === 'positive' ? '↑' : exp.impact === 'negative' ? '↓' : '•'}
                          </span>
                          <span className="text-muted-foreground">
                            {exp.description || exp.feature.replace(/_/g, ' ')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not enough data for an AI prediction yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Last 30 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <HabitCalendar completionData={habit.completionData} />
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Streak Progress</CardTitle>
              <CardDescription>Last 4 weeks</CardDescription>
            </CardHeader>
            <CardContent>
              <StreakChart data={habit.streakHistory} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Completion Rate</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <CompletionChart completionData={habit.completionData} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
