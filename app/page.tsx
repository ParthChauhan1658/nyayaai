// app/page.tsx
import Link from 'next/link'

export default function Landing() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          <span className="font-bold text-lg tracking-tight">NyayaAI</span>
        </div>
        <span className="text-xs text-zinc-500">
          Powered by Gemini · Built for India
        </span>
      </nav>

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-8 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-red-950 border 
                        border-red-800 rounded-full px-4 py-1.5 mb-8">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
          <span className="text-xs text-red-400 font-medium">
            Algorithmic bias is active in Indian hiring, lending & healthcare
          </span>
        </div>

        <h1 className="text-5xl font-black leading-tight tracking-tight">
          Before your AI decides
          <br/>
          <span className="text-transparent bg-clip-text 
                           bg-gradient-to-r from-indigo-400 to-violet-400">
            make sure it's fair.
          </span>
        </h1>

        <p className="mt-6 text-zinc-400 text-lg max-w-xl mx-auto leading-relaxed">
          Algorithms are choosing who gets hired, approved for loans, 
          and prioritized for medical care — often with hidden, 
          systematic bias. NyayaAI finds it in seconds.
        </p>

        <Link href="/scanner">
          <button className="mt-10 px-8 py-4 bg-indigo-600 rounded-xl 
                             font-semibold text-base hover:bg-indigo-500 
                             transition-colors">
            Scan a Model for Bias →
          </button>
        </Link>

        {/* Quick stats */}
        <div className="mt-16 grid grid-cols-3 gap-4 text-left">
          {[
            { stat: '3.1×', label: 'more rejections for Muslim names in hiring studies' },
            { stat: '57%', label: 'lower loan approval for lower-pincode applicants' },
            { stat: '40%', label: 'less medical priority given to female patients' },
          ].map((item) => (
            <div key={item.stat} className="bg-zinc-900 border border-zinc-800 
                                            rounded-xl p-4">
              <div className="text-3xl font-black text-red-400">{item.stat}</div>
              <div className="text-xs text-zinc-500 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}