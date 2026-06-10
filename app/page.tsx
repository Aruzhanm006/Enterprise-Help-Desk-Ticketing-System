'use client';

import { useState } from 'react';
import TicketBoard from '@/components/TicketBoard';
import { languageOptions, Language, translations } from '@/lib/i18n';

export default function Home() {
  const [language, setLanguage] = useState<Language>('en');
  const t = translations[language];

  return (
    <main className="min-h-screen px-6 py-10">
      <section className="mx-auto max-w-7xl">
        <div className="mb-10 rounded-3xl glass-panel p-8 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-semibold uppercase tracking-[0.3em] text-cyan-300/80">
                {t.page.badge}
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
                {t.page.title}
              </h1>
              <p className="mt-4 max-w-2xl text-slate-300 sm:text-lg">
                {t.page.description}
              </p>
            </div>
            <div className="rounded-3xl bg-slate-950/70 p-6 shadow-xl shadow-slate-950/20 ring-1 ring-slate-700/60 sm:w-96">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-cyan-300/80">{t.page.focusBadge}</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">{t.page.focusTitle}</h2>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.24em] text-slate-400" htmlFor="language-select">
                    {t.board.languageLabel}
                  </label>
                  <select
                    id="language-select"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value as Language)}
                    className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-slate-100 outline-none transition focus:border-cyan-400/80"
                  >
                    {languageOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mt-3 text-slate-400">{t.page.focusText}</p>
            </div>
          </div>
        </div>

        <TicketBoard language={language} />
      </section>
    </main>
  );
}
