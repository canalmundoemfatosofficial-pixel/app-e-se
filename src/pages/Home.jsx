import { useState, useEffect } from 'react';
import { listarDilemas, calcularPlacar } from '../db';
import { supabase } from '../supabase';

export default function Home({ nav }) {
  const [dilemas, setDilemas] = useState([]);
  const [contagens, setContagens] = useState({});

  async function carregar() {
    const lista = await listarDilemas();
    setDilemas(lista);
  }

  useEffect(() => {
    carregar();
    const channel = supabase.channel('home-dilemas')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dilemas' }, carregar)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'respostas' }, carregar)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  const abertos  = dilemas.filter(d => d.status === 'aberto');
  const fechados = dilemas.filter(d => d.status === 'fechado');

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
          <div className="ico">—</div>
          <p>Nenhum dilema disponível ainda.</p>
          <p style={{ fontSize: 12, marginTop: 6 }}>Aguarde o professor abrir uma questão.</p>
        </div>
      )}

      {abertos.length > 0 && (
        <>
          <div className="section-label">Abertos agora</div>
          {abertos.map(d => <DilemaCard key={d.id} d={d} nav={nav} />)}
        </>
      )}

      {fechados.length > 0 && (
        <>
          <div className="section-label">Encerrados</div>
          {fechados.map(d => <DilemaCard key={d.id} d={d} nav={nav} />)}
        </>
      )}
    </div>
  );
}

function DilemaCard({ d, nav }) {
  return (
    <div className="dilema-card" onClick={() => nav('dilema', { id: d.id })}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <span className={`chip ${d.status}`}>
          {d.status === 'aberto' ? '● Aberto' : 'Encerrado'}
        </span>
        {d.rodada > 1 && <span className="chip fechado">R{d.rodada}</span>}
      </div>
      <h2>{d.titulo}</h2>
      <div className="meta">
        <span>{new Date(d.criadoEm).toLocaleDateString('pt-BR')}</span>
      </div>
    </div>
  );
}
