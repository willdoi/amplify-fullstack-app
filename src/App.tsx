import { useEffect, useState } from 'react';
import { backend, isConfigured } from './backend';

type Note = { id: string; content: string; created_at?: string };
type SessionUser = { email?: string; name?: string };

function errMsg(error: unknown): string {
  if (error && typeof error === 'object') {
    const e = error as { message?: string; code?: string };
    return e.message || e.code || JSON.stringify(error);
  }
  return String(error);
}

function AuthScreen({ onAuth }: { onAuth: (user: SessionUser) => void }) {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!isConfigured()) {
    return (
      <div className="auth-card">
        <h1>配置未完成</h1>
        <p className="hint">未检测到后端连接信息（AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY）。请在启用后端的 Amplify 环境中重新部署。</p>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (mode === 'signUp') {
        const { data, error } = await backend.auth.signUp.email({ email, password, name: email.split('@')[0] });
        if (error) { setError(errMsg(error)); return; }
        if (data?.session) {
          onAuth({ email });
        } else {
          setMessage('注册成功，请查收验证邮件后登录。');
          setMode('signIn');
        }
      } else {
        const { data, error } = await backend.auth.signIn.email({ email, password });
        if (error) { setError(errMsg(error)); return; }
        onAuth({ email, name: (data?.user as { name?: string } | undefined)?.name });
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <h1>{mode === 'signIn' ? '登录' : '创建账号'}</h1>
      <p className="hint">AWS Amplify Gen 3 全栈笔记应用</p>
      <label>邮箱
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
      </label>
      <label>密码
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="至少 8 位" />
      </label>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}
      <button type="submit" disabled={busy}>{busy ? '请稍候…' : mode === 'signIn' ? '登录' : '注册'}</button>
      <button type="button" className="link" onClick={() => { setMode(mode === 'signIn' ? 'signUp' : 'signIn'); setError(''); setMessage(''); }}>
        {mode === 'signIn' ? '没有账号？去注册' : '已有账号？去登录'}
      </button>
    </form>
  );
}

function NotesApp({ user, onSignOut }: { user: SessionUser; onSignOut: () => void }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    const { data, error } = await backend.from('notes').select('*');
    if (error) { setError(errMsg(error)); return; }
    setNotes((data ?? []) as Note[]);
  }

  useEffect(() => { void load(); }, []);

  async function add() {
    const content = draft.trim();
    if (!content) return;
    setBusy(true);
    setError('');
    const { error } = await backend.from('notes').insert({ content });
    setBusy(false);
    if (error) { setError(errMsg(error)); return; }
    setDraft('');
    await load();
  }

  async function remove(id: string) {
    setError('');
    const { error } = await backend.from('notes').delete().eq('id', id);
    if (error) { setError(errMsg(error)); return; }
    await load();
  }

  async function signOut() {
    await backend.auth.signOut();
    onSignOut();
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>全栈笔记应用</h1>
          <p>AWS Amplify Gen 3 · PostgreSQL + 登录 + Data API</p>
        </div>
        <div className="user">
          <span>{user.email ?? user.name ?? '用户'}</span>
          <button onClick={() => void signOut()}>退出登录</button>
        </div>
      </header>
      <main className="main">
        <div className="composer">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void add()} placeholder="写点什么，然后按回车…" />
          <button onClick={() => void add()} disabled={busy}>{busy ? '添加中…' : '添加'}</button>
        </div>
        {error && <p className="error">{error}</p>}
        {notes.length === 0 ? (
          <p className="empty">还没有笔记，添加第一条吧。</p>
        ) : (
          <ul className="notes">
            {notes.map((n) => (
              <li key={n.id}>
                <span>{n.content}</span>
                <button onClick={() => void remove(n.id)}>删除</button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!isConfigured()) { setChecking(false); return; }
    backend.auth.getSession()
      .then(({ data }) => {
        const u = (data as { user?: SessionUser } | undefined)?.user;
        if (u) setUser(u);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="auth-card"><p>正在加载…</p></div>;
  if (!user) return <AuthScreen onAuth={setUser} />;
  return <NotesApp user={user} onSignOut={() => setUser(null)} />;
}
