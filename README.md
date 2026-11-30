# CoOpList

Sistema full-stack para gerenciamento de jogos cooperativos, desenvolvido na disciplina de Linguagem de Programação IV do curso de Tecnologia em Sistemas para Internet do IFMS.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Login e logout com JWT.
- Cadastro, listagem, edição e exclusão de jogos cooperativos.
- Busca de jogos por nome.
- Filtros por status e tipo de cooperativo.
- Estatísticas dos jogos cadastrados.
- Comunidade para visualizar jogos cadastrados por outros usuários.
- Rotas protegidas e verificação do proprietário dos registros.

## Tecnologias utilizadas

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- SQLite
- JWT
- bcryptjs

### Frontend

- React
- TypeScript
- Vite
- React Router DOM
- CSS

## Como executar

### Backend

Acesse a pasta backend e execute:

```bash
npm install
```

Crie um arquivo `.env` com base no `.env.example`.

Execute os comandos:

```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

O backend estará disponível em http://localhost:3000.

### Frontend

Em outro terminal, acesse a pasta frontend e execute:

```bash
npm install
npm run dev
```

O frontend estará disponível em http://localhost:5173.

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| DATABASE_URL | Endereço do banco de dados SQLite |
| JWT_SECRET | Chave utilizada na autenticação JWT |

O arquivo `.env.example` contém um exemplo de configuração.

## Rotas da API

| Método | Rota | Descrição | Protegida |
|---|---|---|---|
| POST | /register | Cadastrar usuário | Não |
| POST | /login | Autenticar usuário | Não |
| GET | /games/all | Listar jogos da comunidade | Não |
| GET | /games | Listar jogos do usuário | Sim |
| POST | /games | Cadastrar jogo | Sim |
| PATCH | /games/:id | Editar jogo | Sim |
| DELETE | /games/:id | Excluir jogo | Sim |

As rotas protegidas exigem um token JWT enviado no cabeçalho Authorization no formato Bearer.

Somente o proprietário de um jogo pode editá-lo ou excluí-lo.