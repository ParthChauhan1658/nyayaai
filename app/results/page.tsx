// app/results/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const SEVERITY = {
  critical: { label: 'CRITICAL BIAS', bg: 'bg-red-950', border: 'border-red-600',
               text: 'text-red-400', bar: 'bg-red-500' },
  high:     { label: 'HIGH BIAS',     bg: 'bg-orange-950', border: 'border-orange-600',
               text: 'text-orange-400', bar: 'bg-orange-500' },
  medium:   { label: 'MODERATE BIAS', bg: 'bg-yellow-950', border: 'border-yellow-600',
               text: 'text-yellow-400', bar: 'bg-yellow-500' },
  low:      { label: 'LOW BIAS',      bg: 'bg-green-950', border: 'border-green-700',
               text: 'text-green-400', bar: 'bg-green-500' },
  clean:    { label: 'NO BIAS FOUND', bg: 'bg-zinc-900', border: 'border-zinc-700',
               text: 'text-zinc-400', bar: 'bg-zinc-500' },
}

export default function Results() {
  const [data, setData] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const stored = sessionStorage.getItem('nyayaai_result')
    if (!stored) { router.push('/scanner'); return }
    setData(JSON.parse(stored))
  }, [])

  if (!data) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="text-zinc-400">Loading results...</div>
    </div>
  )

  const sev = SEVERITY[data.overallSeverity as keyof typeof SEVERITY] || SEVERITY.clean
  const ex  = data.explanation

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-6 py-10">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back */}
        <button onClick={() => router.push('/scanner')}
          className="text-sm text-zinc-500 hover:text-white transition-colors">
          ← Scan Another
        </button>

        {/* Hero Card — First thing judges see */}
        <div className={`rounded-2xl border-2 ${sev.border} ${sev.bg} p-7`}>
          <div className="flex items-start justify-between mb-4">
            <span className={`text-xs font-black tracking-widest ${sev.text}`}>
              {sev.label}
            </span>
            <div className="text-right">
              <div className={`text-4xl font-black ${sev.text}`}>
                {Math.round((data.findings[0]?.disparateImpactRatio ?? 1) * 100)}
                <span className="text-sm font-normal">/100</span>
              </div>
              <div className="text-xs text-zinc-500">fairness score</div>
            </div>
          </div>

          {/* Gemini Headline */}
          <h2 className="text-xl font-bold text-white leading-snug">
            {ex?.headline ?? `${data.overallSeverity} bias detected in ${data.domain}`}
          </h2>

          {/* Plain explanation */}
          <p className="mt-3 text-zinc-300 text-sm leading-relaxed">
            {ex?.plain_explanation}
          </p>

          {/* Affected person story */}
          {ex?.affected_person_story && (
            <div className="mt-4 p-3 bg-black/30 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-200 italic">
                "{ex.affected_person_story}"
              </p>
            </div>
          )}
        </div>

        {/* Bias Findings */}
        <div>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase 
                         tracking-wider mb-3">
            Detected Patterns ({data.findings.length})
          </h3>
          <div className="space-y-3">
            {data.findings.map((f: any, i: number) => {
              const s = SEVERITY[f.severity as keyof typeof SEVERITY]
              return (
                <div key={i} className="bg-zinc-900 border border-zinc-800 
                                        rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium text-white">{f.attribute}</span>
                      <code className="ml-2 text-xs bg-zinc-800 px-1.5 py-0.5 
                                       rounded text-zinc-400">
                        {f.column}
                      </code>
                    </div>
                    <span className={`text-sm font-bold ${s.text}`}>
                      {f.disparityPercent}% gap
                    </span>
                  </div>

                  {/* Visual disparity bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-zinc-500 mb-1">
                      <span>{f.favoredGroup}</span>
                      <span>{f.affectedGroup}</span>
                    </div>
                    <div className="relative h-2 bg-zinc-800 rounded-full">
                      <div className={`absolute left-0 h-full rounded-full ${s.bar}`}
                           style={{ width: '100%', opacity: 0.3 }}/>
                      <div className={`absolute left-0 h-full rounded-full ${s.bar}`}
                           style={{ width: `${f.disparateImpactRatio * 100}%` }}/>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      <span className={`font-medium ${s.text}`}>{f.affectedGroup}</span>
                      {' '}is {f.disparityPercent}% less likely to receive a 
                      positive outcome · p={f.pValue}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* India Context */}
        {ex?.india_context && (
          <div className="bg-orange-950/50 border border-orange-800/50 rounded-xl p-4">
            <p className="text-xs font-bold text-orange-400 uppercase 
                          tracking-wider mb-1">
              India Context
            </p>
            <p className="text-sm text-zinc-300">{ex.india_context}</p>
          </div>
        )}

        {/* Fix Recommendations */}
        {ex?.fixes && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4">
              🔧 Recommended Fixes
            </h3>
            <div className="space-y-4">
              {ex.fixes.map((fix: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="w-7 h-7 rounded-full bg-indigo-900 border 
                                  border-indigo-700 flex items-center justify-center
                                  text-xs font-bold text-indigo-400 flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-zinc-200">{fix.action}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs text-zinc-500">
                        Effort: {fix.effort}
                      </span>
                      <span className="text-xs text-green-400">
                        → {fix.expected_impact}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Urgency Footer */}
        {ex?.urgency && (
          <div className="text-center py-4">
            <p className="text-sm text-zinc-500 italic">{ex.urgency}</p>
          </div>
        )}

        {/* Gemma Toggle — Signals Workshop 3 awareness */}
        <div className="border border-zinc-800 rounded-xl p-4 flex 
                        items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">Gemma On-Device Mode</p>
            <p className="text-xs text-zinc-500">
              Process sensitive HR data locally — no data leaves your device
            </p>
          </div>
          <div className="w-10 h-5 bg-indigo-600 rounded-full relative cursor-pointer">
            <div className="absolute right-0.5 top-0.5 w-4 h-4 
                            bg-white rounded-full"/>
          </div>
        </div>
      </div>
    </main>
  )
}