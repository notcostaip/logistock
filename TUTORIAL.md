# LogiStock — Tutorial de Instalação e Uso

## Sistema de Gestão de Estoque

Este documento explica passo a passo como instalar, configurar e testar o **LogiStock**, um sistema de gestão de estoque construído com Next.js, React, Tailwind CSS e PostgreSQL.

> **Nota**: Este tutorial cobre **Windows**, **Linux** e **macOS**.

---

## Índice

1. [Pré-requisitos](#1-pré-requisitos)
2. [Instalação do Node.js](#2-instalação-do-nodejs)
3. [Instalação do PostgreSQL](#3-instalação-do-postgresql)
4. [Preparar o Banco de Dados](#4-preparar-o-banco-de-dados)
5. [Configurar a Conexão com o Banco](#5-configurar-a-conexão-com-o-banco)
6. [Instalar Dependências e Rodar](#6-instalar-dependências-e-rodar)
7. [Funcionalidades do Sistema](#7-funcionalidades-do-sistema)
8. [Como Testar](#8-como-testar)
9. [Estrutura do Projeto](#9-estrutura-do-projeto)
10. [Tecnologias Utilizadas](#10-tecnologias-utilizadas)
11. [Parar o Sistema](#11-parar-o-sistema)
12. [Resolução de Problemas](#12-resolução-de-problemas)

---

## 1. Pré-requisitos

Você vai precisar de duas ferramentas instaladas na máquina:

| Ferramenta | Versão mínima | Para que serve |
|---|---|---|
| **Node.js** | 18 ou superior | Executa o servidor web e o frontend |
| **PostgreSQL** | 14 ou superior | Banco de dados relacional |

O **npm** (gerenciador de pacotes do Node.js) já vem incluído com a instalação do Node.js.

Para verificar se já estão instalados, abra o terminal (ou Prompt de Comando/PowerShell no Windows) e execute:

```bash
node --version
npm --version
psql --version
```

Se todos os comandos retornarem uma versão, você pode pular direto para a **seção 4**.

---

## 2. Instalação do Node.js

Acesse [https://nodejs.org](https://nodejs.org) e baixe a versão **LTS** (recomendada).

### Windows

1. Baixe o instalador `.msi` em [nodejs.org](https://nodejs.org)
2. Execute o instalador e siga as instruções (aceite as opções padrão)
3. Reinicie o terminal após a instalação
4. Verifique: `node --version`

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y nodejs npm
```

Caso a versão disponível seja antiga, use o NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### macOS

**Opção 1** — Baixe o instalador em [nodejs.org](https://nodejs.org)

**Opção 2** — Via Homebrew:

```bash
brew install node
```

---

## 3. Instalação do PostgreSQL

### Windows

1. Baixe o instalador em [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Execute o instalador e siga o assistente:
   - Anote a **senha** que definir para o usuário `postgres` (você vai precisar depois)
   - Mantenha a **porta padrão** (`5432`)
   - Aceite as demais opções padrão
3. O instalador inclui o **pgAdmin** (interface gráfica) e o **psql** (terminal)
4. Para usar o `psql` no Prompt de Comando, adicione ao PATH:
   - O caminho geralmente é `C:\Program Files\PostgreSQL\15\bin`
   - Ou abra o **SQL Shell (psql)** que foi instalado no Menu Iniciar

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
```

Após instalar, o PostgreSQL já inicia automaticamente. Para verificar:

```bash
sudo systemctl status postgresql
```

Defina uma senha para o usuário `postgres`:

```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'sua_senha_aqui';"
```

### macOS

**Via Homebrew** (recomendado):

```bash
brew install postgresql@15
brew services start postgresql@15
```

**Via instalador**: Baixe em [https://www.postgresql.org/download/macosx/](https://www.postgresql.org/download/macosx/)

> **Dica (macOS com Homebrew)**: O usuário padrão do PostgreSQL é o mesmo nome do seu usuário macOS. Execute `whoami` no terminal para descobrir. Geralmente não precisa de senha.

---

## 4. Preparar o Banco de Dados

O sistema espera que as tabelas já existam no banco de dados. Você precisa executar o **script SQL** que cria as tabelas (Usuario, Categoria, Fornecedor, Produto, Lote, Movimentacao), a função e a trigger.

### Acessar o terminal do PostgreSQL

**Windows** (uma das opções):

```bash
# Pelo Prompt de Comando (se o psql estiver no PATH):
psql -U postgres

# Ou abra o "SQL Shell (psql)" pelo Menu Iniciar
```

Será solicitada a senha que você definiu na instalação.

**Linux**:

```bash
sudo -u postgres psql
```

**macOS (Homebrew)**:

```bash
psql -d postgres
```

### Criar o banco (se necessário)

Se quiser usar um banco separado (opcional — o sistema está configurado para usar o banco `postgres` por padrão):

```sql
CREATE DATABASE logistock;
\c logistock
```

### Executar o script SQL

O arquivo `schema.sql` já está incluído na pasta raiz do projeto (`logistock/schema.sql`). Ele cria todas as tabelas, constraints, a função e a trigger necessárias.

**A maneira mais fácil** é executar o arquivo diretamente pelo terminal (sem precisar abrir o psql e colar manualmente):

**Windows**:

```bash
psql -U postgres -d postgres -f schema.sql
```

**Linux**:

```bash
sudo -u postgres psql -d postgres -f schema.sql
```

**macOS (Homebrew)**:

```bash
psql -d postgres -f schema.sql
```

> **Nota**: Execute o comando acima estando dentro da pasta `logistock` (onde o arquivo `schema.sql` está localizado).

O script cria:

- Tabela `Usuario` (com um usuário Admin de teste)
- Tabela `Categoria`
- Tabela `Fornecedor`
- Tabela `Produto`
- Tabela `Lote`
- Tabela `Movimentacao`
- Função e Trigger para atualização automática de saldo

Após executar, você verá mensagens como `CREATE TABLE`, `CREATE FUNCTION`, `CREATE TRIGGER` e `INSERT` — isso significa que deu certo.

---

## 5. Configurar a Conexão com o Banco

Abra o arquivo `src/lib/db.ts` em qualquer editor de texto e ajuste os dados de conexão:

```typescript
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'postgres',    // ou 'logistock' se você criou um banco separado
  user: 'SEU_USUARIO',     // veja a tabela abaixo
  password: 'SUA_SENHA',   // veja a tabela abaixo
});
```

### Qual usuário e senha usar?

| Sistema Operacional | Usuário padrão | Senha |
|---|---|---|
| **Windows** | `postgres` | A senha que você definiu durante a instalação |
| **Linux** | `postgres` | A senha que você definiu com `ALTER USER` |
| **macOS (Homebrew)** | Seu nome de usuário macOS (execute `whoami`) | Geralmente vazia (`''`) ou a que você definiu |

**Exemplo para Windows:**

```typescript
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'minha_senha_123',
});
```

---

## 6. Instalar Dependências e Rodar

Abra o terminal na pasta do projeto (`logistock`) e execute:

```bash
npm install
```

Aguarde a instalação terminar (pode levar 1-2 minutos na primeira vez).

Depois, inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O terminal vai mostrar algo como:

```
▲ Next.js 16.x.x (Turbopack)
- Local: http://localhost:3000
✓ Ready in Xms
```

Abra o navegador e acesse: **http://localhost:3000**

> **Nota**: Se a porta 3000 estiver ocupada, o Next.js vai usar outra porta automaticamente (ex: 3001, 3002). Verifique a mensagem que aparece no terminal.

---

## 7. Funcionalidades do Sistema

### 7.1 Dashboard (`/`)

A página inicial mostra:

- **Cards de resumo**: Total de produtos cadastrados, total de itens em estoque e alertas de estoque baixo
- **Tabela de produtos**: Lista todos os produtos com nome, SKU, categoria, preço, quantidade de lotes, saldo total e status do estoque
- **Indicadores de status**:
  - 🔵 Azul ("Normal") — estoque acima do mínimo
  - 🟡 Amarelo ("Estoque baixo") — estoque abaixo do mínimo
  - 🔴 Vermelho ("Sem estoque") — saldo zerado

### 7.2 Produtos (`/produtos`)

Página para **cadastrar** e **excluir** produtos:

- **Formulário de cadastro** (lado esquerdo): Preencha nome, SKU (código único), categoria, preço de venda e estoque mínimo
- **Lista de produtos** (lado direito): Mostra todos os produtos com um botão "Excluir" em cada linha
- Ao clicar em "Excluir", o sistema pede confirmação antes de remover
- Produtos com lotes ou movimentações vinculadas **não podem ser excluídos** (o sistema mostra um aviso)

### 7.3 Movimentações (`/movimentacoes`)

Página para **registrar entradas e saídas** de estoque:

- **Formulário** (lado esquerdo): Selecione o tipo (Entrada ou Saída), o produto, o lote, a quantidade e opcionalmente um motivo
- Os lotes são filtrados automaticamente conforme o produto selecionado
- O campo `id_usuario` está fixo como `1` (usuário Admin de teste)
- **Histórico** (lado direito): Tabela com as últimas 50 movimentações registradas
- A lista atualiza automaticamente após cada registro

> **Importante**: O cálculo do saldo é feito automaticamente pela **Trigger** do banco de dados. O sistema apenas faz o `INSERT` na tabela `Movimentacao` e a Trigger atualiza a coluna `quantidade_atual` na tabela `Lote`.

---

## 8. Como Testar

### Teste 1 — Visualizar o Dashboard

1. Acesse `http://localhost:3000`
2. Verifique se os produtos e saldos aparecem na tabela
3. Observe os cards de resumo no topo

### Teste 2 — Cadastrar um Produto

1. Acesse `http://localhost:3000/produtos`
2. Preencha o formulário com os dados do produto
3. Clique em **"Cadastrar Produto"**
4. O produto deve aparecer na tabela ao lado

### Teste 3 — Registrar uma Entrada de Estoque

1. Acesse `http://localhost:3000/movimentacoes`
2. Selecione **"Entrada"** como tipo
3. Escolha um produto e um lote
4. Informe a quantidade (ex: 10)
5. Clique em **"Registrar Movimentação"**
6. Volte ao Dashboard e verifique que o saldo aumentou

### Teste 4 — Registrar uma Saída de Estoque

1. Na mesma página de movimentações, selecione **"Saída"**
2. Escolha o mesmo produto e lote
3. Informe uma quantidade **menor** que o saldo atual
4. Registre a movimentação
5. No Dashboard, o saldo deve ter diminuído

### Teste 5 — Excluir um Produto

1. Acesse `http://localhost:3000/produtos`
2. Clique em **"Excluir"** em um produto que **não** tenha lotes vinculados
3. Confirme a exclusão na caixa de diálogo
4. O produto deve ser removido da lista

---

## 9. Estrutura do Projeto

```
logistock/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── produtos/
│   │   │   │   ├── route.ts          # GET (listar) + POST (cadastrar)
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts      # DELETE (excluir por ID)
│   │   │   ├── lotes/
│   │   │   │   └── route.ts          # GET (listar lotes)
│   │   │   ├── categorias/
│   │   │   │   └── route.ts          # GET (listar categorias)
│   │   │   └── movimentacoes/
│   │   │       └── route.ts          # GET (listar) + POST (registrar)
│   │   ├── produtos/
│   │   │   └── page.tsx              # Página de produtos (cadastro + exclusão)
│   │   ├── movimentacoes/
│   │   │   └── page.tsx              # Página de movimentações
│   │   ├── layout.tsx                # Layout com sidebar
│   │   ├── page.tsx                  # Dashboard
│   │   └── globals.css               # Estilos globais
│   ├── components/
│   │   ├── Sidebar.tsx               # Menu lateral de navegação
│   │   ├── DashboardContent.tsx      # Conteúdo do dashboard
│   │   ├── ProdutoForm.tsx           # Formulário de cadastro de produto
│   │   ├── ProdutoList.tsx           # Lista de produtos com exclusão
│   │   ├── MovimentacaoForm.tsx      # Formulário de movimentação
│   │   └── MovimentacaoList.tsx      # Histórico de movimentações
│   └── lib/
│       └── db.ts                     # Conexão com PostgreSQL
├── package.json
├── schema.sql                        # Script SQL para criar o banco de dados
├── TUTORIAL.md                       # Este arquivo
└── README.md
```

---

## 10. Tecnologias Utilizadas

| Tecnologia | Versão | Função |
|---|---|---|
| Next.js | 16 | Framework fullstack (frontend + API routes) |
| React | 19 | Biblioteca de UI (interface do usuário) |
| Tailwind CSS | 4 | Framework de estilização CSS |
| TypeScript | 5 | Superset do JavaScript com tipagem estática |
| PostgreSQL | 14+ | Banco de dados relacional |
| pg (node-postgres) | 8 | Driver Node.js para conexão com PostgreSQL |

---

## 11. Parar o Sistema

Para parar o servidor de desenvolvimento, pressione `Ctrl + C` no terminal.

Para parar o PostgreSQL:

**Windows**:

```bash
# Via Serviços do Windows: abra "Serviços" (services.msc) e pare o "postgresql-x64-15"
# Ou via linha de comando (como Administrador):
net stop postgresql-x64-15
```

**Linux**:

```bash
sudo systemctl stop postgresql
```

**macOS (Homebrew)**:

```bash
brew services stop postgresql@15
```

---

## 12. Resolução de Problemas

### "Erro de Conexão" ao abrir o sistema

- Verifique se o PostgreSQL está rodando (veja seção 3)
- Verifique se os dados em `src/lib/db.ts` estão corretos (usuário, senha, nome do banco)
- Certifique-se de que o script SQL foi executado no banco correto

### "ECONNREFUSED" ou "Connection refused"

- O PostgreSQL não está rodando. Inicie o serviço:
  - **Windows**: `net start postgresql-x64-15` (como Administrador)
  - **Linux**: `sudo systemctl start postgresql`
  - **macOS**: `brew services start postgresql@15`

### "relation 'produto' does not exist"

- As tabelas não foram criadas. Execute o script SQL no banco (seção 4)
- Verifique se está conectado ao banco correto (`postgres` ou `logistock`)

### "password authentication failed"

- A senha em `src/lib/db.ts` não confere com a senha do PostgreSQL
- No **Windows**, a senha foi definida durante a instalação
- No **Linux**, redefina com: `sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'nova_senha';"`
- No **macOS (Homebrew)**, tente usar uma string vazia (`''`) como senha

### "Port 3000 is in use"

- Outro processo está usando a porta 3000. O Next.js irá usar uma porta diferente automaticamente
- Ou encerre o processo que está usando a porta:
  - **Windows**: `netstat -ano | findstr :3000` e depois `taskkill /PID <PID> /F`
  - **Linux/macOS**: `lsof -i :3000` e depois `kill <PID>`

### "npm install" dá erro

- Verifique se o Node.js está instalado: `node --version`
- Tente limpar o cache: `npm cache clean --force`
- Delete a pasta `node_modules` e o arquivo `package-lock.json`, depois rode `npm install` novamente

### O sistema abre mas mostra "Carregando..." infinitamente

- O banco de dados pode não estar rodando ou os dados de conexão estão errados
- Abra o terminal onde o `npm run dev` está rodando e verifique se apareceu algum erro de conexão
