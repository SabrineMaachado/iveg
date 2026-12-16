/* Catálogo de exemplo do iVeg: só lojas e pratos veganos e vegetarianos.
   A dieta de cada prato (vegano/vegetariano) não é declarada à mão: ela é
   calculada pela regra de cadastro (veg-filter.js) a partir dos ingredientes. */
window.IVEG_DATA = {
  categories: [
    { id: 'vegano', name: 'Vegano', emoji: '🌱' },
    { id: 'vegetariano', name: 'Vegetariano', emoji: '🧀' },
    { id: 'lanches', name: 'Lanches', emoji: '🍔' },
    { id: 'pizza', name: 'Pizza', emoji: '🍕' },
    { id: 'japonesa', name: 'Japonesa', emoji: '🍣' },
    { id: 'brasileira', name: 'Brasileira', emoji: '🍲' },
    { id: 'saudavel', name: 'Saudável', emoji: '🥗' },
    { id: 'acai', name: 'Açaí', emoji: '🍇' },
    { id: 'doces', name: 'Doces', emoji: '🍰' },
    { id: 'mexicana', name: 'Mexicana', emoji: '🌮' },
    { id: 'indiana', name: 'Indiana', emoji: '🍛' }
  ],

  banners: [
    { title: 'Entrega grátis', sub: 'Use o cupom FRETEVERDE', emoji: '🛵', hue: 84 },
    { title: '10% off no seu pedido', sub: 'Cupom IVEG10, até R$ 20', emoji: '🥑', hue: 140 },
    { title: 'R$ 15 off acima de R$ 40', sub: 'Cupom PRIMEIRA15', emoji: '🥦', hue: 48 },
    { title: 'Tem restaurante vegano ou vegetariano?', sub: 'Cadastre sua loja no iVeg', emoji: '👩‍🍳', hue: 200, go: 'parceiro' }
  ],

  coupons: {
    IVEG10: { label: '10% de desconto (até R$ 20)', pct: 10, max: 20 },
    FRETEVERDE: { label: 'Entrega grátis', free: true },
    PRIMEIRA15: { label: 'R$ 15 off em pedidos acima de R$ 40', off: 15, min: 40 }
  },

  stores: [
    {
      id: 'horta-viva', name: 'Horta Viva', emoji: '🥗', hue: 110, cat: ['saudavel'],
      rating: 4.9, reviews: 1820, dist: 1.2, time: [20, 30], fee: 0, min: 20, promo: 'Entrega grátis',
      sections: [
        { title: 'Destaques', items: [
          { id: 'hv1', name: 'Bowl de quinoa e grão-de-bico', desc: 'Quinoa, grão-de-bico assado, abacate, tomate-cereja, folhas e molho tahine.', price: 38.9, emoji: '🥙', pop: true, ing: ['quinoa', 'grão-de-bico', 'abacate', 'tomate-cereja', 'mix de folhas', 'tahine', 'limão'] },
          { id: 'hv2', name: 'Salada tropical com manga', desc: 'Rúcula, manga, palmito, castanha-de-caju tostada e vinagrete de maracujá.', price: 32.5, emoji: '🥭', ing: ['rúcula', 'manga', 'palmito', 'castanha-de-caju', 'maracujá', 'azeite'] }
        ] },
        { title: 'Wraps e quentes', items: [
          { id: 'hv3', name: 'Wrap de homus e falafel', desc: 'Tortilha integral, falafel, homus, pepino, cebola roxa e hortelã.', price: 29.9, emoji: '🌯', ing: ['tortilha integral', 'falafel', 'homus', 'pepino', 'cebola roxa', 'hortelã'] },
          { id: 'hv4', name: 'Tofu mexido com espinafre', desc: 'Tofu temperado com cúrcuma, espinafre e tomate. Acompanha salada.', price: 27.9, emoji: '🍳', ing: ['tofu', 'espinafre', 'tomate', 'cúrcuma', 'mix de folhas'] }
        ] },
        { title: 'Bebidas', items: [
          { id: 'hv5', name: 'Suco verde 400 ml', desc: 'Couve, maçã, gengibre, limão e hortelã. Sem açúcar.', price: 14.9, emoji: '🥤', ing: ['couve', 'maçã', 'gengibre', 'limão', 'hortelã'] },
          { id: 'hv6', name: 'Kombucha de hibisco', desc: 'Fermentada artesanalmente, 300 ml.', price: 16.0, emoji: '🍹', ing: ['chá verde', 'hibisco', 'açúcar orgânico'] }
        ] }
      ]
    },
    {
      id: 'burger-raiz', name: 'Burger Raiz', emoji: '🍔', hue: 32, cat: ['lanches'],
      rating: 4.8, reviews: 3410, dist: 2.4, time: [30, 40], fee: 5.99, min: 25, promo: '20% off no combo',
      sections: [
        { title: 'Burgers', items: [
          { id: 'br1', name: 'Raiz Clássico', desc: 'Blend de feijão preto e beterraba, queijo de castanha, alface, tomate e maionese vegana no pão de batata.', price: 34.9, emoji: '🍔', pop: true, ing: ['feijão preto', 'beterraba', 'queijo de castanha', 'alface', 'tomate', 'maionese vegana', 'pão de batata'] },
          { id: 'br2', name: 'Smash de grão', desc: 'Dois smash de grão-de-bico, cheddar vegano, cebola caramelizada e picles.', price: 36.9, emoji: '🍔', ing: ['grão-de-bico', 'cheddar vegano', 'cebola caramelizada', 'picles', 'pão de batata'] },
          { id: 'br3', name: 'Cogumelo Supremo', desc: 'Portobello grelhado, rúcula, tomate seco e aioli de alho assado.', price: 38.9, emoji: '🍄', ing: ['cogumelo portobello', 'rúcula', 'tomate seco', 'aioli vegano', 'pão australiano'] }
        ] },
        { title: 'Acompanhamentos', items: [
          { id: 'br4', name: 'Fritas rústicas', desc: 'Batatas com casca, alecrim e sal grosso.', price: 16.9, from: 19.9, emoji: '🍟', ing: ['batata', 'alecrim', 'sal grosso', 'óleo vegetal'] },
          { id: 'br5', name: 'Anéis de cebola', desc: 'Empanados na cerveja, com molho barbecue.', price: 18.9, emoji: '🧅', ing: ['cebola', 'farinha de trigo', 'cerveja', 'molho barbecue'] }
        ] },
        { title: 'Bebidas e sobremesas', items: [
          { id: 'br6', name: 'Milkshake de aveia e cacau', desc: 'Sorvete vegano, leite de aveia e cacau 70%. 400 ml.', price: 22.9, emoji: '🥤', ing: ['sorvete vegano', 'leite de aveia', 'cacau'] }
        ] }
      ]
    },
    {
      id: 'nonna-verde', name: 'Forno da Nonna Verde', emoji: '🍕', hue: 8, cat: ['pizza'],
      rating: 4.7, reviews: 2290, dist: 3.1, time: [35, 50], fee: 7.49, min: 35,
      sections: [
        { title: 'Pizzas tradicionais', items: [
          { id: 'nv1', name: 'Margherita', desc: 'Molho de tomate San Marzano, mussarela de búfala e manjericão fresco.', price: 54.0, emoji: '🍕', pop: true, ing: ['massa de fermentação natural', 'molho de tomate', 'mussarela de búfala', 'manjericão'] },
          { id: 'nv2', name: 'Quatro queijos', desc: 'Mussarela, gorgonzola, parmesão e provolone.', price: 62.0, emoji: '🧀', ing: ['massa de fermentação natural', 'mussarela', 'gorgonzola', 'parmesão', 'provolone'] }
        ] },
        { title: 'Pizzas veganas', items: [
          { id: 'nv3', name: 'Abobrinha e tomate confit', desc: 'Molho rústico, abobrinha grelhada, tomate confit, azeitonas e queijo de castanha.', price: 58.0, emoji: '🍅', ing: ['massa de fermentação natural', 'molho de tomate', 'abobrinha', 'tomate confit', 'azeitona', 'queijo de castanha'] },
          { id: 'nv4', name: 'Calabresa de soja', desc: 'Calabresa de soja defumada, cebola roxa e orégano.', price: 59.0, emoji: '🫑', ing: ['massa de fermentação natural', 'molho de tomate', 'calabresa de soja', 'cebola roxa', 'orégano'] }
        ] },
        { title: 'Calzones', items: [
          { id: 'nv5', name: 'Calzone de espinafre e ricota', desc: 'Massa fechada recheada com espinafre refogado e ricota temperada.', price: 46.0, emoji: '🥟', ing: ['massa', 'espinafre', 'ricota', 'alho', 'noz-moscada'] }
        ] }
      ]
    },
    {
      id: 'sushi-broto', name: 'Sushi Broto', emoji: '🍣', hue: 350, cat: ['japonesa'],
      rating: 4.8, reviews: 1540, dist: 2.0, time: [30, 45], fee: 6.99, min: 30, promo: 'Combo 24 peças R$ 69',
      sections: [
        { title: 'Combinados', items: [
          { id: 'sb1', name: 'Combo Broto 24 peças', desc: 'Uramakis de manga, hot roll de shitake, niguiris de tofu e hossomakis de pepino.', price: 69.0, from: 84.0, emoji: '🍱', pop: true, ing: ['arroz japonês', 'alga nori', 'manga', 'shitake', 'tofu', 'pepino', 'gergelim'] }
        ] },
        { title: 'Rolls', items: [
          { id: 'sb2', name: 'Uramaki de manga e pepino', desc: '8 peças com gergelim e cebolinha.', price: 28.0, emoji: '🍣', ing: ['arroz japonês', 'alga nori', 'manga', 'pepino', 'gergelim'] },
          { id: 'sb3', name: 'Hot roll de shitake', desc: '10 peças empanadas, com cream cheese de castanha e tarê.', price: 32.0, emoji: '🍤', ing: ['arroz japonês', 'alga nori', 'shitake', 'cream cheese de castanha', 'farinha panko', 'tarê'] },
          { id: 'sb4', name: 'Temaki de tofu grelhado', desc: 'Tofu grelhado no shoyu, cebolinha e crispy de alho-poró.', price: 26.0, emoji: '🌯', ing: ['arroz japonês', 'alga nori', 'tofu', 'shoyu', 'cebolinha', 'alho-poró'] }
        ] },
        { title: 'Entradas', items: [
          { id: 'sb5', name: 'Guioza de legumes', desc: '6 unidades na chapa, com molho ponzu.', price: 24.0, emoji: '🥟', ing: ['massa de guioza', 'repolho', 'cenoura', 'cogumelo', 'gengibre', 'ponzu'] },
          { id: 'sb6', name: 'Missoshiru', desc: 'Sopa de missô com tofu, wakame e cebolinha.', price: 14.0, emoji: '🍜', ing: ['missô', 'tofu', 'alga wakame', 'cebolinha'] }
        ] }
      ]
    },
    {
      id: 'tempero-de-vo', name: 'Tempero de Vó', emoji: '🍲', hue: 22, cat: ['brasileira'],
      rating: 4.9, reviews: 4120, dist: 1.8, time: [25, 40], fee: 4.99, min: 25,
      sections: [
        { title: 'Pratos do dia', items: [
          { id: 'tv1', name: 'Feijoada vegana', desc: 'Feijão preto com defumado de cogumelos, couve refogada, farofa de banana, arroz e laranja.', price: 39.9, emoji: '🍲', pop: true, ing: ['feijão preto', 'defumado de cogumelos', 'couve', 'farofa de banana', 'arroz', 'laranja'] },
          { id: 'tv2', name: 'Moqueca de banana-da-terra', desc: 'Banana-da-terra, pimentões, leite de coco e azeite de dendê. Com arroz e pirão.', price: 42.9, emoji: '🥘', ing: ['banana-da-terra', 'pimentão', 'leite de coco', 'azeite de dendê', 'coentro', 'arroz'] },
          { id: 'tv3', name: 'Escondidinho de mandioca', desc: 'Purê de mandioca gratinado com queijo coalho e recheio de abóbora com carne de jaca.', price: 36.9, emoji: '🥧', ing: ['mandioca', 'queijo coalho', 'manteiga', 'abóbora', 'carne de jaca'] }
        ] },
        { title: 'Petiscos', items: [
          { id: 'tv4', name: 'Pão de queijo (6 un.)', desc: 'Polvilho, queijo meia-cura e muito amor.', price: 15.9, emoji: '🧀', ing: ['polvilho', 'queijo meia-cura', 'leite', 'ovos'] },
          { id: 'tv5', name: 'Bolinho de feijoada vegana', desc: '6 unidades com geleia de pimenta.', price: 21.9, emoji: '🧆', ing: ['feijão preto', 'farinha de mandioca', 'couve', 'geleia de pimenta'] }
        ] }
      ]
    },
    {
      id: 'taco-verde', name: 'Taco Verde', emoji: '🌮', hue: 60, cat: ['mexicana'],
      rating: 4.6, reviews: 980, dist: 3.6, time: [35, 45], fee: 6.49, min: 30,
      sections: [
        { title: 'Tacos e burritos', items: [
          { id: 'tc1', name: 'Tacos de jaca (3 un.)', desc: 'Carne de jaca desfiada ao chipotle, pico de gallo e coentro.', price: 33.9, emoji: '🌮', pop: true, ing: ['tortilha de milho', 'carne de jaca', 'chipotle', 'tomate', 'cebola', 'coentro'] },
          { id: 'tc2', name: 'Burrito de feijão', desc: 'Feijão refrito, arroz mexicano, guacamole e sour cream.', price: 35.9, emoji: '🌯', ing: ['tortilha de trigo', 'feijão', 'arroz', 'guacamole', 'creme de leite'] },
          { id: 'tc3', name: 'Quesadilla de queijo e milho', desc: 'Tortilha tostada com queijo derretido e milho.', price: 29.9, emoji: '🫓', ing: ['tortilha de trigo', 'queijo', 'milho', 'pimenta jalapeño'] }
        ] },
        { title: 'Para dividir', items: [
          { id: 'tc4', name: 'Nachos com guacamole', desc: 'Totopos crocantes, guacamole da casa e salsa.', price: 27.9, emoji: '🥑', ing: ['tortilha de milho', 'abacate', 'tomate', 'cebola', 'limão', 'coentro'] }
        ] }
      ]
    },
    {
      id: 'acai-da-mata', name: 'Açaí da Mata', emoji: '🍇', hue: 285, cat: ['acai', 'doces'],
      rating: 4.8, reviews: 5230, dist: 1.0, time: [15, 25], fee: 0, min: 15, promo: 'Entrega grátis',
      sections: [
        { title: 'Açaí', items: [
          { id: 'am1', name: 'Açaí 500 ml tradicional', desc: 'Açaí puro com granola, banana e xarope de guaraná.', price: 24.9, emoji: '🍇', pop: true, ing: ['açaí', 'granola', 'banana', 'xarope de guaraná'] },
          { id: 'am2', name: 'Açaí 500 ml com leite condensado', desc: 'Com morango, leite em pó e leite condensado.', price: 27.9, emoji: '🍓', ing: ['açaí', 'morango', 'leite em pó', 'leite condensado'] },
          { id: 'am3', name: 'Bowl de cupuaçu e cacau', desc: 'Creme de cupuaçu, nibs de cacau, coco ralado e mel de agave.', price: 26.9, emoji: '🥥', ing: ['cupuaçu', 'nibs de cacau', 'coco ralado', 'mel de agave'] }
        ] }
      ]
    },
    {
      id: 'doce-folha', name: 'Doce Folha', emoji: '🍰', hue: 330, cat: ['doces'],
      rating: 4.9, reviews: 1310, dist: 2.7, time: [25, 35], fee: 5.49, min: 20,
      sections: [
        { title: 'Bolos e tortas', items: [
          { id: 'df1', name: 'Bolo de cenoura com chocolate', desc: 'Fatia generosa com cobertura de brigadeiro.', price: 16.9, emoji: '🍰', pop: true, ing: ['cenoura', 'farinha de trigo', 'ovos', 'leite', 'chocolate', 'manteiga'] },
          { id: 'df2', name: 'Torta de limão', desc: 'Base crocante, creme de limão e merengue maçaricado.', price: 18.9, emoji: '🥧', ing: ['biscoito', 'manteiga', 'leite condensado', 'limão', 'claras de ovos'] }
        ] },
        { title: 'Veganos', items: [
          { id: 'df3', name: 'Brownie vegano', desc: 'Úmido, com castanha-do-pará e cacau 70%.', price: 14.9, emoji: '🍫', ing: ['cacau', 'farinha de aveia', 'açúcar mascavo', 'castanha-do-pará', 'óleo de coco'] },
          { id: 'df4', name: 'Brigadeiro de colher', desc: 'Feito com leite de coco e cacau. Pote 200 g.', price: 17.9, emoji: '🍮', ing: ['leite de coco', 'cacau', 'açúcar demerara'] }
        ] }
      ]
    },
    {
      id: 'curry-co', name: 'Curry & Co.', emoji: '🍛', hue: 40, cat: ['indiana'],
      rating: 4.7, reviews: 760, dist: 4.2, time: [40, 55], fee: 7.99, min: 35,
      sections: [
        { title: 'Curries', items: [
          { id: 'cc1', name: 'Chana masala', desc: 'Grão-de-bico ao molho de tomate e especiarias. Com arroz basmati.', price: 39.0, emoji: '🍛', pop: true, ing: ['grão-de-bico', 'tomate', 'cebola', 'garam masala', 'arroz basmati'] },
          { id: 'cc2', name: 'Paneer tikka masala', desc: 'Cubos de paneer grelhados em molho cremoso. Com arroz basmati.', price: 46.0, emoji: '🍲', ing: ['paneer', 'iogurte', 'tomate', 'creme de leite', 'especiarias', 'arroz basmati'] },
          { id: 'cc3', name: 'Dal de lentilha vermelha', desc: 'Lentilhas com cúrcuma, cominho e leite de coco.', price: 34.0, emoji: '🥣', ing: ['lentilha vermelha', 'cúrcuma', 'cominho', 'leite de coco'] }
        ] },
        { title: 'Pães e entradas', items: [
          { id: 'cc4', name: 'Naan de alho', desc: 'Pão indiano assado no tandoor, pincelado com ghee.', price: 12.0, emoji: '🫓', ing: ['farinha de trigo', 'iogurte', 'alho', 'ghee'] },
          { id: 'cc5', name: 'Samosa (3 un.)', desc: 'Pastel de batata e ervilha com chutney de tamarindo.', price: 22.0, emoji: '🥟', ing: ['massa', 'batata', 'ervilha', 'especiarias', 'tamarindo'] }
        ] }
      ]
    },
    {
      id: 'pastel-do-bairro', name: 'Pastel do Bairro', emoji: '🥟', hue: 50, cat: ['lanches', 'brasileira'],
      rating: 4.5, reviews: 2050, dist: 0.8, time: [15, 25], fee: 3.99, min: 15,
      sections: [
        { title: 'Pastéis', items: [
          { id: 'pb1', name: 'Pastel de palmito', desc: 'Palmito cremoso com azeitona e cheiro-verde.', price: 12.9, emoji: '🥟', pop: true, ing: ['massa de pastel', 'palmito', 'azeitona', 'cheiro-verde'] },
          { id: 'pb2', name: 'Pastel de queijo', desc: 'Mussarela derretida e orégano.', price: 11.9, emoji: '🧀', ing: ['massa de pastel', 'mussarela', 'orégano'] }
        ] },
        { title: 'Salgados e bebidas', items: [
          { id: 'pb4', name: 'Coxinha de jaca', desc: '4 unidades, massa de mandioca e recheio de jaca temperada.', price: 18.9, emoji: '🧆', ing: ['massa de mandioca', 'carne de jaca', 'cebola', 'cheiro-verde'] },
          { id: 'pb5', name: 'Caldo de cana 500 ml', desc: 'Moído na hora, com limão.', price: 9.9, emoji: '🧃', ing: ['cana-de-açúcar', 'limão'] }
        ] }
      ]
    }
  ]
};
