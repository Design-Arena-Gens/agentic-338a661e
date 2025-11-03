"use client";

import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import type { ResearchInsight } from "@/lib/research-agent";

type FormState = {
  productName: string;
  productDescription: string;
  targetAudience: string;
  primaryGoal: string;
  differentiators: string;
  competitors: string;
  researchQuestions: string;
};

const preset: FormState = {
  productName: "Signal Ledger",
  productDescription:
    "An AI copilot that ingests fragmented customer feedback, support tickets, and community chatter to surface emerging product opportunities for SaaS teams.",
  targetAudience:
    "Series A-B B2B SaaS product and revenue leaders in North America who own roadmap decisions and expansion metrics.",
  primaryGoal: "Prioritize roadmap bets that accelerate net revenue retention.",
  differentiators:
    "Uses proprietary signal clustering tuned for recurring revenue models and pushes actionable briefs, not dashboards.",
  competitors: "Dovetail, Productboard, DIY spreadsheets",
  researchQuestions:
    "How do teams currently validate which customer signals make it onto the roadmap?",
};

type InsightCache = {
  insight: ResearchInsight;
  provider: string;
};

const initialForm: FormState = {
  productName: "",
  productDescription: "",
  targetAudience: "",
  primaryGoal: "",
  differentiators: "",
  competitors: "",
  researchQuestions: "",
};

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insightCache, setInsightCache] = useState<InsightCache | null>(null);

  const isReadyToSubmit = useMemo(() => {
    return (
      form.productName.trim() &&
      form.productDescription.trim() &&
      form.targetAudience.trim() &&
      form.primaryGoal.trim()
    );
  }, [form]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isReadyToSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Failed to generate insights.");
      }

      const payload = (await response.json()) as InsightCache;
      setInsightCache(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const providerLabel = useMemo(() => {
    if (!insightCache) {
      return null;
    }
    if (insightCache.provider === "openai") {
      return "Generated with OpenAI";
    }
    if (insightCache.provider === "openai-fallback") {
    return "OpenAI unavailable - heuristic playbook applied";
    }
    return "Heuristic product research playbook";
  }, [insightCache]);

  function applyPreset() {
    setForm(preset);
    setInsightCache(null);
    setError(null);
  }

  function resetForm() {
    setForm(initialForm);
    setInsightCache(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20 font-[var(--font-geist-sans)] text-slate-100">
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-16 sm:px-8 md:pt-20">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 p-[1px] shadow-2xl shadow-purple-900/40">
          <div className="rounded-[calc(1.5rem-1px)] bg-slate-950/90 px-6 pb-8 pt-10 sm:px-10 sm:pb-12 sm:pt-12">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl space-y-4">
                <p className="text-sm uppercase tracking-[0.28em] text-purple-300">
                  AI product research pilot
                </p>
                <h1 className="text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-[1.05]">
                  Spin up strategy-grade research briefs for emerging digital products.
                </h1>
                <p className="text-base text-slate-300 sm:text-lg">
                  Drop your product concept and the agent synthesizes personas, market
                  signals, competitor heatmaps, and next research moves in under a
                  minute. Perfect for founders, strategists, and growth teams.
                </p>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300 shadow-lg">
                <p className="font-medium text-slate-200">Agent cadence</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    Strategic insights in seconds
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    Optional OpenAI boost when configured
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    Export-ready sections
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.2fr),minmax(0,1fr)]">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-purple-900/20 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Product research intake
                  </h2>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={applyPreset}
                      className="rounded-full border border-purple-500/40 bg-purple-600/10 px-4 py-2 text-xs font-medium uppercase tracking-wide text-purple-200 transition hover:border-purple-500/70 hover:bg-purple-500/20"
                    >
                      Load sample brief
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-full border border-slate-700 px-4 py-2 text-xs font-medium uppercase tracking-wide text-slate-300 transition hover:border-slate-500 hover:text-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="grid gap-4">
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">Product name</span>
                    <input
                      value={form.productName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          productName: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="What are you building?"
                      required
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      What makes this product powerful?
                    </span>
                    <textarea
                      value={form.productDescription}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          productDescription: event.target.value,
                        }))
                      }
                      className="min-h-[120px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="Explain the product, core workflow, and any leverage the agent should know about."
                      required
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      Target audience
                    </span>
                    <textarea
                      value={form.targetAudience}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          targetAudience: event.target.value,
                        }))
                      }
                      className="min-h-[90px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="Who feels the pain today? Mention stage, role, geo, motivation."
                      required
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      Primary outcome you need
                    </span>
                    <textarea
                      value={form.primaryGoal}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          primaryGoal: event.target.value,
                        }))
                      }
                      className="min-h-[90px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="Describe the north star metric or strategic win you're chasing."
                      required
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      Differentiators or unfair advantages
                    </span>
                    <textarea
                      value={form.differentiators}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          differentiators: event.target.value,
                        }))
                      }
                      className="min-h-[80px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="Optional - proprietary data, unique channel, etc."
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      Known competitors or alternatives
                    </span>
                    <textarea
                      value={form.competitors}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          competitors: event.target.value,
                        }))
                      }
                      className="min-h-[80px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder="List comma-separated or on new lines."
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-200">
                      Priority research question
                    </span>
                    <textarea
                      value={form.researchQuestions}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          researchQuestions: event.target.value,
                        }))
                      }
                      className="min-h-[80px] w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
                      placeholder='Optional - e.g. "Which segments have urgency right now?"'
                    />
                  </label>
                </div>
                {error ? (
                  <p className="rounded-lg border border-rose-600/60 bg-rose-900/20 px-4 py-3 text-sm text-rose-200">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={!isReadyToSubmit || isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:from-purple-400 hover:via-fuchsia-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-2 w-2 animate-ping rounded-full bg-white" />
                      Synthesizing brief...
                    </>
                  ) : (
                    "Generate research brief"
                  )}
                </button>
              </form>
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl border border-purple-800/40 bg-purple-950/20 p-6 shadow-xl shadow-purple-900/30">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.28em] text-purple-200">
                    Agent output canvas
                  </h2>
                  <p className="mt-3 text-sm text-purple-100/80">
                    Results land here. Load the sample brief to see the playbook in
                    action, then tailor it with your own context.
                  </p>
                  {providerLabel ? (
                    <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-purple-500/50 bg-purple-500/10 px-4 py-2 text-[0.75rem] font-medium uppercase tracking-wide text-purple-100">
                      <span className="h-2 w-2 rounded-full bg-purple-300" />
                      {providerLabel}
                    </p>
                  ) : null}
                </div>
                <div className="flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
                  {isSubmitting ? (
                    <LoadingSkeleton />
                  ) : insightCache ? (
                    <InsightLayout insight={insightCache.insight} />
                  ) : (
                    <EmptyState />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 px-8 text-center text-slate-400">
      <div className="flex size-14 items-center justify-center rounded-full border border-slate-800 bg-slate-900/80">
        <svg
          className="size-6 text-slate-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            d="M4 7.5C4 5.567 5.567 4 7.5 4h2a1.5 1.5 0 0 1 1.5 1.5V7a1 1 0 0 0 1 1h1.5A2 2 0 0 1 15 10v1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 19h10a1 1 0 0 0 1-1v-5a2 2 0 0 0-2-2H9a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 8h.01M8.5 17h.01M12 17h.01M15.5 17h.01"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="max-w-md space-y-2">
        <h3 className="text-lg font-semibold text-slate-200">
          Your research deck is one click away.
        </h3>
        <p>
          Fill the intake on the left and let the agent surface personas, market
          signals, and research next steps grounded in product strategy best practices.
        </p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid h-full animate-pulse gap-4 bg-slate-950/80 p-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-slate-800/80 bg-slate-900/90 p-4"
        >
          <div className="h-4 w-32 rounded bg-slate-800/60" />
          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-slate-800/40" />
            <div className="h-3 w-5/6 rounded bg-slate-800/40" />
            <div className="h-3 w-2/3 rounded bg-slate-800/40" />
          </div>
        </div>
      ))}
    </div>
  );
}

