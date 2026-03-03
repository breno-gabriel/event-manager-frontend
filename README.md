# Event Manager Frontend

Frontend da aplicação **Event Manager** — uma plataforma para gerenciamento de eventos, participantes e regras de check-in.

Construído com **React 19**, **TypeScript** e **Vite**.

---

## Funcionalidades

- **Autenticação** — Cadastro e login de usuários com persistência de token
- **Dashboard** — Visão geral com indicadores dos eventos
- **Eventos** — CRUD completo com filtros (nome, status, local, período), visualização em cards ou tabela, e paginação
- **Participantes** — Cadastro, edição, remoção, transferência entre eventos e check-in manual, com busca e filtros
- **Regras de Check-in** — Configuração de janelas de horário (obrigatórias/opcionais) com validação de sobreposição
- **Detalhes do Evento** — Visão consolidada com participantes e regras associadas

---

## Tecnologias

| Categoria      | Tecnologia                                                  |
| -------------- | ----------------------------------------------------------- |
| Framework      | React 19 + TypeScript                                       |
| Build          | Vite 7                                                      |
| Estilização  | Tailwind CSS 4 + shadcn/ui                                  |
| Roteamento     | React Router DOM 7                                          |
| Dados          | TanStack React Query 5 + Axios                              |
| Formulários   | React Hook Form 7                                           |
| Componentes UI | Radix UI (Dialog, Select, Popover, Avatar, Switch, Tooltip) |
| Ícones        | Lucide React                                                |
| Notificações | Sonner                                                      |

---

## Pré-requisitos

- **Node.js** >= 18
- **npm** >= 9 (ou yarn/pnpm)
- **API backend** rodando em `http://localhost:3000`

---

## Como executar

### 1. Acesse o repositorio da API e siga as instruções:

```bash
  git clone https://github.com/breno-gabriel/event-manager-API.git
```

### 1. Clone o repositório

```bash
git clone https://github.com/breno-gabriel/event-manager-frontend.git
cd event_manager_frontend
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em **http://localhost:5173**.

---

## Scripts disponíveis

| Comando             | Descrição                                     |
| ------------------- | ----------------------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento com HMR    |
| `npm run build`   | Compila TypeScript e gera o build de produção |
| `npm run preview` | Serve o build de produção localmente          |
| `npm run lint`    | Executa o ESLint no projeto                     |

---

## Estrutura do projeto

```
src/
├── components/
│   ├── ui/              # Componentes base (shadcn/ui + Radix)
│   ├── forms/
│   │   ├── auth/        # LoginForm, RegisterForm
│   │   ├── events/      # CreateEventForms, EditEventForms
│   │   ├── participants/# CreateParticipantForm, EditParticipantForm
│   │   └── checkin-rules/# CreateRuleForms, EditRuleForms
│   ├── AppLayout.tsx    # Layout principal com header e navegação
│   ├── BackButton.tsx   # Botão de voltar reutilizável
│   ├── EventCard.tsx    # Card de evento
│   ├── EventTable.tsx   # Tabela de eventos
│   └── PaginationNav.tsx# Navegação de paginação
├── contexts/
│   └── AuthContext.tsx  # Contexto de autenticação (login/logout/token)
├── interfaces/
│   └── index.tsx        # Tipos TypeScript (Event, Participant, etc.)
├── lib/
│   ├── api.ts           # Instância Axios (baseURL: localhost:3000)
│   └── utils.ts         # Utilitários (cn, etc.)
├── pages/
│   ├── Dashboard.tsx
│   ├── Events.tsx
│   ├── Participants.tsx
│   ├── NewEvents.tsx
│   ├── EditEvent.tsx
│   ├── EventDetails.tsx
│   ├── CheckInRules.tsx
│   ├── Login.tsx
│   ├── Register.tsx
│   └── NotFound.tsx
├── App.tsx              # Rotas e providers
└── main.tsx             # Ponto de entrada
```
