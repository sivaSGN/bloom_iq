import React, { useEffect, useState } from 'react';
import { ArrowRight, MessageSquare, Plus } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { ChatMessage, ChatSession, Course } from '../types';

export function KaiChatPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function loadInitial() {
    try {
      const [cRes, sRes] = await Promise.all([
        apiFetch<{ courses: Course[] }>('/courses'),
        apiFetch<{ sessions: ChatSession[] }>('/kai/sessions')
      ]);
      setCourses(cRes.courses);
      setSessions(sRes.sessions);
      if (cRes.courses.length > 0) setSelectedCourseId(cRes.courses[0].id);
      if (sRes.sessions.length > 0) {
        await openSession(sRes.sessions[0].id);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load Kai workspace');
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  async function openSession(id: string) {
    try {
      const res = await apiFetch<{ session: ChatSession }>(`/kai/sessions/${id}`);
      setActiveSession(res.session);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load conversation');
    }
  }

  async function handleNewChat() {
    if (!selectedCourseId) {
      showToast('Create a course first to start a Kai session.');
      return;
    }
    try {
      const res = await apiFetch<{ session: ChatSession }>('/kai/sessions', {
        method: 'POST',
        body: JSON.stringify({ courseId: selectedCourseId })
      });
      setSessions((prev) => [res.session, ...prev]);
      setActiveSession(res.session);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to start chat');
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    let sessionId = activeSession?.id;
    if (!sessionId) {
      if (!selectedCourseId) {
        showToast('Select a course first.');
        return;
      }
      const created = await apiFetch<{ session: ChatSession }>('/kai/sessions', {
        method: 'POST',
        body: JSON.stringify({ courseId: selectedCourseId })
      });
      setSessions((prev) => [created.session, ...prev]);
      setActiveSession(created.session);
      sessionId = created.session.id;
    }

    const text = message.trim();
    setMessage('');
    setSending(true);
    try {
      const res = await apiFetch<{ userMessage: ChatMessage; assistantMessage: ChatMessage }>(
        `/kai/sessions/${sessionId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ message: text })
        }
      );

      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...(prev.messages || []), res.userMessage, res.assistantMessage]
            }
          : prev
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kai failed to respond');
      setMessage(text);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="page-eyebrow">AI ASSISTANCE</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Kai Assistant</h1>
          <p className="page-subtitle">
            Ask questions grounded in your uploaded course PDFs via pgvector and Gemini Flash.
          </p>
        </div>
      </div>

      <section className="chat-layout">
        <aside className="chat-side">
          <label className="field" style={{ marginBottom: 10 }}>
            Course Context
            <select
              className="input-select"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn-soft chat-new" type="button" onClick={handleNewChat}>
            <Plus size={16} /> New chat
          </button>

          <h3>Conversations</h3>
          {sessions.length === 0 ? (
            <div className="chat-history-empty">No conversations yet.</div>
          ) : (
            <div style={{ display: 'grid', gap: 6, overflowY: 'auto' }}>
              {sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openSession(s.id)}
                  className={`nav-link ${activeSession?.id === s.id ? 'active' : ''}`}
                  style={{ textAlign: 'left', width: '100%' }}
                >
                  <span className="nav-label">{s.title}</span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <div className="chat-main">
          {!activeSession || !activeSession.messages?.length ? (
            <div className="chat-center">
              <div>
                <div className="chat-orb">
                  <MessageSquare size={22} />
                </div>
                <h2>Ask Kai about your course PDFs</h2>
                <p>
                  Select a course and ask a question. Kai retrieves relevant passages from indexed
                  course materials and cites page numbers.
                </p>
              </div>
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 14
              }}
            >
              {activeSession.messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.role === 'USER' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    padding: '12px 16px',
                    borderRadius: 14,
                    background: m.role === 'USER' ? 'var(--accent)' : 'var(--surface-soft)',
                    color: m.role === 'USER' ? '#fff' : 'var(--ink)',
                    border: m.role === 'USER' ? 'none' : '1px solid var(--border)'
                  }}
                >
                  <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
                  {m.citations && m.citations.length > 0 && (
                    <div
                      style={{
                        marginTop: 10,
                        paddingTop: 8,
                        borderTop: '1px solid var(--border-soft)',
                        fontSize: 12,
                        color: 'var(--muted)'
                      }}
                    >
                      Sources:{' '}
                      {m.citations
                        .map((c) => `${c.file_name} (p.${c.page_number})`)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <form className="chat-compose" onSubmit={handleSend}>
            <textarea
              placeholder="Ask a question about uploaded course materials…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? 'Thinking…' : 'Send'} <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
