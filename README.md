# Lilian Fernandes — Imóveis de Luxo em Brasília

Site institucional (landing page) da corretora de imóveis de luxo Lilian Fernandes, com foco em curadoria personalizada e atendimento individual para compradores, investidores e proprietários de alto padrão.

## Tecnologias

- HTML5, CSS3 e JavaScript puro (sem build, sem frameworks)
- [Lenis](https://github.com/darkroomengineering/lenis) (via CDN) para rolagem suave
- Fontes locais: Cormorant Garamond e Inter
- Imagens otimizadas em WebP

## Estrutura do projeto

```
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
└── assets/
    ├── fonts/    # fontes .woff2
    └── img/      # logos e imagens do site (.webp)
```

## Como rodar localmente

Não há dependências para instalar. Basta abrir o `index.html` no navegador, ou usar um servidor local, por exemplo:

```bash
npx serve .
```

Ou a extensão **Live Server** do VS Code.

## Publicação

Por ser um site estático, pode ser publicado diretamente no **GitHub Pages**: em *Settings → Pages*, escolha a branch principal e a pasta raiz (`/`).

> Depois de publicar, atualize a tag `og:image` no `index.html` com a URL completa da imagem, para que a prévia apareça ao compartilhar o link.

## Direitos

Todo o conteúdo, textos, logos e imagens pertencem a Lilian Fernandes. Todos os direitos reservados.
