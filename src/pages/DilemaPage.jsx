import { useState, useEffect } from 'react';
import { getDilema, getSessaoId, jaRespondeu, responderDilema } from '../db';

function ytId(url) {
  if (!url) return null;
  const m = url.match(/(?:shorts\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

export default function DilemaPage({ id, nav }) {
  const [dilema, setDilema]       = useState(null);
  const [posicao, setPosicao]     = useState(null);
  const [texto, setTexto]         = useState('');
  const [enviado, setEnviado]     = useState(false);
  const [jaVotou, setJaVotou]     = useState(false);
  const [loading, setLoading]     = useState(false);

  const sessaoId = getSessaoId();

  useEffect(() => {
    const d = getDilema(id);
    setDilema(d);
    if (d) setJaVotou(jaRespondeu(id, sessaoId, d.rodada));
  }, [id]);

  if (!dilema) return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <p style={{ color: 'var(--muted)' }}>Dilema não encontrado.</p>
    </div>
  );

  const videoId = ytId(dilema.videoUrl);
  const opcoes = [
    { key: 'A', label: dilema.opcaoA, emoji: '👍' },
    { key: 'B', label: dilema.opcaoB, emoji: '👎' },
    { key: 'C', label: dilema.opcaoC, emoji: '🤔' },
  ];

  async function enviar() {
    if (!posicao) return;
    setLoading(true);
    responderDilema({ dilemaId: id, posicao, justificativa: texto.trim(), sessaoId, rodada: dilema.rodada });
    setLoading(false);
    setEnviado(true);
    setTimeout(() => nav('resultado', { id }), 1200);
  }

  if (jaVotou && !enviado) {
    return (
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
  }

  if (dilema.status === 'fechado') {
    return (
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
  }

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>

      <div className="dilema-hero">
        <span className="ese-tag">E SE?</span>
        <h1>{dilema.titulo}</h1>
        {dilema.descricao && (
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: videoId ? 16 : 0 }}>
            {dilema.descricao}
          </p>
        )}
        {videoId && (
          <div className="yt-embed">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
              allowFullScreen
            />
          </div>
        )}
      </div>

      {dilema.rodada > 1 && (
        <div className="rodada-info">
          Esta é a <strong>rodada {dilema.rodada}</strong>. Após o debate, sua posição mudou?
        </div>
      )}

      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12 }}>Qual é a sua posição?</p>
      <div className="posicoes">
        {opcoes.map(o => (
          <button key={o.key}
            className={`posicao-btn ${posicao === o.key ? 'selected' : ''}`}
            onClick={() => setPosicao(o.key)}>
            <span className="emoji">{o.emoji}</span>
            <span>{o.label}</span>
            {posicao === o.key && <span style={{ marginLeft: 'auto', color: 'var(--accent)' }}>✓</span>}
          </button>
        ))}
      </div>

      <span className="campo-label">Justifique sua escolha (opcional)</span>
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
        style={{ width: '100%', fontSize: 16, padding: '15px' }}
        disabled={!posicao || loading}
        onClick={enviar}
      >
        {enviado ? '✓ Enviado!' : loading ? 'Enviando...' : 'Enviar resposta →'}
      </button>
    </div>
  );
}
