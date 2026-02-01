# BarberShop — Sistema de Agendamentos

Aplicação web completa (mobile-first) para gerenciamento de agendamentos de barbearia.

## Stack

- **Backend**: Node.js + Express + TypeScript + Prisma (SQLite) + Redis (ioredis)
- **Frontend**: React + Vite + TypeScript + TailwindCSS + Zustand + React Query

## Como rodar

### 1. Subir o Redis com Docker

```bash
docker-compose up -d
```

### 2. Backend

```bash
cd backend
npm install
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev
```

Backend disponível em: http://localhost:3001

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend disponível em: http://localhost:5173

## Credenciais padrão

| Usuário | E-mail | Senha |
|---|---|---|
| Admin | admin@barbearia.com | admin123 |
| Cliente teste | cliente@teste.com | cliente123 |

## Funcionalidades

- Cadastro e login de clientes (JWT + refresh token via Redis)
- Agendamento em 5 etapas: Barbeiro → Serviço → Data → Horário → Confirmar
- Histórico de agendamentos com abas (Próximos / Anteriores / Cancelados)
- Painel admin: visualizar e atualizar status de todos os agendamentos
- Redis: sessões, cache de slots, locks atômicos, rate limiting

## Serviços

| Serviço | Duração | Preço |
|---|---|---|
| Corte e Barba | 60 min | R$ 50 |
| Barba | 30 min | R$ 30 |
| Sobrancelha | 15 min | R$ 15 |
