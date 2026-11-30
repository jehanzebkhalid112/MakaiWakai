'use client';

import { useEffect, useState } from 'react';
import { adminFetch, jsonHeaders } from './adminUtils';
import { formatDate, formatDateTime } from '@/lib/dates';

interface Message {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}
interface Subscriber { id: number; email: string; consent: number; status: string; created_at: string }

export default function InboxPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await adminFetch<{ messages: Message[]; subscribers: Subscriber[] }>('/api/admin/inbox');
      setMessages(data.messages); setSubscribers(data.subscribers);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load inbox.'); }
  };
  useEffect(() => { void load(); }, []);

  const mark = async (id: number, status: string) => {
    try {
      await adminFetch('/api/admin/inbox', { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify({ id, status }) });
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update message.'); }
  };

  return (
    <div className="space-y-6">
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Contact messages ({messages.length})</h3>
        {messages.length === 0 && <p className="mt-3 text-sm text-chocolate/60">No messages yet.</p>}
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {messages.map((message) => (
            <article key={message.id} className={`rounded-2xl border-2 p-4 ${message.status === 'new' ? 'border-chocolate bg-sunshine/40' : 'border-chocolate/15 bg-cream/40'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h4 className="font-display font-bold">{message.subject}</h4><p className="text-xs text-chocolate/55">{message.name} · {message.email}{message.phone ? ` · ${message.phone}` : ''}</p></div>
                <span className="sticker-label">{message.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-chocolate/75">{message.message}</p>
              <p className="mt-2 text-[11px] text-chocolate/50">{formatDateTime(message.created_at)}</p>
              {message.status === 'new' && <button type="button" onClick={() => mark(message.id, 'read')} className="btn-outline btn-small mt-3">Mark as read</button>}
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Newsletter subscribers ({subscribers.length})</h3>
        {subscribers.length === 0 ? <p className="mt-3 text-sm text-chocolate/60">No subscribers yet.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="data-table w-full min-w-[500px]">
              <thead><tr><th>Email</th><th>Consent</th><th>Status</th><th>Joined</th></tr></thead>
              <tbody>{subscribers.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td>{subscriber.consent ? 'Yes' : 'No'}</td><td>{subscriber.status}</td><td>{formatDate(subscriber.created_at)}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
