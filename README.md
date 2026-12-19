# clone-tabnews-ia

implementação do https://tabnews.com.br para https://curso.dev utilizando agentes de IA

## Banco de dados local

Crie um arquivo `.env.development` na raiz do projeto com estas variáveis e
substitua o valor de `POSTGRES_PASSWORD` por uma senha local.

```dotenv
POSTGRES_USER=tabnews
POSTGRES_PASSWORD=troque-esta-senha
POSTGRES_DB=tabnews
```

Execute `docker compose up -d --wait` para iniciar o PostgreSQL 19.0 em
`127.0.0.1:5432`. Os dados persistem no volume `postgres_data`.

Com o banco em execução, rode `npm test` para testar a aplicação por HTTP
contra o PostgreSQL. Com `npm run dev`, a rota `GET /api/v1/status` retorna a
hora em UTC e a versão, o limite e a contagem de conexões de clientes do
servidor PostgreSQL, incluindo as conexões ociosas.

O build de produção roda com `npm run build` e `npm start`. Nesse ambiente,
forneça as variáveis do PostgreSQL ao processo do servidor. Use
`POSTGRES_HOST` e `POSTGRES_PORT` se o banco estiver em outro endereço.

Quando definida, `DATABASE_URL` tem prioridade sobre as variáveis `POSTGRES_*`
na API e nos testes. A conexão por URL usa SSL por padrão e respeita o
`sslmode` da URL. Para um banco local sem SSL, use `?sslmode=disable`.
