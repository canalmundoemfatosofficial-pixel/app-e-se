import { useState, useEffect } from 'react';
import { getDilema, getSessaoId, jaRespondeu, responderDilema } from '../db';

function ytId(url) {
  if (!url) return null;
  const m = url.match(/(?:shorts\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

export default function DilemaPage({ id, nav }) {
  const [dilema, setDilema]   = useState(null);
  const [posicao, setPosicao] = useState(null);
  const [texto, setTexto]     = useState('');
  const [enviado, setEnviado] = useState(false);
  const [jaVotou, setJaVotou] = useState(false);
  const [loading, setLoading] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const sessaoId = getSessaoId();

  useEffect(() => {
    async function init() {
      setCarregando(true);
      const d = await getDilema(id);
      setDilema(d);
      if (d) {
        const votou = await jaRespondeu(id, sessaoId, d.rodada);
        setJaVotou(votou);
      }
      setCarregando(false);
    }
    init();
  }, [id]);

  if (carregando) return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <p style={{ color: 'var(--muted)', fontSize: 13 }}>Carregando...</p>
    </div>
  );

  if (!dilema) return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <p style={{ color: 'var(--muted)' }}>Dilema não encontrado.</p>
    </div>
  );

  const videoId = ytId(dilema.videoUrl);
  const opcoes = [
    { key: 'A', label: dilema.opcaoA },
    { key: 'B', label: dilema.opcaoB },
    { key: 'C', label: dilema.opcaoC },
  ];

  async function enviar() {
    if (!posicao) return;
    setLoading(true);
    await responderDilema({ dilemaId: id, posicao, justificativa: texto.trim(), sessaoId, rodada: dilema.rodada });
    setLoading(false);
    setEnviado(true);
    setTimeout(() => nav('resultado', { id }), 1000);
  }

  if (jaVotou && !enviado) return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <div className="dilema-hero">
        <span className="ese-tag">E SE?</span>
        <h1>{dilema.titulo}</h1>
      </div>
      <div className="rodada-info">
        Você já respondeu esta rodada. <strong>Ver os resultados?</strong>
      </div>
      <button className="btn-primary btn" style={{ width: '100%' }}
        onClick={() => nav('resultado', { id })}>
        Ver placar →
      </button>
    </div>
  );

  if (dilema.status === 'fechado') return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <div className="dilema-hero">
        <span className="ese-tag">E SE?</span>
        <h1>{dilema.titulo}</h1>
      </div>
      <div className="rodada-info">Este dilema está <strong>encerrado</strong>. Veja o placar final.</div>
      <button className="btn-primary btn" style={{ width: '100%' }}
        onClick={() => nav('resultado', { id })}>
        Ver placar →
      </button>
    </div>
  );

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>

      <div className="dilema-hero">
        <span className="ese-tag">E SE?</span>
        <h1>{dilema.titulo}</h1>
        {dilema.descricao && (
          <p style={{ marginTop: 10, color: 'var(--muted2)', fontSize: 14 }}>{dilema.descricao}</p>
        )}
      </div>

      {videoId && (
        <div className="yt-embed" style={{ marginBottom: 24 }}>
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
            allowFullScreen
          />
        </div>
      )}

      {dilema.rodada > 1 && (
        <div className="rodada-info">
          Esta é a <strong>rodada {dilema.rodada}</strong>. Após o debate, sua posição mudou?
        </div>
      )}

      <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 10, letterSpacing: '.3px' }}>
        QUAL É A SUA POSIÇÃO?
      </p>
      <div className="posicoes">
        {opcoes.map(o => (
          <button key={o.key}
            className={`posicao-btn ${posicao === o.key ? 'selected' : ''}`}
            onClick={() => setPosicao(o.key)}>
            <span className="letra">{o.key}</span>
            <span>{o.label}</span>
            {posicao === o.key && (
              <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: 13 }}>✓</span>
            )}
          </button>
        ))}
      </div>

      <span className="campo-label">JUSTIFIQUE SUA ESCOLHA (opcional)</span>
      <textarea
        placeholder="Por que você pensa assim? Argumente..."
        value={texto}
        onChange={e => setTexto(e.target.value)}
        maxLength={500}
      />
      <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--muted)', marginBottom: 20 }}>
        {texto.length}/500
      </div>

      <button
        className="btn-primary btn"
        style={{ width: '100%', fontSize: 15, padding: '14px' }}
        disabled={!posicao || loading}
        onClick={enviar}
      >
        {enviado ? '✓ Enviado!' : loading ? 'Enviando...' : 'Enviar resposta'}
      </button>
    </div>
  );
}
