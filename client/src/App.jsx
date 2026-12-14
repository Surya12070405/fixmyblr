import { useState, useEffect } from 'react';
import api from './api';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
const CATEGORIES = ['Pothole', 'Garbage', 'Water Supply', 'Streetlight', 'Lake Pollution', 'Other'];

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/auth/${mode}`, f);
      localStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (e) {
      setErr(e.response?.data?.message || 'Error');
    }
  };

  return (
    <form onSubmit={submit} style={{ maxWidth: 320, margin: '60px auto', display: 'grid', gap: 8 }}>
      <h2>FixMyBLR – {mode}</h2>
      {mode === 'register' && (
        <input placeholder="Name" onChange={e => setF({ ...f, name: e.target.value })} />
      )}
      <input placeholder="Email" onChange={e => setF({ ...f, email: e.target.value })} />
      <input type="password" placeholder="Password" onChange={e => setF({ ...f, password: e.target.value })} />
      <button>{mode}</button>
      <small style={{ color: 'red' }}>{err}</small>
      <a href="#" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New citizen? Register' : 'Have an account? Login'}
      </a>
    </form>
  );
}

function Complaints({ user }) {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ title: '', description: '', category: CATEGORIES[0], ward: '', address: '' });

  const load = () => api.get('/complaints').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  const create = async e => { e.preventDefault(); await api.post('/complaints', f); load(); };
  const update = async (id, status) => { await api.patch(`/complaints/${id}/status`, { status }); load(); };

  return (
    <div>
      {user.role === 'citizen' && (
        <form onSubmit={create} style={{ display: 'grid', gap: 6, maxWidth: 400 }}>
          <h3>Report an issue</h3>
          <input placeholder="Title" onChange={e => setF({ ...f, title: e.target.value })} required />
          <textarea placeholder="Description" onChange={e => setF({ ...f, description: e.target.value })} required />
          <select onChange={e => setF({ ...f, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input placeholder="Ward (e.g. Koramangala)" onChange={e => setF({ ...f, ward: e.target.value })} required />
          <input placeholder="Address / landmark" onChange={e => setF({ ...f, address: e.target.value })} />
          <button>Submit</button>
        </form>
      )}

      <h3>
        {user.role === 'citizen' ? 'My complaints' : user.role === 'official' ? `Ward: ${user.ward}` : 'All complaints'}
      </h3>

      {list.map(c => (
        <div key={c._id} style={{ border: '1px solid #ccc', padding: 8, margin: '8px 0' }}>
          <b>{c.title}</b> · {c.category} · {c.ward} · <i>{c.status}</i>
          <p>{c.description}</p>
          {user.role !== 'citizen' && (
            <select value={c.status} onChange={e => update(c._id, e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [o, setO] = useState({ name: '', email: '', password: '', ward: '' });

  useEffect(() => { api.get('/admin/stats').then(r => setStats(r.data)); }, []);

  const add = async e => {
    e.preventDefault();
    await api.post('/admin/officials', o);
    alert('Official created');
  };

  return (
    <div>
      <h3>Admin: create official</h3>
      <form onSubmit={add} style={{ display: 'grid', gap: 6, maxWidth: 320 }}>
        {['name', 'email', 'password', 'ward'].map(k => (
          <input key={k} placeholder={k} onChange={e => setO({ ...o, [k]: e.target.value })} />
        ))}
        <button>Create</button>
      </form>
      <h3>Stats</h3>
      <pre>{JSON.stringify(stats, null, 2)}</pre>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api.get('/auth/me')
      .then(r => setUser(r.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <p>Loading…</p>;
  if (!user) return <Auth onLogin={setUser} />;

  return (
    <div style={{ maxWidth: 800, margin: 'auto', padding: 16 }}>
      <h2>FixMyBLR <small>({user.role}: {user.name})</small></h2>
      <button onClick={() => { localStorage.removeItem('token'); setUser(null); }}>Logout</button>
      {user.role === 'admin' && <AdminPanel />}
      <Complaints user={user} />
    </div>
  );
}
