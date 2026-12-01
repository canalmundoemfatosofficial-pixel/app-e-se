import { useState, useEffect } from 'react';
import { getDilema, calcularPlacar, listarRespostas } from '../db';

export default function ResultadoPage({ id, nav }) {
  const [dilema, setDilema]   = useState(null);
  const [placar, setPlacar]   = useState(null);

  useEffect(() => {
    setDilema(getDilema(id));
    setPlacar(calcularPlacar(id));
  }, [id]);

  if (!dilema || !placar) return null;

  const barras = [
    { key: 'A', label: dilema.opcaoA, pct: placar.pctA, n: placar.a, cls: 'bar-a' },
    { key: 'B', label: dilema.opcaoB, pct: placar.pctB, n: placar.b, cls: 'bar-b' },
    { key: 'C', label: dilema.opcaoC, pct: placar.pctC, n: placar.c, cls: 'bar-c' },
  ];

  const lider = barras.reduce((a, b) => b.n > a.n ? b : a, barras[0]);

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>

      <div className="dilema-hero" style={{ textAlign: 'left' }}>
        <span className="ese-tag">RESULTADO</span>
        <h1 style={{ fontSize: 18 }}>{dilema.titulo}</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>
          {placar.total} {placar.total === 1 ? 'resposta' : 'respostas'} · Rodada {dilema.rodada}
        </p>
      </div>

      {placar.total > 0 && (
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '12px 16px',
          marginBottom: 20,
          fontSize: 14,
          color: 'var(--muted)'
        }}>
          A maioria escolheu <strong style={{ color: 'var(--gold)' }}>{lider.label}</strong> com {lider.pct}% dos votos.
        </div>
      )}

      <div className="placar">
        {barras.map(b => (
          <div key={b.key} className="placar-row">
            <span className="placar-label">{b.label}</span>
            <div className="placar-bar-wrap">
              <div className={`placar-bar ${b.cls}`} style={{ width: `${b.pct}%` }} />
            </div>
            <span className="placar-pct">{b.pct}%</span>
          </div>
        ))}
      </div>

      {placar.total === 0 && (
        <div className="empty">
          <div className="ico">🗳</div>
          <p>Nenhuma resposta ainda.</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button className="btn-ghost btn" style={{ flex: 1 }} onClick={() => nav('dilema', { id })}>
          Ver dilema
        </button>
        <button className="btn-primary btn" style={{ flex: 1 }} onClick={() => nav('home')}>
          Outros dilemas
        </button>
      </div>
    </div>
  );
}
