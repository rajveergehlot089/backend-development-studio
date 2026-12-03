import { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { Play, Trash2, AlertTriangle, Code2 } from 'lucide-react';

interface PlaygroundViewProps {
  initialCode?: string;
}

const SAMPLES: { label: string; code: string }[] = [
  {
    label: 'Node.js Basics',
    code: `const shopName = "Playful Toy Shop";
const toys = [
  { name: "Robo Dog", price: 25 },
  { name: "Lego Train", price: 40 }
];
console.log(\`Welcome to \${shopName}!\`);
console.log("Total toys:", toys.length);`,
  },
  {
    label: 'Simulated Express Route',
    code: `// Simulated Express Route
const app = {
  get: (path, handler) => {
    console.log("Registered GET", path);
    handler({ params: { id: 1 } }, { json: (data) => console.log("Response JSON:", JSON.stringify(data)) });
  }
};

app.get('/api/toys', (req, res) => {
  res.json([{ id: 1, name: 'Robo Dog', price: 25 }]);
});`,
  },
  {
    label: 'Simulated MongoDB Query',
    code: `// Simulated MongoDB Collection
const db = {
  toys: [
    { name: "Robo Dog", category: "Robotics", price: 25 },
    { name: "RC Drone", category: "Robotics", price: 65 },
    { name: "Lego Train", category: "Blocks", price: 40 }
  ]
};

const robotics = db.toys.filter(t => t.category === "Robotics");
console.log("Found Robotics toys:", robotics);`,
  },
];

export function PlaygroundView({ initialCode }: PlaygroundViewProps) {
  const [code, setCode] = useState<string>(initialCode || SAMPLES[0].code);
  const [output, setOutput] = useState<string>('Click "Run Code" to execute JavaScript in-browser.');

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
    }
  }, [initialCode]);

  const runCode = () => {
    const logs: string[] = [];
    const customConsole = {
      log: (...args: unknown[]) => {
        logs.push(
          args
            .map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)))
            .join(' ')
        );
      },
      error: (...args: unknown[]) => {
        logs.push('ERROR: ' + args.map(String).join(' '));
      },
    };

    try {
      const fn = new Function('console', code);
      fn(customConsole);
      setOutput(logs.length > 0 ? logs.join('\n') : '(Executed with no console output)');
    } catch (err) {
      setOutput(`Runtime Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Code2 size={20} color="var(--accent-emerald)" />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>CodeMirror 6 Playground</h2>
          <span className="badge badge-amber">
            <AlertTriangle size={12} /> In-Browser JS + Simulated Express/MongoDB
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              className="btn btn-secondary"
              style={{ padding: '6px 10px', fontSize: '0.8rem' }}
              onClick={() => setCode(s.code)}
            >
              {s.label}
            </button>
          ))}
          <button className="btn btn-primary" onClick={runCode}>
            <Play size={15} /> Run Code
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <CodeMirror
            value={code}
            height="420px"
            theme={oneDark}
            extensions={[javascript({ jsx: true })]}
            onChange={(val) => setCode(val)}
          />
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Console Output</span>
            <button
              className="btn btn-ghost"
              style={{ padding: '4px 8px', fontSize: '0.78rem' }}
              onClick={() => setOutput('')}
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
          <pre
            className="code-block"
            style={{
              flex: 1,
              minHeight: 360,
              color: '#34d399',
              background: '#05080e',
            }}
          >
            {output}
          </pre>
        </div>
      </div>
    </div>
  );
}
