# Portfólio · Nicolas Fernandes Santos

Site pessoal feito com HTML, CSS e JavaScript, sem build. As animações usam GSAP + ScrollTrigger, carregados por CDN. A rolagem é a normal do navegador.

## Arquivos

- `index.html`: conteúdo
- `style.css`: visual, responsividade e animações em CSS
- `script.js`: abertura, ondas do topo (canvas), animações de rolagem, cursor, visor de prints, analisador de links e repositórios recentes (API do GitHub)
- `midia/`: foto, prints dos projetos e vídeos do Spectra (cerca de 12 MB no total)

## Ver no computador

Rode um servidor dentro desta pasta (os vídeos e a API do GitHub funcionam melhor assim):

```
python -m http.server 8000
```

e acesse http://localhost:8000.

## Publicar de graça no GitHub Pages

1. Crie um repositório chamado `NickSantos18.github.io`.
2. Envie todos os arquivos desta pasta para a raiz dele, incluindo `midia/`.
3. Em Settings → Pages, escolha a branch `main` e a pasta `/ (root)`.
4. Em alguns minutos o site fica em https://nicksantos18.github.io

## Para personalizar

- Foto: troque `midia/foto.jpg` por uma foto quadrada sua (de preferência 640×640).
- Prints: coloque as imagens em `midia/` e troque os `src` e `data-src` no `index.html`.
- Repositórios escondidos em "Mexi recentemente": lista `OCULTOS` em `script.js`.
- Quem prefere menos movimento (configuração do sistema) vê o site sem animações.
