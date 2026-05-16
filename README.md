# Projeto Terra Web

Versao estatica da calculadora de alloys do TerraFirmaGreg, pronta para hospedagem no GitHub Pages.

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicar no GitHub Pages

1. Crie um repositorio novo no GitHub.
2. Copie o conteudo desta pasta para a raiz do repositorio.
3. Envie para a branch `main`.
4. Em `Settings > Pages`, selecione `GitHub Actions` como fonte de publicacao.
5. O workflow em `.github/workflows/deploy.yml` faz o build e publica o site automaticamente.

O projeto usa `base: "./"` no Vite para funcionar tanto em repositorios de projeto quanto em dominios customizados.
