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
4. Em `Settings > Pages`, use uma destas opcoes:
   - `GitHub Actions`, usando o workflow em `.github/workflows/deploy.yml`; ou
   - `Deploy from a branch`, com `main` e pasta `/docs`.
5. O build do Vite gera a pasta `docs/`, pronta para o modo de publicacao por branch.

O projeto usa `base: "./"` no Vite para funcionar tanto em repositorios de projeto quanto em dominios customizados.
