import { useState, useEffect } from 'react';
import { getDilema, listarRespostas, calcularPlacar, extrairPalavrasFrequentes, exportarCSV } from '../db';
import { supabase } from '../supabase';

export default function AdminDilemaPage({ id, nav }) {
  const [dilema, setDilema]       = useState(null);
  const [respostas, setRespostas] = useState([]);

  async function carregar() {
    const [d, rs] = await Promise.all([getDilema(id), listarRespostas(id)]);
    setDilema(d);
    setRespostas(rs);
  }

  useEffect(() => {
    carregar();
    const channel = supabase.channel('admin-dilema-' + id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'respostas', filter: `dilemaId=eq.${id}` }, carregar)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [id]);

  if (!dilema) return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('admin')}>← Painel</button>
      <p style={{ color: 'var(--muted)' }}>Carregando...</p>
    </div>
  );

  const placar  = calcularPlacar(respostas);
  const palavras = extrairPalavrasFrequentes(respostas);

  const barras = [
    { key: 'A', label: dilema.opcaoA, pct: placar.pctA, n: placar.a, cls: 'bar-a' },
    { key: 'B', label: dilema.opcaoB, pct: placar.pctB, n: placar.b, cls: 'bar-b' },
    { key: 'C', label: dilema.opcaoC, pct: placar.pctC, n: placar.c, cls: 'bar-c' },
  ];

  function baixarCSV() {
    const csv = exportarCSV(id, respostas);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `respostas-${id}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('admin')}>← Painel</button>

      <div className="dilema-hero" style={{ textAlign: 'left' }}>
        <span className="ese-tag">DETALHES</span>
        <h1 style={{ fontSize: 18 }}>{dilema.titulo}</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>
          {placar.total} {placar.total === 1 ? 'resposta' : 'respostas'} · Rodada {dilema.rodada} ·{' '}
          <span className={`chip ${dilema.status}`} style={{ fontSize: 11 }}>
            {dilema.status === 'aberto' ? '● Aberto' : 'Encerrado'}
          </span>
        </p>
      </div>

      <div className="placar" style={{ marginBottom: 24 }}>
        {barras.map(b => (
          <div key={b.key} className="placar-row">
            <span className="placar-label">{b.label} <span style={{ color: 'var(--muted)', fontSize: 11 }}>({b.n})</span></span>
            <div className="placar-bar-wrap">
              <div className={`placar-bar ${b.cls}`} style={{ width: `${b.pct}%` }} />
            </div>
            <span className="placar-pct">{b.pct}%</span>
          </div>
        ))}
      </div>

      {palavras.length > 0 && (
        <>
          <div className="section-label">Palavras mais citadas</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
            {palavras.slice(0, 15).map(p => (
              <span key={p.palavra} style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 20, padding: '4px 10px', fontSize: 13, color: 'var(--muted2)'
              }}>
                {p.palavra} <span style={{ color: 'var(--muted)', fontSize: 11 }}>{p.contagem}</span>
              </span>
            ))}
          </div>
        </>
      )}

      {respostas.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="section-label" style={{ margin: 0 }}>Respostas individuais</div>
            <button className="btn-ghost btn" style={{ fontSize: 12 }} onClick={baixarCSV}>
              ↓ CSV
            </button>
          </div>
          {respostas.map(r => (
            <div key={r.id} style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px 14px', marginBottom: 10
            }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: r.justificativa ? 8 : 0 }}>
                <span className="letra">{r.posicao}</span>
                <span style={{ fontSize: 13, color: 'var(--muted2)' }}>
                  {r.posicao === 'A' ? dilema.opcaoA : r.posicao === 'B' ? dilema.opcaoB : dilema.opcaoC}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--muted)' }}>
                  {new Date(r.criadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {r.justificativa && (
                <p style={{ fontSize: 13, color: 'var(--muted2)', margin: 0, lineHeight: 1.5 }}>
                  {r.justificativa}
                </p>
              )}
            </div>
          ))}
        </>
      )}

      {respostas.length === 0 && (
        <div className="empty">
          <div className="ico">—</div>
          <p>Nenhuma resposta ainda.</p>
        </div>
      )}
    </div>
  );
}
