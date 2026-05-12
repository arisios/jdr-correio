# 💌 Correio do Amor — Juninas do Rio

Sistema web para envio de mensagens afetivas em festas juninas. Usuários enviam recados que são analisados pelo admin e lidos no palco.

---

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 18+
- npm

### 1. Clone o projeto e entre na pasta
```bash
cd correio-do-amor
```

### 2. Instale as dependências
```bash
# Backend
cd backend && npm install

# Frontend (em outro terminal)
cd frontend && npm install
```

### 3. Crie o banco de dados
```bash
mkdir -p database
```

### 4. Rode o backend
```bash
cd backend
npm run dev
# Rodando em http://localhost:3001
```

### 5. Rode o frontend
```bash
cd frontend
npm run dev
# Rodando em http://localhost:5173
```

### 6. Acesse
- App: http://localhost:5173
- Admin: http://localhost:5173/admin

---

## 🔐 Credenciais padrão do Admin

```
Telefone: 00000000000
Senha:    admin123
```

> ⚠️ Troque a senha do admin após o primeiro acesso!

---

## 📁 Estrutura do projeto

```
correio-do-amor/
├── backend/
│   ├── database/
│   │   └── db.js          # Configuração SQLite
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   ├── routes/
│   │   ├── auth.js        # Login, cadastro
│   │   └── messages.js    # CRUD mensagens
│   ├── package.json
│   └── server.js          # Servidor Express
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── hooks/         # useAuth context
│   │   ├── pages/         # AuthPage, Dashboard, AdminPanel
│   │   ├── utils/         # api.js (axios)
│   │   ├── App.jsx        # Rotas
│   │   ├── main.jsx
│   │   └── index.css      # Estilos globais
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── database/
    └── correio.db         # Criado automaticamente
```

---

## ⚙️ Funcionalidades

### Usuário
- ✅ Cadastro com nome, telefone e senha
- ✅ Login seguro (JWT)
- ✅ Enviar mensagens com destinatário e texto
- ✅ Limite de 300 caracteres por mensagem
- ✅ Histórico de mensagens com status em tempo real
- ✅ Ver observação do admin

### Admin
- ✅ Login separado
- ✅ Ver todas as mensagens
- ✅ Filtrar por status
- ✅ Aprovar / Rejeitar mensagens
- ✅ Adicionar observação
- ✅ Marcar como "Lida no palco"
- ✅ Estatísticas do sistema

### Status das mensagens
| Status | Exibição |
|--------|----------|
| `pending` | ⏳ Em análise |
| `approved` | ✅ Aprovada |
| `rejected` | ❌ Rejeitada |
| `read` | 🎤 Lida no palco |

---

## 🛡️ Segurança
- JWT com expiração de 7 dias
- Senhas com bcrypt (salt 10)
- Rate limiting (100 req/15min geral, 20 req/15min em auth)
- Validação em backend em todas as rotas
- Middleware de autenticação e autorização

---

## 🎨 Stack
- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Banco**: SQLite (better-sqlite3)
- **Auth**: JWT + bcrypt
- **Fontes**: Playfair Display + DM Sans

---

## 📝 Variáveis de ambiente (opcional)

Crie um `.env` no backend:
```env
PORT=3001
JWT_SECRET=seu-secret-aqui
FRONTEND_URL=http://localhost:5173
```
