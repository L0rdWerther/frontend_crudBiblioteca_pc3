# Biblioteca Universitária — FrontEnd

Interface React para gerenciar alunos, livros e empréstimos, integrada à API REST do projeto.

## Executar localmente

Requer Node.js 18+ e a API disponível.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Abra `http://localhost:3000`. O `.env` local usa `REACT_APP_API_URL=http://localhost:3001/api` por padrão.

## Build de produção

```powershell
npm run build
```

Para publicar na Vercel, configure `REACT_APP_API_URL` como a URL pública da API acrescida de `/api`. O arquivo `vercel.json` encaminha as rotas do React Router para a aplicação.
