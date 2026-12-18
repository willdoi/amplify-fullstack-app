import { useEffect, useState } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../amplify/data/resource';

const client = generateClient<Schema>();

type Note = Schema['Note']['type'];

function App({ signOut, user }: { signOut?: () => void; user?: { signInDetails?: { loginId?: string } } }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sub = client.models.Note.observeQuery().subscribe({
      next: ({ items }) => {
        setNotes([...items]);
        setLoading(false);
      },
    });
    return () => sub.unsubscribe();
  }, []);

  async function addNote() {
    const content = draft.trim();
    if (!content) return;
    await client.models.Note.create({ content });
    setDraft('');
  }

  async function deleteNote(id: string) {
    await client.models.Note.delete({ id });
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>全栈笔记应用</h1>
          <p>AWS Amplify · Cognito 登录 + AppSync/DynamoDB 数据库</p>
        </div>
        <div className="user">
          <span>{user?.signInDetails?.loginId ?? '用户'}</span>
          <button onClick={signOut}>退出登录</button>
        </div>
      </header>

      <main className="main">
        <div className="composer">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
            placeholder="写点什么，然后按回车…"
          />
          <button onClick={addNote}>添加</button>
        </div>

        {loading ? (
          <p className="empty">正在加载笔记…</p>
        ) : notes.length === 0 ? (
          <p className="empty">还没有笔记，添加第一条吧。</p>
        ) : (
          <ul className="notes">
            {notes.map((note) => (
              <li key={note.id}>
                <span>{note.content}</span>
                <button onClick={() => deleteNote(note.id)}>删除</button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default App;
