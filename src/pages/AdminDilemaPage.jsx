import { useState, useEffect } from 'react';
import { getDilema, listarRespostas, calcularPlacar, extrairPalavrasFrequentes, exportarCSV } from '../db';

const POSICAO_COR = { A: 'var(--accent)', B: 'var(--gold)', C: 'var(--muted)' };

export default function AdminDilemaPage({ id, nav }) {
  const [dilema, setDilema]       = useState(null);
  const [respostas, setRespostas] = useState([]);
  const [placar, setPlacar]       = useState(null);
  const [palavras, setPalavras]   = useState([]);
  const [filtro, setFiltro]       = useState('todas'); // todas | A | B | C
  const [aba, setAba]             = useState('respostas'); // respostas | palavras

  useEffect(() => {
    if (!sessionStorage.getItem('ese_admin')) { nav('admin-login'); return; }
    const d = getDilema(id);
    setDilema(d);
    setRespostas(listarRespostas(id));
    setPlacar(calcularPlacar(id));
    setPalavras(extrairPalavrasFrequentes(id));
  }, [id]);

  if (!dilema || !placar) return null;

  const filtradas = filtro === 'todas' ? respostas : respostas.filter(r => r.posicao === filtro);

  function baixarCSV() {
    const csv = exportarCSV(id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${id}-respostas.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const barras = [
    { key: 'A', label: dilema.opcaoA, pct: placar.pctA, n: placar.a, cls: 'bar-a' },
    { key: 'B', label: dilema.opcaoB, pct: placar.pctB, n: placar.b, cls: 'bar-b' },
    { key: 'C', label: dilema.opcaoC, pct: placar.pctC, n: placar.c, cls: 'bar-c' },
  ];

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('admin')}>← Painel</button>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <span className={`chip ${dilema.status}`}>{dilema.status === 'aberto' ? '● Aberto' : 'Encerrado'}</span>
          <span className="chip" style={{ background: 'var(--border)', color: 'var(--muted)' }}>Rodada {dilema.rodada}</span>
        </div>
        <h2 style={{ fontSize: 17, marginBottom: 16, lineHeight: 1.4 }}>{dilema.titulo}</h2>

        <div className="stats-row">
          <div className="stat-box"><b>{placar.total}</b><small>Total</small></div>
          <div className="stat-box"><b style={{ color: 'var(--accent)' }}>{placar.a}</b><small>{dilema.opcaoA}</small></div>
          <div className="stat-box"><b style={{ color: 'var(--gold)' }}>{placar.b}</b><small>{dilema.opcaoB}</small></div>
          <div className="stat-box"><b style={{ color: 'var(--muted)' }}>{placar.c}</b><small>{dilema.opcaoC}</small></div>
        </div>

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
      </div>

      <div className="tabs">
        <button className={`tab-btn ${aba === 'respostas' ? 'active' : ''}`} onClick={() => setAba('respostas')}>
          Respostas ({respostas.length})
        </button>
        <button className={`tab-btn ${aba === 'palavras' ? 'active' : ''}`} onClick={() => setAba('palavras')}>
          Palavras-chave
        </button>
      </div>

      {aba === 'respostas' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {['todas', 'A', 'B', 'C'].map(f => (
              <button key={f}
                className={filtro === f ? 'btn-primary btn' : 'btn-ghost btn'}
                style={{ fontSize: 13, padding: '7px 14px' }}
                onClick={() => setFiltro(f)}>
                {f === 'todas' ? 'Todas' : f === 'A' ? dilema.opcaoA : f === 'B' ? dilema.opcaoB : dilema.opcaoC}
              </button>
            ))}
            <div style={{ marginLeft: 'auto' }}>
              <button className="btn-ghost btn" style={{ fontSize: 13, padding: '7px 14px' }} onClick={baixarCSV}>
                ↓ CSV
              </button>
            </div>
          </div>

          {filtradas.length === 0 && (
            <div className="empty"><div className="ico">🗳</div><p>Nenhuma resposta encontrada.</p></div>
          )}

          {filtradas.map(r => (
            <div key={r.id} className="resposta-item">
              <div className="r-head">
                <span style={{
                  display: 'inline-block',
                  background: POSICAO_COR[r.posicao],
                  color: r.posicao === 'B' ? 'var(--bg)' : '#fff',
                  borderRadius: 8,
                  padding: '2px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                }}>
                  {r.posicao === 'A' ? dilema.opcaoA : r.posicao === 'B' ? dilema.opcaoB : dilema.opcaoC}
                </span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>Rodada {r.rodada}</span>
                <span className="r-time">{new Date(r.criadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              {r.justificativa
                ? <p className="r-txt">{r.justificativa}</p>
                : <p style={{ color: 'var(--muted)', fontSize: 13, fontStyle: 'italic' }}>Sem justificativa.</p>
              }
            </div>
          ))}
        </>
      )}

      {aba === 'palavras' && (
        <>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 14 }}>
            Palavras mais usadas nas justificativas (stop words removidas):
          </p>
          {palavras.length === 0
            ? <div className="empty"><div className="ico">📝</div><p>Nenhuma justificativa ainda.</p></div>
            : (
              <div className="palavras-cloud">
                {palavras.map(({ palavra, contagem }) => (
                  <span key={palavra} className="palavra-tag"
                    style={{ fontSize: Math.min(11 + contagem * 2, 22) }}>
                    {palavra} <span style={{ color: 'var(--muted)', fontSize: 11 }}>({contagem})</span>
                  </span>
                ))}
              </div>
            )
          }
        </>
      )}
    </div>
  );
}