function InsightLayout({ insight }: { insight: ResearchInsight }) {
  return (
    <div className="grid gap-4 bg-slate-950/80 p-6 md:grid-cols-2">
      <InsightCard title="Executive Summary">
        <p className="text-sm text-slate-200">{insight.summary}</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-200">
          Opportunity score: {insight.opportunityScore}/100
        </div>
      </InsightCard>
      <InsightCard title="Market Signals">
        <ul className="space-y-2 text-sm text-slate-200">
          {insight.marketSignals.map((signal, index) => (
            <li key={index} className="flex gap-2">
              <span className="mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-purple-300" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </InsightCard>
      <InsightCard title="Personas to rally">
        <div className="space-y-4">
          {insight.personas.map((persona) => (
            <div
              key={persona.title}
              className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <p className="text-sm font-semibold text-slate-100">{persona.title}</p>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Pain points
                </p>
                <ul className="mt-1 space-y-1 text-sm text-slate-200">
                  {persona.painPoints.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Buying triggers
                </p>
                <ul className="mt-1 space-y-1 text-sm text-slate-200">
                  {persona.buyingTriggers.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </InsightCard>
      <InsightCard title="Competitor heatmap">
        <div className="space-y-3">
          {insight.competitorBriefs.map((competitor) => (
            <div
              key={competitor.name}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <p className="text-sm font-semibold text-slate-100">{competitor.name}</p>
              <div className="mt-3 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-emerald-300">
                    Strengths
                  </p>
                  <ul className="mt-1 space-y-1">
                    {competitor.strengths.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-rose-300">
                    Gaps
                  </p>
                  <ul className="mt-1 space-y-1">
                    {competitor.weaknesses.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </InsightCard>
      <InsightCard title="Feature bets to test">
        <div className="space-y-4">
          {insight.recommendedFeatures.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <p className="text-sm font-semibold text-slate-100">{feature.title}</p>
              <p className="mt-2 text-sm text-slate-200">{feature.rationale}</p>
              <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">
                Success metric
              </p>
              <p className="text-sm text-slate-200">{feature.successMetric}</p>
            </div>
          ))}
        </div>
      </InsightCard>
      <InsightCard title="Go-to-market plays">
        <ul className="space-y-2 text-sm text-slate-200">
          {insight.goToMarketMoves.map((move) => (
            <li key={move} className="flex gap-2">
              <span className="mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-fuchsia-300" />
              <span>{move}</span>
            </li>
          ))}
        </ul>
      </InsightCard>
      <InsightCard title="Risks to watch">
        <ul className="space-y-2 text-sm text-slate-200">
          {insight.riskWatchlist.map((risk) => (
            <li key={risk} className="flex gap-2">
              <span className="mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-rose-300" />
              <span>{risk}</span>
            </li>
          ))}
        </ul>
      </InsightCard>
      <InsightCard title="Next research loops">
        <ul className="space-y-2 text-sm text-slate-200">
          {insight.researchFollowUps.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-amber-300" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </InsightCard>
    </div>
  );
}

function InsightCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/40">
      <header className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
          {title}
        </h3>
        <span className="inline-flex h-2 w-2 rounded-full bg-slate-500" />
      </header>
      <div className="text-sm text-slate-200">{children}</div>
    </section>
  );
}
