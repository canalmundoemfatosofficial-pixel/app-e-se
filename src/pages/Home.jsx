import { useState, useEffect } from 'react';
import { listarDilemas, calcularPlacar } from '../db';

export default function Home({ nav }) {
  const [dilemas, setDilemas] = useState([]);

  useEffect(() => { setDilemas(listarDilemas()); }, []);

  const abertos   = dilemas.filter(d => d.status === 'aberto');
  const fechados  = dilemas.filter(d => d.status === 'fechado');

  return (
    <div className="app">
      <header className="header">
        <div style={{ flex: 1 }}>
          <h1>E SE?</h1>
          <small>Dilemas para pensar e debater</small>
        </div>
        <button className="btn-ghost btn" style={{ fontSize: 12, padding: '7px 14px' }}
          onClick={() => nav('admin-login')}>
          Professor
        </button>
      </header>

      {dilemas.length === 0 && (
        <div className="empty">
          <div className="ico">🦉</div>
          <p>Nenhum dilema disponível ainda.</p>
          <p style={{ fontSize: 13, marginTop: 6 }}>Aguarde o professor abrir uma questão.</p>
        </div>
      )}

      {abertos.length > 0 && (
        <>
          <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 10, fontWeight: 600, letterSpacing: 1 }}>
            ABERTOS AGORA
          </p>
          {abertos.map(d => <DilemaCard key={d.id} d={d} nav={nav} />)}
        </>
      )}

      {fechados.length > 0 && (
        <>
          <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 10, marginTop: 20, fontWeight: 600, letterSpacing: 1 }}>
            ENCERRADOS
          </p>
          {fechados.map(d => <DilemaCard key={d.id} d={d} nav={nav} />)}
        </>
      )}
    </div>
  );
}

function DilemaCard({ d, nav }) {
  const placar = calcularPlacar(d.id);
  return (
    <div className="dilema-card" onClick={() => nav('dilema', { id: d.id })}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span className={`chip ${d.status}`}>{d.status === 'aberto' ? '● Aberto' : 'Encerrado'}</span>
        <span className="chip" style={{ background: 'var(--border)', color: 'var(--muted)' }}>
          Rodada {d.rodada}
        </span>
      </div>
      <h2>{d.titulo}</h2>
      <div className="meta">
        <span>🗳 {placar.total} {placar.total === 1 ? 'resposta' : 'respostas'}</span>
        <span>· {new Date(d.criadoEm).toLocaleDateString('pt-BR')}</span>
      </div>
    </div>
  );
}
