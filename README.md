# MetaFit: landing page

Página de vendas da MetaFit, plataforma para quem vende consultoria online de treino e dieta.

HTML, CSS e JavaScript puros, sem build e sem dependências.

## Rodar

Abra o `index.html` no navegador ou sirva a pasta:

```bash
npx serve .
```

## Estrutura

```
index.html
assets/        fontes, ícones, imagens e logo
css/
  base/        fontes, tokens e reset
  layout/      containers e seções (l-)
  modules/     um arquivo por componente (BEM)
  state/       estados globais (is-) e movimento
js/
  core/        serviços: ticker, rolagem, visibilidade, texto e números
  modules/     um arquivo por componente, ligado por data-module
  main.js      cria os serviços e inicia os módulos
```

- O CSS segue SMACSS, com nomes em BEM. Cores, tamanhos e curvas ficam em `css/base/tokens.css`.
- Os módulos recebem os serviços por parâmetro e não dependem uns dos outros.
- Toda a animação respeita `prefers-reduced-motion`.

## Configurar

- **Link de cadastro:** `SIGNUP_URL`, em `js/main.js`.
- **Vídeos dos depoimentos:** `data-src` de cada botão `.video`, no `index.html`.
- **Planos:** limite de alunos e preços nos `data-*` de cada `.plan`.

Os trechos marcados com `PROVISÓRIO` no `index.html` ainda precisam de dados reais.

## Publicar

```bash
surge . metafit-lp.surge.sh
```
