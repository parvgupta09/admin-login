'use client'

import Link from "next/link"
import { ArrowRight, Building2, Store, ShieldCheck } from "lucide-react"

const highlightCards = [
  {
    title: "Airport profile",
    description: "Choose the country, state, and airport for each admin account.",
    icon: Building2,
  },
  {
    title: "Store ownership",
    description: "Attach pharmacy, beverages, clothing, watch, or food brands to the admin profile.",
    icon: Store,
  },
  {
    title: "Update readiness",
    description: "Prepare status updates like closed, discount, or new collection for RAG ingestion.",
    icon: ShieldCheck,
  },
]

const Home = () => {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-16 lg:px-12">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-1 text-sm text-white/80 backdrop-blur">
            PowerMind admin onboarding demo
          </p>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            PowerMind
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
            Admin onboarding and store update console for airport operations.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signUp" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-100">
              Create admin account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/signIn" className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {highlightCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.title} className="rounded-3xl border border-white/10 bg-white/8 p-6 shadow-2xl backdrop-blur">
                <Icon className="h-6 w-6 text-cyan-300" />
                <h2 className="mt-4 text-xl font-semibold">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/70">{card.description}</p>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default Home