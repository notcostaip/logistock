import { Pool } from 'pg';

// ============================================================
// CONFIGURAÇÃO DE CONEXÃO COM O BANCO DE DADOS POSTGRESQL
// ============================================================
// Altere os valores abaixo para corresponder à sua configuração
// do banco de dados PostgreSQL local.
// ============================================================

const pool = new Pool({
  // Insira aqui os dados do seu banco de dados PostgreSQL:
  host: 'localhost',       // Endereço do servidor (geralmente 'localhost')
  port: 5432,              // Porta padrão do PostgreSQL
  database: 'postgres',   // Nome do seu banco de dados
  user: 'notcostaip',        // Seu usuário do PostgreSQL (Homebrew usa o nome do usuário macOS)
  password: 'nirvana',     // Senha do banco de dados PostgreSQL
  
  // Configurações do pool de conexões
  max: 10,                 // Número máximo de conexões simultâneas
  idleTimeoutMillis: 30000, // Tempo máximo de inatividade (30 segundos)
  connectionTimeoutMillis: 2000, // Timeout para nova conexão (2 segundos)
});

// Alternativa: você pode usar uma string de conexão completa:
// const pool = new Pool({
//   connectionString: 'postgresql://usuario:senha@localhost:5432/logistock'
// });

export default pool;
