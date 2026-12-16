# iVeg

App de delivery de comida **exclusivo para veganos e vegetarianos**, em verde-limão.
No iVeg só existem restaurantes e pratos desse segmento: o próprio cadastro recusa qualquer alimento com carne.

## O que o app faz

**Para quem pede**
- Início com endereço de entrega, busca, categorias, banners de cupom, pratos em destaque e lista de lojas
- Filtros de entrega grátis, até 30 min, 100% vegano, promoções e nota alta, e ordenação
- Página da loja com avaliação, tempo, taxa, pedido mínimo e cardápio por seções, com selo **Vegano** ou **Vegetariano** em cada prato
- Detalhe do prato com ingredientes, observação e quantidade
- Sacola de uma loja por vez, cupons (`IVEG10`, `FRETEVERDE`, `PRIMEIRA15`), endereço, pagamento (Pix, cartão, dinheiro) e resumo de valores
- Acompanhamento do pedido com mapa e etapas (simulado: avança sozinho em cerca de 1,5 min)
- Histórico de pedidos com "Pedir de novo", favoritos e perfil

**Para restaurantes** (Perfil → Cadastre seu restaurante)
- Cadastro da loja como *Cozinha 100% vegana* ou *Vegana e vegetariana*
- Cadastro de pratos com a lista de ingredientes, conferida enquanto o restaurante digita:
  - carne, frango, peixe, frutos do mar, embutidos, gelatina, caldo de carne → **não aceito**
  - leite, queijo, manteiga, ovos ou mel → **vegetariano** (não aceito em loja 100% vegana)
  - nenhum ingrediente animal → **vegano**
  - versões vegetais contam como vegetais: "queijo de castanha", "carne de jaca", "leite de aveia"
- Cadastros recusados ficam registrados para o restaurante

A regra de cadastro fica em `js/veg-filter.js` e vale também para o catálogo de exemplo (`js/data.js`): o selo de cada prato é calculado pelos ingredientes, nunca marcado à mão.

## Como rodar

Não precisa de build. Sirva a pasta e abra no navegador (de preferência na visualização de celular):

```bash
python3 -m http.server 8000
```

Depois acesse http://localhost:8000. Os dados (sacola, pedidos, loja cadastrada) ficam no `localStorage` do navegador.

## Estrutura

```
index.html            casca do app e navegação inferior
css/styles.css        visual (verde-limão, claro e escuro)
js/veg-filter.js      regra de cadastro: vegano / vegetariano / não aceito
js/data.js            lojas, pratos, categorias e cupons de exemplo
js/app.js             telas, sacola, pedidos e área do restaurante
manifest.webmanifest  instalação como app (PWA)
```

Lojas, pratos, preços e avaliações são dados de exemplo.
