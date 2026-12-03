import { useState } from 'react';
import {
  Utensils,
  Globe,
  GitBranch,
  Database,
  ShieldCheck,
  Play,
  RotateCcw,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

type VizTab = 'restaurant' | 'http' | 'middleware' | 'mongodb' | 'jwt';

interface Toy {
  id: number;
  name: string;
  category: string;
  price: number;
}

const INITIAL_TOYS: Toy[] = [
  { id: 1, name: 'Robo Dog', category: 'Robotics', price: 25 },
  { id: 2, name: 'Lego Train', category: 'Blocks', price: 40 },
  { id: 3, name: 'RC Drone', category: 'Robotics', price: 65 },
  { id: 4, name: 'Wooden Castle', category: 'Blocks', price: 30 },
];

const RESTAURANT_STEPS = [
  { actor: 'Customer (Browser)', action: 'Clicks "Order Toy" -> Sends HTTP Request', badge: 'Client' },
  { actor: 'Waiter (Express API)', action: 'Takes order to the kitchen & validates request', badge: 'API' },
  { actor: 'Kitchen (Node.js Server)', action: 'Processes business logic & checks inventory', badge: 'Server' },
  { actor: 'Fridge (MongoDB / MySQL)', action: 'Fetches or updates toy data in storage', badge: 'Database' },
  { actor: 'Waiter (Express API)', action: 'Delivers JSON response (200 OK) back to Customer', badge: 'Response' },
];

const JWT_STEPS = [
  '1. User submits email & password via POST /login',
  '2. Server verifies password hash with bcrypt.compare()',
  '3. Server signs JWT with Header + Payload + SECRET_KEY',
  '4. Server sends JWT token back to Client',
  '5. Client stores token & sends Authorization: Bearer <token>',
  '6. Auth Middleware extracts token from header',
  '7. jwt.verify(token, SECRET_KEY) validates signature & expiry',
  '8. req.user = decoded; next() grants access to protected route!',
];

export function VisualizersView() {
  const [tab, setTab] = useState<VizTab>('restaurant');

  // 1. Restaurant state
  const [restStep, setRestStep] = useState(0);

  // 2. HTTP Toy Shop state
  const [toys, setToys] = useState<Toy[]>(INITIAL_TOYS);
  const [httpLog, setHttpLog] = useState<string>('Ready. Click an HTTP method below.');
  const [newToyName, setNewToyName] = useState('Space Rocket');
  const [newToyPrice, setNewToyPrice] = useState(35);

  // 3. Middleware state
  const [mwMode, setMwMode] = useState<'allow' | 'reject' | 'hang'>('allow');
  const [mwResult, setMwResult] = useState<string>('Choose a middleware behavior and click Run.');

  // 4. MongoDB Aggregation state
  const [aggStage, setAggStage] = useState<'raw' | 'match' | 'group'>('raw');

  // 5. JWT state
  const [jwtStep, setJwtStep] = useState(0);

  const runHttpMethod = (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE') => {
    if (method === 'GET') {
      setHttpLog(`GET /api/toys -> 200 OK (${toys.length} toys returned)`);
    } else if (method === 'POST') {
      const created: Toy = {
        id: Date.now(),
        name: newToyName || 'Mystery Toy',
        category: 'Robotics',
        price: Number(newToyPrice) || 20,
      };
      setToys((prev) => [...prev, created]);
      setHttpLog(`POST /api/toys -> 201 Created: ${JSON.stringify(created)}`);
    } else if (method === 'PUT') {
      setToys((prev) =>
        prev.map((t, i) => (i === 0 ? { ...t, name: 'Super Robo Dog', price: 50 } : t))
      );
      setHttpLog('PUT /api/toys/1 -> 200 OK (Replaced entire item #1)');
    } else if (method === 'PATCH') {
      setToys((prev) =>
        prev.map((t, i) => (i === 0 ? { ...t, price: t.price + 5 } : t))
      );
      setHttpLog('PATCH /api/toys/1 -> 200 OK (Updated only price +$5)');
    } else if (method === 'DELETE') {
      if (toys.length === 0) {
        setHttpLog('DELETE /api/toys -> 404 Not Found (Inventory empty)');
        return;
      }
      const removed = toys[toys.length - 1];
      setToys((prev) => prev.slice(0, -1));
      setHttpLog(`DELETE /api/toys/${removed.id} -> 200 OK (Removed ${removed.name})`);
    }
  };

  const runMiddleware = () => {
    if (mwMode === 'allow') {
      setMwResult('Logger -> Auth (next() called) -> Route Handler -> 200 OK { data: "Success" }');
    } else if (mwMode === 'reject') {
      setMwResult('Logger -> Auth (Token missing!) -> 401 Unauthorized { error: "Access Denied" }');
    } else {
      setMwResult('Logger -> Auth (Forgot next() and res.send()!) -> Request HANGS forever...');
    }
  };

  const groupedByCategory = Object.values(
    toys.reduce<Record<string, { category: string; count: number; totalPrice: number }>>(
      (acc, t) => {
        if (!acc[t.category]) {
          acc[t.category] = { category: t.category, count: 0, totalPrice: 0 };
        }
        acc[t.category].count += 1;
        acc[t.category].totalPrice += t.price;
        return acc;
      },
      {}
    )
  ).map((g) => ({
    ...g,
    avgPrice: Math.round((g.totalPrice / g.count) * 10) / 10,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sub-navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {[
          { id: 'restaurant', label: 'Client-Server Restaurant', icon: Utensils },
          { id: 'http', label: 'HTTP Toy Shop', icon: Globe },
          { id: 'middleware', label: 'Middleware next()', icon: GitBranch },
          { id: 'mongodb', label: 'MongoDB & Aggregation', icon: Database },
          { id: 'jwt', label: 'JWT 8-Step Flow', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab(item.id as VizTab)}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. Restaurant Analogy */}
      {tab === 'restaurant' && (
        <div className="card">
          <h2 style={{ margin: '0 0 8px 0' }}>Client-Server Restaurant Analogy</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0 0 18px 0' }}>
            Step through how a browser request travels through Express, Node.js, and the Database.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {RESTAURANT_STEPS.map((s, idx) => {
              const active = idx === restStep;
              return (
                <div
                  key={idx}
                  className="card-elevated"
                  style={{
                    borderColor: active ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                    background: active ? 'var(--accent-emerald-dim)' : 'var(--bg-elevated)',
                  }}
                >
                  <span className="badge badge-sky">{s.badge}</span>
                  <div style={{ fontWeight: 600, marginTop: 8 }}>{s.actor}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {s.action}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button
              className="btn btn-primary"
              onClick={() => setRestStep((prev) => (prev + 1) % RESTAURANT_STEPS.length)}
            >
              Next Step <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary" onClick={() => setRestStep(0)}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      )}

      {/* 2. HTTP Methods Toy Shop */}
      {tab === 'http' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: '0 0 6px 0' }}>HTTP Methods Toy Shop Simulator</h2>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                Test GET, POST, PUT, PATCH, and DELETE against a live in-memory Toy Shop inventory.
              </p>
            </div>
            <button className="btn btn-secondary" onClick={() => setToys(INITIAL_TOYS)}>
              <RotateCcw size={15} /> Reset Toys
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
            <input
              value={newToyName}
              onChange={(e) => setNewToyName(e.target.value)}
              placeholder="New toy name"
              style={{
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                padding: '7px 12px',
              }}
            />
            <input
              type="number"
              value={newToyPrice}
              onChange={(e) => setNewToyPrice(Number(e.target.value))}
              style={{
                width: 90,
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                padding: '7px 12px',
              }}
            />
            {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const).map((m) => (
              <button key={m} className="btn btn-secondary" onClick={() => runHttpMethod(m)}>
                {m}
              </button>
            ))}
          </div>

          <pre className="code-block" style={{ marginTop: 14, color: 'var(--accent-sky)' }}>
            {httpLog}
          </pre>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10, marginTop: 14 }}>
            {toys.map((t) => (
              <div key={t.id} className="card-elevated">
                <div style={{ fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {t.category} • ${t.price}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Middleware Pipeline */}
      {tab === 'middleware' && (
        <div className="card">
          <h2 style={{ margin: '0 0 8px 0' }}>Express Middleware next() Pipeline</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0 0 16px 0' }}>
            See what happens when middleware calls <code>next()</code>, rejects with 401, or forgets to respond.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <button
              className={`btn ${mwMode === 'allow' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setMwMode('allow')}
            >
              Allow (Call next())
            </button>
            <button
              className={`btn ${mwMode === 'reject' ? 'btn-amber' : 'btn-secondary'}`}
              onClick={() => setMwMode('reject')}
            >
              Reject (401 Unauthorized)
            </button>
            <button
              className={`btn ${mwMode === 'hang' ? 'btn-amber' : 'btn-secondary'}`}
              onClick={() => setMwMode('hang')}
            >
              Forgot next() (Hang)
            </button>
            <button className="btn btn-primary" onClick={runMiddleware}>
              <Play size={15} /> Run Request
            </button>
          </div>
          <pre
            className="code-block"
            style={{
              color: mwMode === 'allow' ? '#34d399' : mwMode === 'reject' ? '#fbbf24' : '#fb7185',
            }}
          >
            {mwResult}
          </pre>
        </div>
      )}

      {/* 4. MongoDB Aggregation */}
      {tab === 'mongodb' && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: '0 0 6px 0' }}>MongoDB CRUD & Aggregation Pipeline</h2>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                Visualize how <code>$match</code>, <code>$group</code>, <code>$sum</code>, and <code>$avg</code> transform documents.
              </p>
            </div>
            <span className="badge badge-amber">
              <AlertTriangle size={13} /> Simulated In-Browser Engine
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
            <button
              className={`btn ${aggStage === 'raw' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAggStage('raw')}
            >
              1. Raw Documents ({toys.length})
            </button>
            <button
              className={`btn ${aggStage === 'match' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAggStage('match')}
            >
              2. $match (price &gt;= 30)
            </button>
            <button
              className={`btn ${aggStage === 'group' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAggStage('group')}
            >
              3. $group ($sum & $avg)
            </button>
          </div>

          <pre className="code-block" style={{ marginTop: 14, color: '#34d399' }}>
            {aggStage === 'raw' && JSON.stringify(toys, null, 2)}
            {aggStage === 'match' && JSON.stringify(toys.filter((t) => t.price >= 30), null, 2)}
            {aggStage === 'group' && JSON.stringify(groupedByCategory, null, 2)}
          </pre>
        </div>
      )}

      {/* 5. JWT 8-Step Flow */}
      {tab === 'jwt' && (
        <div className="card">
          <h2 style={{ margin: '0 0 8px 0' }}>JWT Authentication 8-Step Flow</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0 0 16px 0' }}>
            Step through how JSON Web Tokens authenticate stateless API requests.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {JWT_STEPS.map((step, idx) => {
              const active = idx === jwtStep;
              return (
                <div
                  key={idx}
                  className="card-elevated"
                  style={{
                    borderColor: active ? 'var(--accent-violet)' : 'var(--border-subtle)',
                    background: active ? 'var(--accent-violet-dim)' : 'var(--bg-elevated)',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {step}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button
              className="btn btn-primary"
              onClick={() => setJwtStep((prev) => (prev + 1) % JWT_STEPS.length)}
            >
              Next Step <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary" onClick={() => setJwtStep(0)}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
