// Faixa da versão de testes, igual em todas as apps (norma: docs/NORMAS.md). Servido em /base/faixa.js.
//   import { mostrarFaixaDev } from '/base/faixa.js';
//   mostrarFaixaDev(document.querySelector('#faixa'));       // no arranque e depois de entrar
// No contentor dev mostra "DEV · 0.8.1 · atualizada há 4 min" (versão da app e há quanto tempo foi o último
// commit), e refaz o texto a cada minuto. Antes de entrar (sem sessão) mostra só "DEV · versão de testes".
// Fora do dev (main, PC) não mostra nada. O aspeto é o da classe ba-faixa-dev (base.css ou o estilo da app).
import { haQuanto } from './api.js';

const relogios = new WeakMap();

async function lerJSON(url) {
  try { const r = await fetch(url, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; }
}

/**
 * Desenha a faixa do dev em `el` (ou limpa-a fora do dev). `ramo` é opcional: quando a app já o sabe
 * (ex.: de /api/conta/eu), poupa um pedido. Devolve o ramo.
 */
export async function mostrarFaixaDev(el, { ramo } = {}) {
  if (!el) return null;
  clearInterval(relogios.get(el));
  ramo ||= (await lerJSON('/api/conta/entrada'))?.ramo;
  if (ramo !== 'dev') { el.innerHTML = ''; return ramo || null; }
  el.innerHTML = '<div class="ba-faixa-dev" role="status">DEV · versão de testes</div>';
  const v = await lerJSON('/api/conta/versao');
  if (!v) return ramo; // sem sessão: fica o texto curto
  const desenhar = () => {
    const faixa = el.querySelector('.ba-faixa-dev');
    if (!faixa) return clearInterval(relogios.get(el));
    const partes = ['DEV', v.numero || v.versao, `atualizada ${haQuanto(Date.parse(v.atualizado))}`].filter(Boolean);
    faixa.textContent = partes.join(' · ');
    faixa.title = `${v.app || ''} ${v.versao}`.trim();
  };
  desenhar();
  relogios.set(el, setInterval(desenhar, 60_000));
  return ramo;
}

