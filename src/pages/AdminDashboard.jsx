import { useState, useEffect } from 'react';
import { listarDilemas, criarDilema, atualizarDilema, excluirDilema, calcularPlacar } from '../db';

export default function AdminDashboard({ nav }) {
  const [dilemas, setDilemas] = useState([]);
  const [form, setForm]       = useState(null); // null = oculto
  const [dados, setDados]     = useState({ titulo: '', descricao: '', videoUrl: '', opcaoA: 'Sim', opcaoB: 'Não', opcaoC: 'Depende' });
  const [toast, setToast]     = useState('');

  useEffect(() => {
    if (!sessionStorage.getItem('ese_admin')) { nav('admin-login'); return; }
    setDilemas(listarDilemas());
  }, []);

  function atualizar() { setDilemas(listarDilemas()); }

  function mostrarToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function salvar() {
    if (!dados.titulo.trim()) return;
    if (form === 'novo') {
      criarDilema(dados);
      mostrarToast('Dilema criado!');
    } else {
      atualizarDilema(form, { titulo: dados.titulo, descricao: dados.descricao, videoUrl: dados.videoUrl, opcaoA: dados.opcaoA, opcaoB: dados.opcaoB, opcaoC: dados.opcaoC });
      mostrarToast('Dilema atualizado!');
    }
    setForm(null);
    setDados({ titulo: '', descricao: '', videoUrl: '', opcaoA: 'Sim', opcaoB: 'Não', opcaoC: 'Depende' });
    atualizar();
  }

  function editar(d) {
    setDados({ titulo: d.titulo, descricao: d.descricao || '', videoUrl: d.videoUrl || '', opcaoA: d.opcaoA, opcaoB: d.opcaoB, opcaoC: d.opcaoC });
    setForm(d.id);
  }

  function toggleStatus(d) {
    atualizarDilema(d.id, { status: d.status === 'aberto' ? 'fechado' : 'aberto' });
    mostrarToast(d.status === 'aberto' ? 'Dilema fechado.' : 'Dilema aberto!');
    atualizar();
  }

  function novaRodada(d) {
    atualizarDilema(d.id, { rodada: d.rodada + 1, status: 'aberto' });
    mostrarToast(`Rodada ${d.rodada + 1} iniciada!`);
    atualizar();
  }

  function remover(d) {
    if (!confirm(`Excluir "${d.titulo}" e todas as respostas?`)) return;
    excluirDilema(d.id);
    atualizar();
  }

  const F = form !== null;

  return (
    <div className="app">
      <header className="header">
        <div style={{ flex: 1 }}>
          <h1>Painel — Professor</h1>
          <small>Gerencie dilemas e acompanhe respostas</small>
        </div>
        <button className="btn-ghost btn" style={{ fontSize: 12, padding: '7px 14px' }}
          onClick={() => { sessionStorage.removeItem('ese_admin'); nav('home'); }}>
          Sair
        </button>
      </header>

      {!F && (
        <button className="btn-primary btn" style={{ width: '100%', marginBottom: 20 }}
          onClick={() => { setForm('novo'); setDados({ titulo: '', descricao: '', videoUrl: '', opcaoA: 'Sim', opcaoB: 'Não', opcaoC: 'Depende' }); }}>
          + Novo dilema
        </button>
      )}

      {F && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 20 }}>
          <p style={{ fontWeight: 700, marginBottom: 14 }}>{form === 'novo' ? 'Novo dilema' : 'Editar dilema'}</p>

          <span className="campo-label">Pergunta / título</span>
          <input className="input" placeholder="E SE o governo pudesse..." value={dados.titulo}
            onChange={e => setDados(d => ({ ...d, titulo: e.target.value }))} style={{ marginBottom: 12 }} />

          <span className="campo-label">Descrição (opcional)</span>
          <textarea placeholder="Contexto do dilema..." value={dados.descricao}
            onChange={e => setDados(d => ({ ...d, descricao: e.target.value }))}
            style={{ marginBottom: 12, minHeight: 70 }} />

          <span className="campo-label">Link do vídeo YouTube (opcional)</span>
          <input className="input" placeholder="https://youtube.com/shorts/..." value={dados.videoUrl}
            onChange={e => setDados(d => ({ ...d, videoUrl: e.target.value }))} style={{ marginBottom: 16 }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
            {['A', 'B', 'C'].map((l, i) => (
              <div key={l}>
                <span className="campo-label">Opção {l}</span>
                <input className="input"
                  value={dados[`opcao${l}`]}
                  onChange={e => setDados(d => ({ ...d, [`opcao${l}`]: e.target.value }))} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-ghost btn" onClick={() => setForm(null)}>Cancelar</button>
            <button className="btn-primary btn" style={{ flex: 1 }} onClick={salvar}>Salvar</button>
          </div>
        </div>
      )}

      {dilemas.length === 0 && !F && (
        <div className="empty">
          <div className="ico">🦉</div>
          <p>Nenhum dilema criado ainda.</p>
        </div>
      )}

      {dilemas.map(d => {
        const p = calcularPlacar(d.id);
        return (
          <div key={d.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <span className={`chip ${d.status}`}>{d.status === 'aberto' ? '● Aberto' : 'Encerrado'}</span>
              <span className="chip" style={{ background: 'var(--border)', color: 'var(--muted)' }}>Rodada {d.rodada}</span>
              <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 12 }}>🗳 {p.total}</span>
            </div>
            <p style={{ fontWeight: 600, marginBottom: 12, lineHeight: 1.4 }}>{d.titulo}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn-primary btn" style={{ fontSize: 13, padding: '8px 14px' }}
                onClick={() => nav('admin-dilema', { id: d.id })}>
                Ver respostas
              </button>
              <button className="btn-ghost btn" style={{ fontSize: 13, padding: '8px 14px' }}
                onClick={() => toggleStatus(d)}>
                {d.status === 'aberto' ? 'Fechar' : 'Reabrir'}
              </button>
              <button className="btn-ghost btn" style={{ fontSize: 13, padding: '8px 14px' }}
                onClick={() => novaRodada(d)}>
                + Rodada
              </button>
              <button className="btn-ghost btn" style={{ fontSize: 13, padding: '8px 14px' }}
                onClick={() => editar(d)}>
                Editar
              </button>
              <button className="btn-ghost btn" style={{ fontSize: 13, padding: '8px 14px', color: 'var(--danger)' }}
                onClick={() => remover(d)}>
                Excluir
              </button>
            </div>
          </div>
        );
      })}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
