'use client'

import { useState } from 'react'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Download, TrendingUp } from 'lucide-react'
import { WeeklySummary } from '@/components/weekly-summary'
import { WeeklyChart } from '@/components/weekly-chart'
import { getWeeklyReport } from '@/lib/api'
import { WeeklyReportResponse } from '@/lib/types'
import { useEffect } from 'react'

export default function ReportsPage() {
  const [selectedWeek, setSelectedWeek] = useState(0)
  const [report, setReport] = useState<WeeklyReportResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true)
        const data = await getWeeklyReport()
        setReport(data)
      } catch (error) {
        console.error('Failed to fetch weekly report:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [])
  const currentWeek = null;

  const handleExport = () => {
    if (!report) return;

    // Create a simple CSV based on the real report data
    const csvRows = [
      ['Habit Name', 'Completion Rate', 'Streak', 'At Risk']
    ]

    report.habits.forEach(h => {
      csvRows.push([
        h.habit.name,
        `${(h.completion_rate * 100).toFixed(0)}%`,
        h.streak.toString(),
        h.at_risk ? 'Yes' : 'No'
      ])
    })

    const csv = csvRows.map(row => row.map(v => `"${v}"`).join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `habit-reports-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8 pb-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Reports</h1>
            <p className="text-muted-foreground">Your weekly habit summary</p>
          </div>
          <Button
            onClick={handleExport}
            variant="outline"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        <div className="flex gap-2 mb-6">
          <Button variant="default" className="bg-primary">
            This Week
          </Button>
        </div>

        {loading ? (
          <p className="text-muted-foreground flex items-center justify-center p-12">Loading weekly report...</p>
        ) : report ? (
          <>
            {report.at_risk_count > 0 && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
                <h3 className="font-bold flex items-center gap-2">
                  <span className="text-xl">⚠️</span> AI Warning
                </h3>
                <p className="text-sm mt-1">
                  You have <strong>{report.at_risk_count}</strong> habit(s) at risk of being dropped this week based on your recent activity patterns.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground mb-2">Overall Completion</p>
                  <p className="text-3xl font-bold text-primary">{(report.overall_completion_rate * 100).toFixed(0)}%</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground mb-2">Active Habits</p>
                  <p className="text-3xl font-bold text-accent">{report.active_habits}</p>
                  <p className="text-xs text-muted-foreground">tracked</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground mb-2">Period</p>
                  <p className="text-sm font-bold">{new Date(report.start_date).toLocaleDateString()}</p>
                  <p className="text-xs text-muted-foreground">to {new Date(report.end_date).toLocaleDateString()}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Habit Breakdown</CardTitle>
                <CardDescription>Performance for this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {report.habits.map((h, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{h.habit.icon || '📝'}</span>
                        <div>
                          <p className="font-medium flex items-center gap-2">
                            {h.habit.name}
                            {h.at_risk && (
                              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-bold uppercase tracking-wider">
                                At Risk
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">{h.streak} day streak</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${h.completion_rate > 0.7 ? 'text-green-500' : h.completion_rate > 0.4 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {(h.completion_rate * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  ))}
                  {report.habits.length === 0 && (
                    <p className="text-sm text-center text-muted-foreground py-4">No habits actively tracked this week.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <p className="text-muted-foreground">Failed to load report.</p>
        )}
      </main>
    </div>
  )
}
