// Camada de dados — localStorage agora, Supabase depois
// Para migrar: substitua cada função pela chamada Supabase equivalente

const KEY_DILEMAS   = 'ese_dilemas';
const KEY_RESPOSTAS = 'ese_respostas';
const KEY_SESSAO    = 'ese_sessao_id';

// ID de sessão anônimo por dispositivo
export function getSessaoId() {
  let id = localStorage.getItem(KEY_SESSAO);
  if (!id) {
    id = 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(KEY_SESSAO, id);
  }
  return id;
}

function lerDilemas() {
  try { return JSON.parse(localStorage.getItem(KEY_DILEMAS) || '[]'); }
  catch { return []; }
}
function salvarDilemas(d) { localStorage.setItem(KEY_DILEMAS, JSON.stringify(d)); }

function lerRespostas() {
  try { return JSON.parse(localStorage.getItem(KEY_RESPOSTAS) || '[]'); }
  catch { return []; }
}
function salvarRespostas(r) { localStorage.setItem(KEY_RESPOSTAS, JSON.stringify(r)); }

// ── Dilemas ──────────────────────────────────────────────────────
export function listarDilemas() {
  return lerDilemas().sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
}

export function getDilema(id) {
  return lerDilemas().find(d => d.id === id) || null;
}

export function criarDilema(dados) {
  const dilemas = lerDilemas();
  const novo = {
    id: 'di_' + Date.now().toString(36),
    titulo: dados.titulo,
    descricao: dados.descricao || '',
    videoUrl: dados.videoUrl || '',
    opcaoA: dados.opcaoA || 'Sim',
    opcaoB: dados.opcaoB || 'Não',
    opcaoC: dados.opcaoC || 'Depende',
    status: 'aberto',  // 'aberto' | 'fechado'
    rodada: 1,
    criadoEm: new Date().toISOString(),
  };
  dilemas.unshift(novo);
  salvarDilemas(dilemas);
  return novo;
}

export function atualizarDilema(id, campos) {
  const dilemas = lerDilemas().map(d => d.id === id ? { ...d, ...campos } : d);
  salvarDilemas(dilemas);
}

export function excluirDilema(id) {
  salvarDilemas(lerDilemas().filter(d => d.id !== id));
  salvarRespostas(lerRespostas().filter(r => r.dilemaId !== id));
}

// ── Respostas ─────────────────────────────────────────────────────
export function listarRespostas(dilemaId) {
  return lerRespostas()
    .filter(r => r.dilemaId === dilemaId)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
}

export function jaRespondeu(dilemaId, sessaoId, rodada) {
  return lerRespostas().some(
    r => r.dilemaId === dilemaId && r.sessaoId === sessaoId && r.rodada === rodada
  );
}

export function responderDilema({ dilemaId, posicao, justificativa, sessaoId, rodada }) {
  const respostas = lerRespostas();
  const nova = {
    id: 'rsp_' + Date.now().toString(36),
    dilemaId,
    posicao,      // 'A' | 'B' | 'C'
    justificativa,
    sessaoId,
    rodada,
    criadoEm: new Date().toISOString(),
  };
  respostas.push(nova);
  salvarRespostas(respostas);
  return nova;
}

export function calcularPlacar(dilemaId) {
  const respostas = lerRespostas().filter(r => r.dilemaId === dilemaId);
  const total = respostas.length;
  const contar = p => respostas.filter(r => r.posicao === p).length;
  const a = contar('A'), b = contar('B'), c = contar('C');
  const pct = n => total ? Math.round((n / total) * 100) : 0;
  return { total, a, b, c, pctA: pct(a), pctB: pct(b), pctC: pct(c) };
}

export function extrairPalavrasFrequentes(dilemaId, limite = 20) {
  const respostas = lerRespostas().filter(r => r.dilemaId === dilemaId && r.justificativa);
  const stopwords = new Set(['de','a','o','e','que','em','para','com','um','uma','os','as','do','da','dos','das','ao','na','no','se','por','é','não','mas','ou','isso','esse','esta','este','foi','ser','ter','tem','mais','como','quando','porque','também','sua','seu','seus','suas','são','pela','pelo','isso']);
  const freq = {};
  respostas.forEach(r => {
    r.justificativa.toLowerCase()
      .replace(/[^a-záéíóúâêôãõç\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3 && !stopwords.has(w))
      .forEach(w => { freq[w] = (freq[w] || 0) + 1; });
  });
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limite)
    .map(([palavra, contagem]) => ({ palavra, contagem }));
}

export function exportarCSV(dilemaId) {
  const respostas = lerRespostas().filter(r => r.dilemaId === dilemaId);
  const header = 'id,posicao,justificativa,rodada,criadoEm';
  const rows = respostas.map(r =>
    [r.id, r.posicao, `"${(r.justificativa || '').replace(/"/g, '""')}"`, r.rodada, r.criadoEm].join(',')
  );
  return [header, ...rows].join('\n');
}
