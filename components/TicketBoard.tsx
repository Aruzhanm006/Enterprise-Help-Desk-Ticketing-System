'use client';

import { useEffect, useMemo, useState } from 'react';
import { Language, localeMap, translations } from '@/lib/i18n';

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type Ticket = {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  requester: string;
  assignee?: User | null;
  createdAt: string;
};

const priorityStyles: Record<Ticket['priority'], string> = {
  LOW: 'bg-emerald-500/20 text-emerald-300',
  MEDIUM: 'bg-amber-500/20 text-amber-300',
  HIGH: 'bg-orange-500/20 text-orange-300',
  CRITICAL: 'bg-rose-500/20 text-rose-300',
};

const statusStyles: Record<Ticket['status'], string> = {
  OPEN: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200',
  IN_PROGRESS: 'border-blue-400/30 bg-blue-500/10 text-blue-200',
  RESOLVED: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  CLOSED: 'border-slate-500/30 bg-slate-600/10 text-slate-200',
};

const statuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
const categories = ['Application', 'Infrastructure', 'Security', 'Access', 'Other'] as const;

type Props = {
  language: Language;
};

function formatDate(dateString: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString));
}

export default function TicketBoard({ language }: Props) {
  const t = translations[language];
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentAgentId, setCurrentAgentId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    title: '',
    description: '',
    category: 'Application',
    priority: 'MEDIUM',
    requester: 'Anonymous',
    assigneeId: null as number | null,
  });

  function getCategoryLabel(category: string) {
    return t.categories[category] ?? category;
  }

  async function loadTickets() {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/tickets');
      if (!response.ok) {
        throw new Error(t.errors.loadTickets);
      }
      const data: Ticket[] = await response.json();
      setTickets(data);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t.errors.unexpected);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    try {
      const response = await fetch('/api/users');
      if (!response.ok) {
        throw new Error(t.errors.loadUsers);
      }
      const data: User[] = await response.json();
      setUsers(data);
      if (data.length > 0 && currentAgentId === null) {
        setCurrentAgentId(data[0].id);
        setFormState((state) => ({ ...state, assigneeId: data[0].id }));
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t.errors.loadUsers);
    }
  }

  useEffect(() => {
    loadUsers();
    loadTickets();
  }, []);

  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((ticket) => ticket.status === 'OPEN').length,
      inProgress: tickets.filter((ticket) => ticket.status === 'IN_PROGRESS').length,
      resolved: tickets.filter((ticket) => ticket.status === 'RESOLVED').length,
      closed: tickets.filter((ticket) => ticket.status === 'CLOSED').length,
    }),
    [tickets]
  );

  async function updateTicket(id: number, update: { status?: string; assigneeId?: number | null }) {
    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.error ?? t.errors.updateTicket);
      }

      await loadTickets();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t.errors.unexpected);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!formState.title.trim() || !formState.description.trim()) {
      setErrorMessage(t.errors.titleDescription);
      return;
    }

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formState,
          assigneeId: formState.assigneeId ?? currentAgentId,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.error ?? t.errors.createTicket);
      }
      setFormState({
        title: '',
        description: '',
        category: 'Application',
        priority: 'MEDIUM',
        requester: 'Anonymous',
        assigneeId: currentAgentId,
      });
      await loadTickets();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t.errors.unexpected);
    }
  }

  const currentAgent = users.find((user) => user.id === currentAgentId);

  return (
    <div className="grid gap-8 xl:grid-cols-[1.05fr_0.65fr]">
      <section className="glass-panel p-6 lg:p-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300/80">{t.board.overviewBadge}</p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-100">{t.board.overviewTitle}</h2>
          </div>
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
            {loading ? t.board.refreshing : t.board.queueCount(stats.total)}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-700/70 bg-slate-950/80 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{t.board.statOpen}</p>
            <p className="mt-4 text-3xl font-semibold text-cyan-100">{stats.open}</p>
          </div>
          <div className="rounded-3xl border border-slate-700/70 bg-slate-950/80 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{t.board.statInProgress}</p>
            <p className="mt-4 text-3xl font-semibold text-sky-100">{stats.inProgress}</p>
          </div>
          <div className="rounded-3xl border border-slate-700/70 bg-slate-950/80 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{t.board.statResolved}</p>
            <p className="mt-4 text-3xl font-semibold text-emerald-100">{stats.resolved}</p>
          </div>
          <div className="rounded-3xl border border-slate-700/70 bg-slate-950/80 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{t.board.statClosed}</p>
            <p className="mt-4 text-3xl font-semibold text-slate-100">{stats.closed}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{t.board.activeAgent}</p>
            <p className="mt-2 text-lg font-semibold text-slate-100">{currentAgent?.name ?? 'Loading...'}</p>
          </div>
          <div className="rounded-3xl border border-slate-700/70 bg-slate-950/80 p-4">
            <label className="text-sm uppercase tracking-[0.18em] text-slate-400">
              {t.board.switchAgent}
            </label>
            <select
              value={currentAgentId ?? ''}
              onChange={(event) => {
                const id = Number(event.target.value);
                setCurrentAgentId(id || null);
                setFormState((state) => ({ ...state, assigneeId: id || null }));
              }}
              className="mt-3 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950/80">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-separate border-spacing-0 text-left text-sm">
              <thead className="bg-slate-900/90 text-slate-400">
                <tr>
                  <th className="px-5 py-4">{t.board.table.ticket}</th>
                  <th className="px-5 py-4">{t.board.table.category}</th>
                  <th className="px-5 py-4">{t.board.table.priority}</th>
                  <th className="px-5 py-4">{t.board.table.status}</th>
                  <th className="px-5 py-4">{t.board.table.assigned}</th>
                  <th className="px-5 py-4">{t.board.table.requester}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                      {t.board.loadingTickets}
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                      {t.board.noTickets}
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => {
                    const canUpdateStatus = ticket.assignee?.id === currentAgentId;
                    return (
                      <tr key={ticket.id} className="border-t border-slate-800/80">
                        <td className="px-5 py-5 text-slate-100">
                          <div className="font-semibold">{ticket.title}</div>
                          <p className="mt-1 text-sm text-slate-500">{formatDate(ticket.createdAt, localeMap[language])}</p>
                        </td>
                        <td className="px-5 py-5 text-slate-300">{getCategoryLabel(ticket.category)}</td>
                        <td className="px-5 py-5">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[ticket.priority]}`}>
                            {t.priorities[ticket.priority]}
                          </span>
                        </td>
                        <td className="px-5 py-5">
                          <select
                            value={ticket.status}
                            onChange={(event) => updateTicket(ticket.id, { status: event.target.value })}
                            disabled={!canUpdateStatus}
                            className="rounded-full border border-slate-700/70 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400/80 disabled:cursor-not-allowed disabled:opacity-50"
                            title={!canUpdateStatus ? t.board.statusLocked : ''}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {t.statuses[status]}
                              </option>
                            ))}
                          </select>
                        </td>
                      <td className="px-5 py-5 text-slate-300">
                        <select
                          value={ticket.assignee?.id ?? ''}
                          onChange={(event) => {
                            const assigneeId = event.target.value ? Number(event.target.value) : null;
                            updateTicket(ticket.id, { assigneeId });
                          }}
                          className="w-full rounded-3xl border border-slate-700/70 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400/80"
                        >
                          <option value="">{t.board.unassigned}</option>
                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-5 text-slate-300">{ticket.requester}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="glass-panel p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/80">{t.board.newTicketBadge}</p>
            <h3 className="mt-3 text-2xl font-semibold text-slate-100">{t.board.newTicketTitle}</h3>
          </div>
          <div className="rounded-3xl bg-slate-950/80 px-4 py-2 text-sm text-slate-400 ring-1 ring-slate-700/80">
            {t.board.bestPractice}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-300">{t.board.requester}</span>
              <input
                value={formState.requester}
                onChange={(event) => setFormState({ ...formState, requester: event.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
                placeholder={t.board.requesterPlaceholder}
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-300">{t.board.category}</span>
              <select
                value={formState.category}
                onChange={(event) => setFormState({ ...formState, category: event.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
              >
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {t.categories[value] ?? value}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-300">{t.board.priority}</span>
              <select
                value={formState.priority}
                onChange={(event) => setFormState({ ...formState, priority: event.target.value as Ticket['priority'] })}
                className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
              >
                {priorities.map((value) => (
                  <option key={value} value={value}>
                    {t.priorities[value]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-300">{t.board.assignTo}</span>
              <select
                value={formState.assigneeId ?? ''}
                onChange={(event) =>
                  setFormState({
                    ...formState,
                    assigneeId: event.target.value ? Number(event.target.value) : null,
                  })
                }
                className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
              >
                <option value="">{t.board.autoAssign}</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-slate-300">{t.board.title}</span>
            <input
              value={formState.title}
              onChange={(event) => setFormState({ ...formState, title: event.target.value })}
              className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
              placeholder={t.board.titlePlaceholder}
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-300">{t.board.description}</span>
            <textarea
              value={formState.description}
              onChange={(event) => setFormState({ ...formState, description: event.target.value })}
              rows={5}
              className="mt-2 w-full rounded-3xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/80"
              placeholder={t.board.descriptionPlaceholder}
            />
          </label>

          {errorMessage ? (
            <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-3xl bg-cyan-400 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5"
          >
            {t.board.createButton}
          </button>
        </form>
      </section>
    </div>
  );
}
