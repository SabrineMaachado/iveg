{
const D = window.IVEG_DATA, F = window.IvegFilter;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Math.round(v * 100) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* ---------- estado persistido ---------- */
const KEY = 'iveg:v1';
const DEF = { cart: { store: null, items: [] }, orders: [], coupon: null, pay: 'pix', favs: [], recent: [], partner: [], myStore: null, blocked: [], addr: 'Rua das Flores, 120', name: 'Você' };
let S;
try { S = Object.assign(structuredClone(DEF), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = structuredClone(DEF); }
if (S.partner.length && !S.myStore) S.myStore = { name: 'Sua Cozinha', cat: 'brasileira', emoji: '👩‍🍳', kind: 'misto', time: [20, 30], fee: 0 };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const ui = { cat: null, chips: new Set(), sort: 0, q: '', tick: null, editStore: false, last: null };
const KINDS = { vegano: ['Cozinha 100% vegana', 'Só pratos sem nenhum ingrediente de origem animal'], misto: ['Vegana e vegetariana', 'Pratos veganos e vegetarianos (com leite, queijo, ovos ou mel)'] };
const SORTS = ['Relevância', 'Melhor avaliação', 'Mais rápido', 'Menor taxa'];

/* ---------- ícones ---------- */
const svg = (p, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  back: svg('<path d="m15 5-7 7 7 7"/>'),
  chev: svg('<path d="m9 6 6 6-6 6"/>', 'i s'),
  down: svg('<path d="m6 9 6 6 6-6"/>', 'i s'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  heart: svg('<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>'),
  heartOn: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="fill:#e5484d;stroke:#e5484d"><path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  pin: svg('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  tag: svg('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
  card: svg('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>'),
  receipt: svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  store: svg('<path d="M4 9 5 4h14l1 5"/><path d="M4 9h16v2a3 3 0 0 1-6 0 3 3 0 0 1-4 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8"/>'),
  leaf: svg('<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19 13 11"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  bag: svg('<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  check: svg('<path d="m5 12 5 5 9-10"/>', 'i s')
};
const BRAND = '<svg class="brand" viewBox="0 0 86 36" role="img" aria-label="iVeg"><path class="leaf" d="M3 10C3 4 7 1 14 1c0 6-4 9-11 9z"/><text x="2" y="32">ıveg</text></svg>';

/* ---------- catálogo (passa pelo filtro iVeg) ---------- */
let C;
function partnerStore() {
  const m = S.myStore;
  return {
    id: 'sua-cozinha', name: m.name, emoji: m.emoji, hue: 84, cat: [m.cat], rating: 5.0, reviews: 0, dist: 0.5,
    time: m.time, fee: m.fee, min: 0, mine: true, promo: 'Novo no iVeg',
    sections: [{ title: 'Cardápio', items: S.partner }]
  };
}
function buildCatalog() {
  const rejected = [];
  const raw = (S.myStore && S.partner.length ? [partnerStore()] : []).concat(D.stores);
  const stores = raw.map(s => {
    const sections = s.sections.map(sec => ({
      title: sec.title,
      items: sec.items.map(it => {
        const r = F.classify(it.ing, it.name);
        if (r.status === 'recusado') { rejected.push({ store: s.name, item: it.name, terms: [...new Set(r.blocked.map(b => b.term))] }); return null; }
        return { ...it, diet: r.status, animal: [...new Set(r.animal.map(a => a.term))], store: s.id };
      }).filter(Boolean)
    })).filter(sec => sec.items.length);
    const items = sections.flatMap(x => x.items);
    return { ...s, sections, items, vegan: items.every(i => i.diet === 'vegano'), hasVeg: items.some(i => i.diet === 'vegetariano') };
  }).filter(s => s.items.length);
  C = { stores, rejected, byId: Object.fromEntries(stores.map(s => [s.id, s])) };
}
const findItem = (sid, iid) => C.byId[sid]?.items.find(i => i.id === iid);

/* ---------- pedaços de UI ---------- */
const hue = h => `style="--h:${Number(h) || 0}"`;
const dietTag = d => d === 'vegano'
  ? `<span class="tag vg">${I.leaf.replace('class="i"', 'class="i s"')}Vegano</span>`
  : `<span class="tag vt">Vegetariano</span>`;
const storeTag = s => s.vegan ? `<span class="tag vg">100% vegano</span>` : `<span class="tag vt">Vegano e vegetariano</span>`;
const stars = r => `<span class="star">${I.star}${r.toFixed(1).replace('.', ',')}</span>`;
const feeTxt = f => f === 0 ? '<span class="free">Grátis</span>' : brl(f);
const catName = id => D.categories.find(c => c.id === id)?.name || '';
const priceHtml = it => `<span class="price${it.from ? ' deal' : ''}">${brl(it.price)}${it.from ? `<s>${brl(it.from)}</s>` : ''}</span>`;

function storeCard(s) {
  return `<a class="store" href="#loja-${esc(s.id)}">
    <span class="logo" ${hue(s.hue)}>${s.emoji}</span>
    <span class="info">
      <b>${esc(s.name)}</b>
      <span class="meta">${stars(s.rating)}<span class="dot">${esc(catName(s.cat[0]) || 'Parceiro')}</span><span class="dot">${s.dist.toFixed(1).replace('.', ',')} km</span></span>
      <span class="meta">${s.time[0]}-${s.time[1]} min<span class="dot">${feeTxt(s.fee)}</span></span>
      <span class="tags">${storeTag(s)}${s.promo ? `<span class="tag promo">${I.tag.replace('class="i"', 'class="i s"')}${esc(s.promo)}</span>` : ''}</span>
    </span>
  </a>`;
}

function itemRow(it) {
  return `<button class="item" data-item="${esc(it.store)}|${esc(it.id)}">
    <span class="txt"><b>${esc(it.name)}</b><span class="d">${esc(it.desc)}</span>
      <span class="row">${priceHtml(it)}${dietTag(it.diet)}</span></span>
    <span class="pic" ${hue(C.byId[it.store].hue)}>${esc(it.emoji || '🍽️')}${it.pop ? '<span class="pop">Top</span>' : ''}</span>
  </button>`;
}

/* ---------- filtros da home ---------- */
const CHIPS = [
  { id: 'gratis', label: 'Entrega grátis', fn: s => s.fee === 0 },
  { id: 'rapido', label: 'Até 30 min', fn: s => s.time[1] <= 30 },
  { id: 'vegano', label: '100% vegano', fn: s => s.vegan },
  { id: 'promo', label: 'Promoções', fn: s => !!s.promo },
  { id: 'nota', label: 'Nota 4,8+', fn: s => s.rating >= 4.8 }
];
function filteredStores() {
  let list = C.stores.filter(s => {
    if (ui.cat === 'vegano' && !s.vegan) return false;
    if (ui.cat === 'vegetariano' && !s.hasVeg) return false;
    if (ui.cat && !['vegano', 'vegetariano'].includes(ui.cat) && !s.cat.includes(ui.cat)) return false;
    return CHIPS.every(c => !ui.chips.has(c.id) || c.fn(s));
  });
  const by = [null, (a, b) => b.rating - a.rating, (a, b) => a.time[1] - b.time[1], (a, b) => a.fee - b.fee][ui.sort];
  if (by) list = [...list].sort(by);
  return list;
}

/* ---------- telas ---------- */
const V = {};

V.inicio = () => {
  const list = filteredStores();
  const top = C.stores.flatMap(s => s.items.filter(i => i.pop)).slice(0, 8);
  return `
  <header class="top">
    <button class="addr" data-act="addr"><small>Entregar em</small><b>${esc(S.addr)} ${I.down}</b></button>
    ${BRAND}
  </header>
  <button class="search" data-go="busca">${I.search}Busque por prato ou loja</button>
  <section class="hero">
    <div><h1>O delivery de quem não come carne.</h1><p>Aqui todo restaurante e todo prato é vegano ou vegetariano.</p></div>
    <div class="plate" aria-hidden="true">🥗</div>
  </section>
  <div class="cats scroll" role="group" aria-label="Categorias">
    ${D.categories.map(c => `<button class="cat" data-cat="${c.id}" aria-pressed="${ui.cat === c.id}"><span class="ph">${c.emoji}</span>${c.name}</button>`).join('')}
  </div>
  <div class="banners scroll">
    ${D.banners.map(b => `<button class="banner" ${hue(b.hue)} data-go="${b.go || 'cupons'}"><span><b>${esc(b.title)}</b><span>${esc(b.sub)}</span></span><span class="e">${b.emoji}</span></button>`).join('')}
  </div>
  <h2 class="h2">Famosos no iVeg</h2>
  <div class="dishes scroll">
    ${top.map(it => `<button class="dish" data-item="${it.store}|${it.id}"><span class="pic" ${hue(C.byId[it.store].hue)}>${it.emoji}</span><b>${esc(it.name)}</b><span>${brl(it.price)} · ${esc(C.byId[it.store].name)}</span></button>`).join('')}
  </div>
  <h2 class="h2">Lojas <small>${list.length} ${list.length === 1 ? 'aberta' : 'abertas'}</small></h2>
  <div class="chips scroll" role="group" aria-label="Filtros">
    <button class="chip" data-act="sort">${esc(SORTS[ui.sort])} ${I.down}</button>
    ${CHIPS.map(c => `<button class="chip" data-chip="${c.id}" aria-pressed="${ui.chips.has(c.id)}">${c.label}</button>`).join('')}
  </div>
  <div class="stores">${list.length ? list.map(storeCard).join('') : `<div class="empty"><span class="big">🥕</span><b>Nenhuma loja com esses filtros</b>Tente remover algum filtro.</div>`}</div>`;
};

V.loja = id => {
  const s = C.byId[id];
  if (!s) return V.notfound();
  const fav = S.favs.includes(id);
  return `
  <div class="cover" ${hue(s.hue)}>
    <button class="iconbtn float" data-act="back" aria-label="Voltar">${I.back}</button>
    <span class="bigemo" aria-hidden="true">${s.emoji}</span>
    <span class="acts"><button class="iconbtn float" data-act="fav" data-id="${esc(id)}" aria-label="${fav ? 'Remover dos favoritos' : 'Favoritar'}" aria-pressed="${fav}">${fav ? I.heartOn : I.heart}</button></span>
  </div>
  <section class="shead">
    <span class="logo" ${hue(s.hue)}>${s.emoji}</span>
    <h1>${esc(s.name)}</h1>
    <div class="meta">${stars(s.rating)}<span>(${s.reviews.toLocaleString('pt-BR')} avaliações)</span><span class="dot">${esc(catName(s.cat[0]) || 'Parceiro')}</span><span class="dot">${s.dist.toFixed(1).replace('.', ',')} km</span></div>
    <div class="tags" style="margin-top:8px">${storeTag(s)}${s.promo ? `<span class="tag promo">${esc(s.promo)}</span>` : ''}</div>
    <div class="facts">
      <div class="fact">Entrega<b>${s.time[0]}-${s.time[1]} min</b></div>
      <div class="fact">Taxa<b>${s.fee === 0 ? '<span class="free">Grátis</span>' : brl(s.fee)}</b></div>
      <div class="fact">Mínimo<b>${s.min ? brl(s.min) : 'Sem mínimo'}</b></div>
    </div>
  </section>
  <nav class="stabs scroll" aria-label="Seções do cardápio">
    ${s.sections.map((sec, i) => `<button class="stab" data-sec="${i}" ${i === 0 ? 'aria-current="true"' : ''}>${esc(sec.title)}</button>`).join('')}
  </nav>
  ${s.sections.map((sec, i) => `<section class="sec" id="sec-${i}"><h3>${esc(sec.title)}</h3>${sec.items.map(itemRow).join('')}</section>`).join('')}`;
};

V.busca = () => {
  const q = F.norm(ui.q.trim());
  let body;
  if (!q) {
    const pops = ['tofu', 'açaí', 'pizza', 'burger', 'feijoada', 'sushi', 'brownie', 'curry'];
    body = `${S.recent.length ? `<h2 class="h2">Buscas recentes</h2><div class="chips scroll">${S.recent.map(r => `<button class="chip" data-q="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
      <h2 class="h2">Mais buscados</h2><div class="chips scroll">${pops.map(r => `<button class="chip" data-q="${esc(r)}">${esc(r)}</button>`).join('')}</div>
      <h2 class="h2">Categorias</h2>
      <div class="stores">${D.categories.map(c => `<button class="store" data-cat-go="${c.id}"><span class="logo" style="--h:90">${c.emoji}</span><span class="info"><b>${c.name}</b></span>${I.chev}</button>`).join('')}</div>`;
  } else {
    const hit = t => F.norm(t).includes(q);
    const stores = C.stores.filter(s => hit(s.name) || s.cat.some(c => hit(catName(c))));
    const items = C.stores.flatMap(s => s.items).filter(i => hit(i.name) || hit(i.desc) || i.ing.some(hit));
    body = (stores.length ? `<h2 class="h2">Lojas <small>${stores.length}</small></h2><div class="stores">${stores.map(storeCard).join('')}</div>` : '')
      + (items.length ? `<h2 class="h2">Pratos <small>${items.length}</small></h2>${items.map(itemRow).join('')}` : '')
      + (!stores.length && !items.length ? `<div class="empty"><span class="big">🔎</span><b>Nada encontrado para “${esc(ui.q)}”</b>No iVeg só tem comida vegana e vegetariana. Tente outro termo.</div>` : '');
  }
  return `<div class="bar"><h1>Busca</h1></div>
    <form class="search" id="qform" role="search">${I.search}<input id="q" type="search" placeholder="Prato, loja ou ingrediente" value="${esc(ui.q)}" autocomplete="off" enterkeyhint="search" aria-label="Buscar"></form>
    <div id="qres">${body}</div>`;
};

function totals() {
  const st = C.byId[S.cart.store];
  const lines = S.cart.items.map(l => ({ ...l, item: st && findItem(st.id, l.id) })).filter(l => l.item);
  const sub = lines.reduce((a, l) => a + l.item.price * l.qty, 0);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  let fee = st ? st.fee : 0, disc = 0, cmsg = '';
  const c = D.coupons[S.coupon];
  if (c) {
    if (c.free) { disc += fee; }
    if (c.pct) disc += Math.min(sub * c.pct / 100, c.max);
    if (c.off) { if (sub >= c.min) disc += c.off; else cmsg = `Faltam ${brl(c.min - sub)} para usar este cupom.`; }
  }
  return { st, lines, sub, fee, disc, count, cmsg, total: Math.max(0, sub + fee - disc) };
}

V.sacola = () => {
  const t = totals();
  if (!t.lines.length) return `<div class="bar"><button class="iconbtn" data-act="back" aria-label="Voltar">${I.back}</button><h1>Sacola</h1></div>
    <div class="empty"><span class="big">🛍️</span><b>Sua sacola está vazia</b>Escolha uma loja e adicione pratos veganos ou vegetarianos.<br><br><a class="btn primary" href="#inicio">Ver lojas</a></div>`;
  const s = t.st, belowMin = t.sub < s.min;
  const c = D.coupons[S.coupon];
  const pays = [['pix', 'Pix', 'Aprovação na hora'], ['cartao', 'Cartão de crédito', 'Visa final 4242'], ['dinheiro', 'Dinheiro', 'Pague na entrega']];
  return `<div class="bar"><button class="iconbtn" data-act="back" aria-label="Voltar">${I.back}</button><h1>Sacola</h1><button class="btn link end" data-act="clear">Limpar</button></div>
  <section class="block">
    <div class="srow"><span class="logo" ${hue(s.hue)}>${s.emoji}</span><div style="flex:1"><b>${esc(s.name)}</b><div class="meta">${s.time[0]}-${s.time[1]} min</div></div><a class="btn link" href="#loja-${esc(s.id)}">Adicionar mais</a></div>
    <div style="margin-top:6px">${t.lines.map((l, i) => `<div class="line"><div class="txt"><b>${esc(l.item.name)}</b>${l.note ? `<div class="note">“${esc(l.note)}”</div>` : ''}<div class="meta">${dietTag(l.item.diet)} ${brl(l.item.price * l.qty)}</div></div>
      <div class="stepper sm"><button data-act="dec" data-i="${i}" aria-label="${l.qty === 1 ? 'Remover' : 'Diminuir'}">${l.qty === 1 ? I.trash : I.minus}</button><output>${l.qty}</output><button data-act="inc" data-i="${i}" aria-label="Aumentar">${I.plus}</button></div></div>`).join('')}</div>
  </section>
  <section class="block"><h3>Cupom</h3>
    ${c ? `<div class="applied">${I.tag}<span>${esc(S.coupon)}<br><small>${esc(c.label)}</small></span><button class="btn link" data-act="uncoupon">Remover</button></div>${t.cmsg ? `<div class="warnmsg">${t.cmsg}</div>` : ''}`
      : `<form class="coupon" id="cform"><input id="cin" placeholder="Código do cupom" aria-label="Código do cupom" autocomplete="off"><button class="btn ghost">Aplicar</button></form><div class="small mute" style="margin-top:8px">Experimente IVEG10, FRETEVERDE ou PRIMEIRA15.</div>`}
  </section>
  <section class="block"><h3>Entrega</h3>
    <button class="srow" data-act="addr" style="width:100%;text-align:left">${I.pin}<span style="flex:1"><b>${esc(S.addr)}</b><br><span class="small mute">Hoje, ${s.time[0]}-${s.time[1]} min</span></span><span class="btn link">Trocar</span></button>
  </section>
  <section class="block"><h3>Pagamento</h3><div class="pays">
    ${pays.map(([v, n, d]) => `<label class="pay"><input type="radio" name="pay" value="${v}" ${S.pay === v ? 'checked' : ''}><span>${n}<small>${d}</small></span></label>`).join('')}
  </div></section>
  <section class="block"><h3>Resumo de valores</h3><div class="sum">
    <span>Subtotal</span><span>${brl(t.sub)}</span>
    <span>Taxa de entrega</span><span>${t.fee === 0 ? '<span class="free">Grátis</span>' : brl(t.fee)}</span>
    ${t.disc ? `<span>Desconto</span><span class="neg">− ${brl(t.disc)}</span>` : ''}
    <span class="tot">Total</span><span class="tot">${brl(t.total)}</span>
  </div>${belowMin ? `<div class="warnmsg">Pedido mínimo da loja: ${brl(s.min)}. Faltam ${brl(s.min - t.sub)}.</div>` : ''}</section>
  <div class="footer"><span class="t">Total<b>${brl(t.total)}</b></span><button class="btn primary" data-act="checkout" ${belowMin ? 'disabled' : ''}>Fazer pedido</button></div>`;
};

/* status do pedido: simulação acelerada (≈ 1,5 min do início ao fim) */
const STEPS = [
  ['Pedido confirmado', 'A loja recebeu seu pedido', 0],
  ['Em preparo', 'Seu prato está sendo feito com carinho', 15],
  ['Saiu para entrega', 'O entregador está a caminho', 45],
  ['Entregue', 'Bom apetite!', 90]
];
const stepOf = o => { const s = (Date.now() - o.at) / 1000; let k = 0; STEPS.forEach((x, i) => { if (s >= x[2]) k = i; }); return { k, s }; };
const fmtTime = ms => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const fmtDate = ms => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

V.pedido = id => {
  const o = S.orders.find(x => x.id === id);
  if (!o) return V.notfound();
  const { k, s } = stepOf(o);
  const done = k === 3;
  const ride = k < 2 ? 0 : done ? 1 : Math.min(1, (s - 45) / 45);
  const eta = done ? 'Entregue às ' + fmtTime(o.at + 90000) : 'Previsão: ' + fmtTime(o.at + 90000);
  return `<div class="bar"><button class="iconbtn" data-act="home" aria-label="Fechar">${I.x}</button><h1>Pedido #${esc(o.id.slice(-4))}</h1></div>
  <section class="track-hero"><small>${esc(o.storeName)}</small><h1>${STEPS[k][0]}</h1><p>${eta}</p></section>
  <svg class="map" viewBox="0 0 360 170" role="img" aria-label="Mapa do trajeto da loja até você">
    <rect class="blk" x="0" y="0" width="360" height="170"/>
    <path class="road" d="M0 120H360M0 50H360M90 0V170M200 0V170M300 0V170"/>
    <path id="rt" class="route" d="M50 130 C 110 130, 120 55, 200 55 S 290 40, 315 45"/>
    <path class="done" d="M50 130 C 110 130, 120 55, 200 55 S 290 40, 315 45" pathLength="1" stroke-dasharray="${ride} 1"/>
    <g><circle cx="50" cy="130" r="14" fill="var(--bg)"/><text x="41" y="135">${esc(o.emoji || '🥗')}</text><text x="24" y="160">Loja</text></g>
    <g><circle cx="315" cy="45" r="14" fill="var(--bg)"/><text x="306" y="50">🏠</text><text x="298" y="76">Você</text></g>
    <g id="rider"><circle r="15" fill="var(--lime)"/><text x="-9" y="5">🛵</text></g>
  </svg>
  <section class="block">
    <ol class="steps">${STEPS.map((x, i) => `<li class="${i <= k ? 'on' : ''} ${i === k ? 'now' : ''}"><span><b>${x[0]}</b><small>${i <= k ? (i === k ? x[1] : fmtTime(o.at + x[2] * 1000)) : 'Aguardando'}</small></span></li>`).join('')}</ol>
    <p class="small mute" style="margin:6px 0 0">Demonstração: o pedido avança sozinho em cerca de 1 minuto e meio.</p>
  </section>
  <section class="block"><h3>Itens</h3>
    ${o.items.map(i => `<div class="line"><div class="txt"><b>${i.qty}× ${esc(i.name)}</b>${i.note ? `<div class="note">“${esc(i.note)}”</div>` : ''}</div><span>${brl(i.price * i.qty)}</span></div>`).join('')}
    <div class="sum" style="margin-top:10px"><span>Subtotal</span><span>${brl(o.sub)}</span><span>Entrega</span><span>${o.fee ? brl(o.fee) : 'Grátis'}</span>${o.disc ? `<span>Desconto${o.coupon ? ' (' + esc(o.coupon) + ')' : ''}</span><span class="neg">− ${brl(o.disc)}</span>` : ''}<span class="tot">Total</span><span class="tot">${brl(o.total)}</span></div>
    <p class="small mute">Pagamento: ${esc({ pix: 'Pix', cartao: 'Cartão de crédito', dinheiro: 'Dinheiro na entrega' }[o.pay] || o.pay)} · Entrega em ${esc(o.addr)}</p>
  </section>`;
};

V.pedidos = () => {
  const list = [...S.orders].sort((a, b) => b.at - a.at);
  return `<div class="bar"><h1>Pedidos</h1></div>
  ${list.length ? list.map(o => {
    const { k } = stepOf(o), live = k < 3;
    return `<div class="order">
      <div class="top2"><span class="logo" ${hue(o.hue)}>${o.emoji}</span><div style="flex:1"><b>${esc(o.storeName)}</b><div class="meta">${fmtDate(o.at)}, ${fmtTime(o.at)}<span class="dot">${brl(o.total)}</span></div></div><span class="pill ${live ? 'live' : ''}">${live ? STEPS[k][0] : 'Entregue'}</span></div>
      <div class="items">${o.items.map(i => `${i.qty}× ${esc(i.name)}`).join(' · ')}</div>
      <div class="acts"><a class="btn ghost" href="#pedido-${esc(o.id)}">${live ? 'Acompanhar' : 'Detalhes'}</a><button class="btn primary" data-act="reorder" data-id="${esc(o.id)}">Pedir de novo</button></div>
    </div>`;
  }).join('') : `<div class="empty"><span class="big">🧾</span><b>Você ainda não fez pedidos</b>Que tal um bowl da Horta Viva?<br><br><a class="btn primary" href="#inicio">Explorar lojas</a></div>`}`;
};

V.perfil = () => {
  const favs = S.favs.map(id => C.byId[id]).filter(Boolean);
  return `<div class="me"><span class="avatar">${esc((S.name || 'V')[0].toUpperCase())}</span><div><h1>Olá, ${esc(S.name)}!</h1><span class="mute small">${S.orders.length} ${S.orders.length === 1 ? 'pedido feito' : 'pedidos feitos'} no iVeg</span></div></div>
  ${favs.length ? `<h2 class="h2">Favoritos</h2><div class="stores">${favs.map(storeCard).join('')}</div>` : ''}
  <div class="menu">
    <a href="#pedidos">${I.receipt}<span class="t">Meus pedidos<small>Acompanhe e repita pedidos</small></span>${I.chev}</a>
    <a href="#cupons">${I.tag}<span class="t">Cupons<small>${Object.keys(D.coupons).length} disponíveis</small></span>${I.chev}</a>
    <button data-act="addr">${I.pin}<span class="t">Endereço<small>${esc(S.addr)}</small></span>${I.chev}</button>
    <button data-act="name">${I.card}<span class="t">Seus dados<small>Nome exibido no app</small></span>${I.chev}</button>
    <a href="#parceiro">${I.store}<span class="t">${S.myStore ? 'Minha loja: ' + esc(S.myStore.name) : 'Cadastre seu restaurante'}<small>${S.myStore ? S.partner.length + ' pratos no cardápio' : 'Só para cozinhas veganas e vegetarianas'}</small></span>${I.chev}</a>
    <a href="#sobre">${I.leaf}<span class="t">Sobre o iVeg<small>O que pode ser vendido aqui</small></span>${I.chev}</a>
  </div>`;
};

V.cupons = () => `<div class="bar"><button class="iconbtn" data-act="back" aria-label="Voltar">${I.back}</button><h1>Cupons</h1></div>
  <div class="prose">${Object.entries(D.coupons).map(([code, c]) => `<div class="applied" style="margin-bottom:10px">${I.tag}<span>${code}<br><small>${esc(c.label)}</small></span><button class="btn primary" style="margin-left:auto;min-height:40px" data-act="usecoupon" data-code="${code}">${S.coupon === code ? 'Ativo' : 'Usar'}</button></div>`).join('')}
  <p class="small mute">Um cupom por pedido. O cupom ativo é aplicado na sacola.</p></div>`;

const RULES = `<div class="rules">
    <div class="rule"><span class="k no">Não aceito</span>Carne, frango, peixe, frutos do mar, bacon, embutidos, gelatina, caldo de carne</div>
    <div class="rule"><span class="k tag vt">Vegetariano</span>Sem carne, com leite, queijo, manteiga, ovos ou mel</div>
    <div class="rule"><span class="k tag vg">Vegano</span>Nenhum ingrediente de origem animal</div>
  </div>`;
const FOOD_CATS = () => D.categories.filter(c => !['vegano', 'vegetariano'].includes(c.id));
const TIMES = [[15, 25], [20, 30], [30, 45], [40, 55]];

V.parceiro = () => {
  const st = S.myStore;
  const bar = `<div class="bar"><button class="iconbtn" data-act="back" aria-label="Voltar">${I.back}</button><h1>iVeg para restaurantes</h1></div>`;
  if (!st || ui.editStore) {
    const v = st || { name: '', cat: 'saudavel', emoji: '🥗', kind: 'vegano', time: [20, 30], fee: 0 };
    return bar + `<div class="prose">
      <h2 style="margin-top:0">${st ? 'Editar sua loja' : 'Cadastre seu restaurante'}</h2>
      <p>O iVeg é exclusivo para cozinhas <b>veganas</b> e <b>vegetarianas</b>. Toda loja e todo prato cadastrado aqui passa por esta regra:</p>
      ${RULES}
      <form id="sform">
        <label class="field">Nome do restaurante<input id="sn" required maxlength="40" value="${esc(v.name)}" placeholder="Ex.: Cantina Girassol"></label>
        <div class="field">Tipo de cozinha<div class="kinds">${Object.entries(KINDS).map(([k, [n, d]]) => `<label class="pay"><input type="radio" name="kind" value="${k}" ${v.kind === k ? 'checked' : ''}><span>${n}<small>${d}</small></span></label>`).join('')}</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <label class="field">Especialidade<select id="sc">${FOOD_CATS().map(c => `<option value="${c.id}" ${v.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
          <label class="field">Ícone<select id="se">${['🥗', '🍲', '🍔', '🍕', '🍣', '🌮', '🍛', '🍰', '🍇', '🥟', '👩‍🍳'].map(e => `<option ${v.emoji === e ? 'selected' : ''}>${e}</option>`).join('')}</select></label>
          <label class="field">Tempo de entrega<select id="st">${TIMES.map((t, i) => `<option value="${i}" ${v.time[0] === t[0] ? 'selected' : ''}>${t[0]}-${t[1]} min</option>`).join('')}</select></label>
          <label class="field">Taxa de entrega (R$)<input id="sf" inputmode="decimal" value="${String(v.fee).replace('.', ',')}"></label>
        </div>
        <button class="btn primary wide" style="margin-top:16px">${st ? 'Salvar loja' : 'Cadastrar restaurante'}</button>
        ${st ? '<button type="button" class="btn ghost wide" style="margin-top:8px" data-act="canceledit">Cancelar</button>' : ''}
      </form></div>`;
  }
  const mine = S.partner;
  return bar + `<div class="prose">
    <div class="mystore"><span class="logo" style="--h:84">${esc(st.emoji)}</span><div style="flex:1"><b>${esc(st.name)}</b><div class="meta">${esc(KINDS[st.kind][0])}<span class="dot">${esc(catName(st.cat))}</span></div></div><button class="btn link" data-act="editstore">Editar</button></div>
    <h2 style="margin-top:0">Cadastrar prato</h2>
    <p class="mute">${st.kind === 'vegano' ? 'Sua cozinha é 100% vegana: só entram pratos sem nenhum ingrediente de origem animal.' : 'Entram pratos veganos e vegetarianos. Pratos com carne, frango, peixe ou frutos do mar são recusados.'} O iVeg confere os ingredientes enquanto você digita.</p>
    <form id="pform">
      <label class="field">Nome do prato<input id="pn" required maxlength="60" placeholder="Ex.: Strogonoff de cogumelos"></label>
      <label class="field">Descrição<input id="pd" maxlength="140" placeholder="Ex.: Cogumelos frescos em molho cremoso"></label>
      <label class="field">Ingredientes<span>Todos, separados por vírgula</span><textarea id="pi" required rows="3" placeholder="cogumelo paris, creme de leite de aveia, cebola, mostarda"></textarea></label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <label class="field">Preço (R$)<input id="pp" required inputmode="decimal" placeholder="34,90"></label>
        <label class="field">Foto<select id="pe">${['🍲', '🥗', '🍝', '🍛', '🍔', '🌯', '🍕', '🥟', '🍰', '🥤'].map(e => `<option>${e}</option>`).join('')}</select></label>
      </div>
      <div id="verdict" class="verdict ok" hidden></div>
      <button class="btn primary wide" style="margin-top:14px">Publicar no cardápio</button>
    </form>
    <h2>Seu cardápio (${mine.length})</h2>
    ${mine.length ? mine.map((m, i) => `<div class="line"><span class="pic" style="--h:84;width:48px;height:48px;font-size:26px">${esc(m.emoji)}</span><div class="txt"><b>${esc(m.name)}</b><div class="meta">${dietTag(F.classify(m.ing).status)} ${brl(m.price)}</div></div><button class="iconbtn" data-act="pdel" data-i="${i}" aria-label="Remover ${esc(m.name)}">${I.trash}</button></div>`).join('') + `<p><a class="btn ghost wide" href="#loja-sua-cozinha">Ver minha loja no app</a></p>`
      : '<p class="mute">Sua loja aparece para os clientes assim que o primeiro prato for publicado.</p>'}
    ${S.blocked.length ? `<h2>Cadastros recusados (${S.blocked.length})</h2><div class="log">${S.blocked.slice(-6).reverse().map(b => `<div><b>${esc(b.name)}</b><br><span class="mute">${esc(b.why)}</span></div>`).join('')}</div>` : ''}
  </div>`;
};

function verdictOf(r, kind, ings) {
  if (r.status === 'recusado') {
    const fromIng = r.blocked.filter(b => (ings || []).includes(b.text));
    const bad = [...new Set((fromIng.length ? fromIng : r.blocked).map(b => b.text))];
    return { ok: false, cls: 'no', why: 'Contém ' + bad.join(', '), html: `<b>Prato não aceito</b>O iVeg só vende comida vegana e vegetariana. Contém: ${bad.map(t => `<span class="mark">${esc(t)}</span>`).join(', ')}.` };
  }
  const animal = [...new Set(r.animal.map(a => a.text))];
  if (r.status === 'vegetariano' && kind === 'vegano') {
    return { ok: false, cls: 'no', why: 'Loja 100% vegana; contém ' + animal.join(', '), html: `<b>Não cabe numa cozinha 100% vegana</b>Contém ${animal.map(t => `<span class="mark">${esc(t)}</span>`).join(', ')}. Use a versão vegetal (ex.: “queijo de castanha”, “leite de aveia”) ou mude o tipo da loja.` };
  }
  if (r.status === 'vegetariano') return { ok: true, cls: 'vt', html: `<b>Aceito como vegetariano</b>Contém ${esc(animal.join(', '))}. Com versões vegetais, ele vira vegano.` };
  return { ok: true, cls: 'ok', html: '<b>Aceito como vegano 🌱</b>Nenhum ingrediente de origem animal.' };
}

V.sobre = () => `<div class="bar"><button class="iconbtn" data-act="back" aria-label="Voltar">${I.back}</button><h1>Sobre o iVeg</h1></div>
  <div class="prose">
    <p>O iVeg é um app de delivery de comida feito para <b>veganos e vegetarianos</b>. Não é um app comum com um filtro: aqui só existem restaurantes e pratos desse segmento.</p>
    <h2>O que pode ser cadastrado</h2>
    ${RULES}
    <p>Todo prato é cadastrado com a lista de ingredientes, e o iVeg confere cada um antes de publicar. Versões vegetais são aceitas: “queijo de castanha”, “carne de jaca”, “leite de aveia”, “maionese vegana”.</p>
    <p>Cozinhas cadastradas como <b>100% veganas</b> só podem publicar pratos veganos. Cozinhas <b>vegetarianas</b> podem publicar os dois tipos, e cada prato mostra o selo certo.</p>
    <p><a class="btn primary wide" href="#parceiro">${S.myStore ? 'Gerenciar minha loja' : 'Cadastrar meu restaurante'}</a></p>
    <p class="small mute" style="margin-top:16px">Lojas, pratos, preços e avaliações deste protótipo são exemplos.</p>
  </div>`;

V.notfound = () => `<div class="bar"><button class="iconbtn" data-act="home" aria-label="Início">${I.back}</button><h1>Ops</h1></div><div class="empty"><span class="big">🥬</span><b>Não encontramos esta página</b><a class="btn primary" href="#inicio">Voltar ao início</a></div>`;

/* ---------- roteamento ---------- */
let prevRoute = null;
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'inicio';
  const m = h.match(/^(loja|pedido)-(.+)$/);
  return m ? { v: m[1], id: m[2], h } : { v: V[h] ? h : 'notfound', h };
}
function render(keepScroll) {
  clearInterval(ui.tick);
  const r = route();
  const y = scrollY;
  $('#view').innerHTML = V[r.v](r.id);
  const tab = { inicio: 'inicio', busca: 'busca', pedidos: 'pedidos', pedido: 'pedidos', perfil: 'perfil', parceiro: 'perfil', sobre: 'perfil', cupons: 'perfil' }[r.v] || (r.v === 'loja' ? 'inicio' : '');
  document.querySelectorAll('#tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === tab));
  const t = totals();
  const showBag = t.count > 0 && !['sacola', 'pedido'].includes(r.v);
  const bar = $('#bagbar');
  bar.hidden = !showBag;
  $('#app').classList.toggle('has-bag', showBag);
  if (showBag) bar.innerHTML = `<span class="n">${t.count}</span>Ver sacola<span class="t">${brl(t.sub)}</span>`;
  if (r.v === 'pedido') { placeRider(); const o = S.orders.find(x => x.id === r.id); if (o && stepOf(o).k < 3) ui.tick = setInterval(() => render(true), 1000); }
  if (r.v === 'loja') watchSections();
  if (r.v === 'busca') { const q = $('#q'); if (!keepScroll && !ui.q && matchMedia('(hover:hover)').matches) q.focus(); }
  if (r.v === 'parceiro') bindPartner();
  window.scrollTo(0, keepScroll ? y : 0);
  document.title = r.v === 'loja' && C.byId[r.id] ? C.byId[r.id].name + ' · iVeg' : 'iVeg';
  prevRoute = r.h;
}
function placeRider() {
  const p = $('#rt'), g = $('#rider'), d = $('.map .done');
  if (!p || !g) return;
  const f = parseFloat(d.getAttribute('stroke-dasharray')) || 0;
  const pt = p.getPointAtLength(p.getTotalLength() * f);
  g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
}
let secObs;
function watchSections() {
  secObs?.disconnect();
  secObs = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach(e => {
      const i = e.target.id.split('-')[1];
      document.querySelectorAll('.stab').forEach(b => b.toggleAttribute('aria-current', b.dataset.sec === i));
      document.querySelector(`.stab[data-sec="${i}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }, { rootMargin: '-120px 0px -65% 0px' });
  document.querySelectorAll('.sec').forEach(s => secObs.observe(s));
}

/* ---------- folhas (modais) ---------- */
function openSheet(html, cls = '') {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="scrim" data-act="close"></div><div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  sh.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => sh.querySelector('[autofocus], .card button, .card input')?.focus(), 30);
}
function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.style.overflow = ''; }

let draft = null;
function openItem(sid, iid) {
  const it = findItem(sid, iid);
  if (!it) return;
  draft = { sid, iid, qty: 1 };
  const s = C.byId[sid];
  openSheet(`<button class="iconbtn float x" data-act="close" aria-label="Fechar">${I.x}</button>
    <div class="pic big" ${hue(s.hue)}>${esc(it.emoji)}</div>
    <div class="body">
      <h2>${esc(it.name)}</h2><p>${esc(it.desc)}</p>
      <div class="tags">${dietTag(it.diet)}${it.pop ? '<span class="tag promo">Mais pedido</span>' : ''}</div>
      <div class="ing"><b>Ingredientes:</b> ${esc(it.ing.join(', '))}</div>
      ${priceHtml(it)}
      <label class="field">Alguma observação?<textarea id="note" maxlength="140" rows="2" placeholder="Ex.: sem cebola, molho à parte"></textarea><span>Até 140 caracteres</span></label>
    </div>
    <div class="addrow"><div class="stepper"><button data-act="dq" data-d="-1" aria-label="Diminuir" disabled>${I.minus}</button><output id="dq">1</output><button data-act="dq" data-d="1" aria-label="Aumentar">${I.plus}</button></div>
      <button class="btn primary" data-act="add"><span>Adicionar</span><span id="dtot">${brl(it.price)}</span></button></div>`);
}
function addDraft(force) {
  const it = findItem(draft.sid, draft.iid);
  const note = ($('#note')?.value || '').trim().slice(0, 140);
  if (S.cart.store && S.cart.store !== draft.sid && S.cart.items.length && !force) {
    draft.note = note;
    const cur = C.byId[S.cart.store]?.name || 'outra loja';
    openSheet(`<div class="dialog"><h2>Trocar de loja?</h2><p>Sua sacola tem itens de <b>${esc(cur)}</b>. Para adicionar este prato, vamos limpar a sacola.</p>
      <div class="acts"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn primary" data-act="force">Limpar e adicionar</button></div></div>`);
    return;
  }
  if (force) S.cart = { store: null, items: [] };
  const n = force ? draft.note : note;
  S.cart.store = draft.sid;
  const same = S.cart.items.find(l => l.id === draft.iid && (l.note || '') === n);
  if (same) same.qty += draft.qty; else S.cart.items.push({ id: draft.iid, qty: draft.qty, note: n });
  save(); closeSheet(); render(true);
  toast(`${draft.qty}× ${it.name} na sacola`);
}

function askText(title, label, value, key, after) {
  openSheet(`<form class="dialog" id="tform"><h2>${esc(title)}</h2><label class="field">${esc(label)}<input id="tin" value="${esc(value)}" maxlength="80" required autofocus></label>
    <div class="acts"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn primary">Salvar</button></div></form>`);
  $('#tform').addEventListener('submit', e => { e.preventDefault(); const v = $('#tin').value.trim(); if (!v) return; S[key] = v; save(); closeSheet(); render(true); after && toast(after); });
}

function sortSheet() {
  openSheet(`<div class="dialog"><h2>Ordenar lojas por</h2><div class="pays" style="margin-top:12px">${SORTS.map((s, i) => `<label class="pay"><input type="radio" name="sort" value="${i}" ${ui.sort === i ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></div>`);
  $('#sheet').querySelectorAll('input[name=sort]').forEach(r => r.addEventListener('change', () => { ui.sort = +r.value; closeSheet(); render(true); }));
}

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- parceiro ---------- */
function bindPartner() {
  const sf = $('#sform');
  if (sf) {
    sf.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#sn').value.trim();
      const r = F.classify([], name);
      if (r.status === 'recusado') { toast('O nome sugere carne. O iVeg é só para cozinhas veganas e vegetarianas.'); $('#sn').focus(); return; }
      const fee = parseFloat(($('#sf').value || '0').replace(',', '.'));
      const kind = sf.querySelector('input[name=kind]:checked').value;
      S.myStore = { name, cat: $('#sc').value, emoji: $('#se').value, kind, time: TIMES[+$('#st').value], fee: fee > 0 && fee < 100 ? fee : 0 };
      if (kind === 'vegano') {
        const before = S.partner.length;
        S.partner = S.partner.filter(m => F.classify(m.ing).status === 'vegano');
        if (S.partner.length < before) toast(`${before - S.partner.length} prato(s) vegetariano(s) saíram do cardápio`);
      }
      ui.editStore = false; save(); buildCatalog(); render();
      if (!S.partner.length) toast('Restaurante cadastrado! Agora publique o primeiro prato.');
    });
    return;
  }
  const f = $('#pform'), v = $('#verdict');
  if (!f) return;
  const ings = () => $('#pi').value.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
  const check = () => {
    const list = ings();
    if (!list.length && !$('#pn').value.trim()) { v.hidden = true; return null; }
    const o = verdictOf(F.classify(list, $('#pn').value), S.myStore.kind, list);
    v.className = 'verdict ' + o.cls; v.innerHTML = o.html; v.hidden = false;
    return o;
  };
  f.addEventListener('input', check);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const o = check();
    if (!o) return;
    if (!o.ok) {
      S.blocked.push({ name: $('#pn').value.trim() || 'Prato sem nome', why: o.why, at: Date.now() });
      S.blocked = S.blocked.slice(-20); save();
      toast('Prato não publicado: fora do segmento do iVeg');
      return;
    }
    const price = parseFloat($('#pp').value.replace(/\./g, '').replace(',', '.'));
    if (!(price > 0 && price < 10000)) { toast('Informe um preço válido'); $('#pp').focus(); return; }
    const r = F.classify(ings());
    S.partner.push({ id: 'p' + Date.now().toString(36), name: $('#pn').value.trim(), desc: $('#pd').value.trim() || 'Prato da casa.', ing: ings(), price, emoji: $('#pe').value });
    save(); buildCatalog(); render();
    toast(`Publicado como ${r.status} em ${S.myStore.name}`);
  });
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-act],[data-item],[data-cat],[data-chip],[data-q],[data-sec],[data-cat-go]');
  if (!el) return;
  const d = el.dataset;
  if (d.go) { location.hash = d.go; return; }
  if (d.item) { const [s, i] = d.item.split('|'); openItem(s, i); return; }
  if (d.cat) { ui.cat = ui.cat === d.cat ? null : d.cat; render(true); return; }
  if (d.catGo) { ui.cat = d.catGo; location.hash = 'inicio'; return; }
  if (d.chip) { ui.chips.has(d.chip) ? ui.chips.delete(d.chip) : ui.chips.add(d.chip); render(true); return; }
  if (d.q) { ui.q = d.q; render(true); return; }
  if (d.sec) { document.getElementById('sec-' + d.sec)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
  const t = totals();
  switch (d.act) {
    case 'close': closeSheet(); break;
    case 'back': history.length > 1 && prevRoute ? history.back() : (location.hash = 'inicio'); break;
    case 'home': location.hash = 'inicio'; break;
    case 'addr': askText('Endereço de entrega', 'Rua e número', S.addr, 'addr', 'Endereço atualizado'); break;
    case 'name': askText('Seus dados', 'Como podemos te chamar?', S.name, 'name', 'Nome atualizado'); break;
    case 'sort': sortSheet(); break;
    case 'fav': { const id = d.id; S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : [...S.favs, id]; save(); render(true); toast(S.favs.includes(id) ? 'Loja favoritada' : 'Removida dos favoritos'); break; }
    case 'dq': { const it = findItem(draft.sid, draft.iid); draft.qty = Math.max(1, Math.min(20, draft.qty + +d.d)); $('#dq').textContent = draft.qty; $('#dtot').textContent = brl(it.price * draft.qty); $('[data-act=dq][data-d="-1"]').disabled = draft.qty === 1; break; }
    case 'add': addDraft(false); break;
    case 'force': addDraft(true); break;
    case 'inc': case 'dec': {
      const l = t.lines[+d.i]; const real = S.cart.items.find(x => x.id === l.id && (x.note || '') === (l.note || ''));
      real.qty += d.act === 'inc' ? 1 : -1;
      if (real.qty <= 0) S.cart.items = S.cart.items.filter(x => x !== real);
      if (!S.cart.items.length) S.cart.store = null;
      save(); render(true); break;
    }
    case 'clear': S.cart = { store: null, items: [] }; save(); render(); toast('Sacola limpa'); break;
    case 'uncoupon': S.coupon = null; save(); render(true); break;
    case 'usecoupon': S.coupon = d.code; save(); render(true); toast(`Cupom ${d.code} ativado`); break;
    case 'checkout': {
      if (!t.lines.length || t.sub < t.st.min) return;
      const o = {
        id: 'o' + Date.now().toString(36), at: Date.now(), store: t.st.id, storeName: t.st.name, emoji: t.st.emoji, hue: t.st.hue,
        items: t.lines.map(l => ({ id: l.id, name: l.item.name, qty: l.qty, price: l.item.price, note: l.note })),
        sub: t.sub, fee: t.fee, disc: t.disc, total: t.total, pay: S.pay, addr: S.addr, coupon: t.disc ? S.coupon : null
      };
      S.orders.push(o); S.cart = { store: null, items: [] }; S.coupon = null; save();
      location.hash = 'pedido-' + o.id; break;
    }
    case 'reorder': {
      const o = S.orders.find(x => x.id === d.id);
      if (!o || !C.byId[o.store]) { toast('Essa loja não está disponível agora'); return; }
      const items = o.items.filter(i => findItem(o.store, i.id)).map(i => ({ id: i.id, qty: i.qty, note: i.note || '' }));
      S.cart = { store: o.store, items }; save(); location.hash = 'sacola'; break;
    }
    case 'editstore': ui.editStore = true; render(); break;
    case 'canceledit': ui.editStore = false; render(); break;
    case 'pdel': S.partner.splice(+d.i, 1); if (S.cart.store === 'sua-cozinha') S.cart = { store: null, items: [] }; save(); buildCatalog(); render(true); toast('Prato removido'); break;
  }
});
document.addEventListener('change', e => { if (e.target.name === 'pay') { S.pay = e.target.value; save(); } });
document.addEventListener('submit', e => {
  if (e.target.id === 'cform') {
    e.preventDefault();
    const code = $('#cin').value.trim().toUpperCase();
    if (D.coupons[code]) { S.coupon = code; save(); render(true); toast('Cupom aplicado'); }
    else { toast('Cupom inválido'); $('#cin').select(); }
  }
  if (e.target.id === 'qform') {
    e.preventDefault();
    const q = ui.q.trim();
    if (q) { S.recent = [q, ...S.recent.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 6); save(); }
    document.activeElement?.blur();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { ui.q = e.target.value; const tmp = document.createElement('div'); tmp.innerHTML = V.busca(); $('#qres').replaceWith(tmp.querySelector('#qres')); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
addEventListener('hashchange', () => { closeSheet(); render(); });

buildCatalog();
render();
}
