/* Filtro iVeg: decide se um prato pode entrar no catálogo.
   Regra: só entram pratos veganos ou vegetarianos.
   - Qualquer carne, ave, peixe ou fruto do mar  -> recusado
   - Laticínios, ovos ou mel (sem carne)         -> vegetariano
   - Nenhum ingrediente de origem animal         -> vegano
   Ingredientes com qualificador vegetal ("queijo de castanha",
   "carne de jaca", "leite de aveia", "maionese vegana") contam como vegetais. */
(function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const MEAT = [
    'carne', 'carnes', 'carne moida', 'carne seca', 'charque', 'frango', 'galinha', 'peito de frango',
    'peixe', 'porco', 'suino', 'bacon', 'presunto', 'salame', 'linguica', 'calabresa', 'pepperoni',
    'mortadela', 'costela', 'picanha', 'lombo', 'file mignon', 'alcatra', 'maminha', 'cupim',
    'fraldinha', 'acem', 'patinho', 'camarao', 'camaroes', 'atum', 'salmao', 'sardinha', 'bacalhau',
    'anchova', 'anchovas', 'tilapia', 'lula', 'polvo', 'mexilhao', 'ostra', 'ostras', 'marisco',
    'mariscos', 'caranguejo', 'siri', 'lagosta', 'kani', 'caviar', 'ovas', 'peru', 'pato', 'cordeiro',
    'carneiro', 'cabrito', 'vitela', 'chourico', 'salsicha', 'salsichao', 'toucinho', 'torresmo',
    'banha', 'gelatina', 'caldo de carne', 'caldo de galinha', 'caldo de peixe', 'figado', 'moela',
    'pancetta', 'prosciutto', 'parma', 'nuggets', 'hamburguer de carne', 'pernil', 'paio'
  ];

  const ANIMAL = [
    'queijo', 'queijos', 'mussarela', 'mucarela', 'parmesao', 'provolone', 'gorgonzola', 'ricota',
    'cheddar', 'catupiry', 'requeijao', 'cream cheese', 'burrata', 'brie', 'gouda', 'emmental',
    'coalho', 'paneer', 'feta', 'leite', 'manteiga', 'ghee', 'creme de leite', 'nata', 'chantilly',
    'iogurte', 'coalhada', 'whey', 'soro de leite', 'ovo', 'ovos', 'gema', 'gemas', 'maionese', 'mel',
    'leite condensado', 'doce de leite', 'leite em po'
  ];

  const PLANT = [
    'vegan', 'vegetal', 'plant', 'de jaca', 'de soja', 'de coco', 'de aveia', 'de amendoa', 'de amendoas',
    'de castanha', 'de castanhas', 'de caju', 'de arroz', 'de amendoim', 'de cacau', 'de agave',
    'de tofu', 'de cogumelo', 'de cogumelos', 'de grao', 'de ervilha', 'de seitan', 'de inhame',
    'de batata', 'de mandioca', 'de karite', 'de abacate', 'de feijao', 'de lentilha', 'de girassol'
  ];

  const rx = t => new RegExp('(^|[^a-z])' + t.replace(/ /g, '\\s+') + '([^a-z]|$)');
  const MEAT_RX = MEAT.map(t => [t, rx(t)]);
  const ANIMAL_RX = ANIMAL.map(t => [t, rx(t)]);

  const isPlant = n => PLANT.some(q => n.includes(q));
  const hit = (n, list) => (list.find(([, r]) => r.test(n)) || [])[0];

  function classify(ingredients, name) {
    const blocked = [], animal = [];
    const check = (raw, onlyMeat) => {
      const n = norm(raw);
      if (!n || isPlant(n)) return;
      const m = hit(n, MEAT_RX);
      if (m) { blocked.push({ text: raw, term: m }); return; }
      if (onlyMeat) return;
      const a = hit(n, ANIMAL_RX);
      if (a) animal.push({ text: raw, term: a });
    };
    (ingredients || []).forEach(i => check(i, false));
    if (name) check(name, true);
    const status = blocked.length ? 'recusado' : animal.length ? 'vegetariano' : 'vegano';
    return { status, blocked, animal };
  }

  const api = { classify, norm };
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.IvegFilter = api;
})();
