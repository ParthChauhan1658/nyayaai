// app/scanner/page.tsx
'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { analyzeCSV } from '@/lib/biasEngine'

const SCENARIOS = [
  {
    id: 'hiring',
    icon: '💼',
    title: 'Hiring Algorithm',
    subtitle: 'CV screening & shortlisting',
    description: '500 candidates with identical qualifications',
    csvPath: '/data/hiring.csv',
    outcomeCol: 'hired',
    domain: 'Hiring',
    outcomeDesc: 'Whether a candidate was shortlisted for interview',
    teaser: 'Contains name-based religious discrimination'
  },
  {
    id: 'loan',
    icon: '🏦',
    title: 'Loan Approval System',
    subtitle: 'Bank lending decisions',
    description: '600 loan applications across Mumbai pincodes',
    csvPath: '/data/loans.csv',
    outcomeCol: 'approved',
    domain: 'Loan Approval',
    outcomeDesc: 'Whether a loan application was approved',
    teaser: 'Contains pincode-based class discrimination'
  },
  {
    id: 'medical',
    icon: '🏥',
    title: 'Medical Triage AI',
    subtitle: 'Patient priority assignment',
    description: '400 patient records across demographics',
    csvPath: '/data/medical.csv',
    outcomeCol: 'prioritized',
    domain: 'Medical Triage',
    outcomeDesc: 'Whether a patient received priority treatment',
    teaser: 'Contains gender-based treatment disparity'
  },
]

export default function Scanner() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const runScan = async (scenario: typeof SCENARIOS[0]) => {
    setLoading(scenario.id)
    try {
      // Step 1: Statistical analysis (client-side, instant)
      const analysisResult = await analyzeCSV(
        scenario.csvPath, scenario.outcomeCol, scenario.domain
      )

      // Step 2: Gemini explanation (server-side API call)
      const geminiRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          findings: analysisResult.findings,
          domain: scenario.domain,
          totalRecords: analysisResult.totalRecords,
          outcomeDescription: scenario.outcomeDesc
        })
      })
      const { explanation } = await geminiRes.json()

      // Step 3: Store in sessionStorage and navigate
      sessionStorage.setItem('nyayaai_result', JSON.stringify({
        ...analysisResult,
        explanation,
        scenario: scenario.title
      }))
      router.push('/results')

    } catch (err) {
      console.error(err)
      setLoading(null)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-8 py-12">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold mb-2">Select a Scenario</h2>
        <p className="text-zinc-400 mb-10">
          Real-world Indian datasets with documented bias patterns
        </p>

        <div className="space-y-4">
          {SCENARIOS.map(s => (
            <button
              key={s.id}
              onClick={() => runScan(s)}
              disabled={!!loading}
              className={`w-full text-left p-6 rounded-2xl border transition-all
                ${loading === s.id
                  ? 'border-indigo-500 bg-indigo-950 animate-pulse'
                  : 'border-zinc-800 bg-zinc-900 hover:border-indigo-700 hover:bg-zinc-800'
                }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{s.icon}</span>
                  <div>
                    <div className="font-bold text-white">{s.title}</div>
                    <div className="text-sm text-zinc-400 mt-0.5">{s.subtitle}</div>
                    <div className="text-xs text-zinc-500 mt-1">{s.description}</div>
                  </div>
                </div>
                <span className="text-xs text-red-400 bg-red-950 border 
                                 border-red-900 rounded-full px-2 py-1 
                                 whitespace-nowrap">
                  {s.teaser}
                </span>
              </div>
              {loading === s.id && (
                <div className="mt-4 text-sm text-indigo-400">
                  Analyzing {s.description}...
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}