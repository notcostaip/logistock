-- ============================================================
-- LogiStock — Script de Criação do Banco de Dados
-- ============================================================
-- Execute este script no PostgreSQL para criar todas as tabelas,
-- índices, função, trigger e dados iniciais do sistema.
--
-- Uso:
--   Windows:         psql -U postgres -d postgres -f schema.sql
--   Linux:           sudo -u postgres psql -d postgres -f schema.sql
--   macOS (Homebrew): psql -d postgres -f schema.sql
-- ============================================================

-- 1. LIMPEZA DE ESTRUTURAS ANTERIORES
DROP TABLE IF EXISTS Movimentacao CASCADE;
DROP TABLE IF EXISTS Lote CASCADE;
DROP TABLE IF EXISTS Produto CASCADE;
DROP TABLE IF EXISTS Fornecedor CASCADE;
DROP TABLE IF EXISTS Categoria CASCADE;
DROP TABLE IF EXISTS Usuario CASCADE;

-- 2. CRIAÇÃO DAS TABELAS (DDL)
CREATE TABLE Usuario (
    id_usuario SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    cargo VARCHAR(50) NOT NULL,
    data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Categoria (
    id_categoria SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    descricao TEXT
);

CREATE TABLE Fornecedor (
    id_fornecedor SERIAL PRIMARY KEY,
    razao_social VARCHAR(100) NOT NULL,
    cnpj VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(15),
    email VARCHAR(100)
);

CREATE TABLE Produto (
    id_produto SERIAL PRIMARY KEY,
    id_categoria INT NOT NULL,
    nome VARCHAR(120) NOT NULL,
    sku VARCHAR(50) NOT NULL UNIQUE,
    preco_venda DECIMAL(10,2) NOT NULL,
    estoque_minimo INT NOT NULL DEFAULT 10,
    CONSTRAINT fk_produto_categoria FOREIGN KEY (id_categoria) REFERENCES Categoria(id_categoria) ON DELETE RESTRICT,
    CONSTRAINT chk_preco_venda CHECK (preco_venda > 0.00),
    CONSTRAINT chk_estoque_minimo CHECK (estoque_minimo >= 0)
);

CREATE TABLE Lote (
    id_lote SERIAL PRIMARY KEY,
    id_produto INT NOT NULL,
    id_fornecedor INT NOT NULL,
    numero_lote VARCHAR(50) NOT NULL,
    quantidade_inicial INT NOT NULL,
    quantidade_atual INT NOT NULL,
    data_fabricacao DATE NOT NULL,
    data_validade DATE NOT NULL,
    localizacao VARCHAR(100) NOT NULL,
    CONSTRAINT fk_lote_produto FOREIGN KEY (id_produto) REFERENCES Produto(id_produto) ON DELETE RESTRICT,
    CONSTRAINT fk_lote_fornecedor FOREIGN KEY (id_fornecedor) REFERENCES Fornecedor(id_fornecedor) ON DELETE RESTRICT,
    CONSTRAINT chk_datas CHECK (data_validade > data_fabricacao),
    CONSTRAINT chk_quantidades CHECK (quantidade_atual <= quantidade_inicial AND quantidade_atual >= 0)
);

CREATE TABLE Movimentacao (
    id_movimentacao SERIAL PRIMARY KEY,
    id_produto INT NOT NULL,
    id_lote INT NOT NULL,
    id_usuario INT NOT NULL,
    tipo_movimentacao CHAR(1) NOT NULL,
    quantidade INT NOT NULL,
    data_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    motivo TEXT,
    CONSTRAINT fk_mov_produto FOREIGN KEY (id_produto) REFERENCES Produto(id_produto) ON DELETE RESTRICT,
    CONSTRAINT fk_mov_lote FOREIGN KEY (id_lote) REFERENCES Lote(id_lote) ON DELETE RESTRICT,
    CONSTRAINT fk_mov_usuario FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario) ON DELETE RESTRICT,
    CONSTRAINT chk_tipo_mov CHECK (tipo_movimentacao IN ('E', 'S')),
    CONSTRAINT chk_qtd_mov CHECK (quantidade > 0)
);

-- 3. ÍNDICES DE PERFORMANCE E TRÁFEGO EM REDE
CREATE INDEX idx_produto_sku ON Produto(sku);
CREATE INDEX idx_mov_data_hora ON Movimentacao(data_hora);

-- 4. PROCESSAMENTO NO LADO DO SERVIDOR: TRIGGER E GATILHO AUTOMÁTICO
CREATE OR REPLACE FUNCTION fn_atualizar_estoque()
RETURNS TRIGGER AS $$
DECLARE
    v_saldo INT;
BEGIN
    SELECT quantidade_atual INTO v_saldo FROM Lote WHERE id_lote = NEW.id_lote;

    IF NEW.tipo_movimentacao = 'E' THEN
        UPDATE Lote SET 
            quantidade_atual = quantidade_atual + NEW.quantidade,
            quantidade_inicial = quantidade_inicial + NEW.quantidade
        WHERE id_lote = NEW.id_lote;
    ELSIF NEW.tipo_movimentacao = 'S' THEN
        IF v_saldo < NEW.quantidade THEN
            RAISE EXCEPTION 'Erro de Integridade: Saldo do lote % insuficiente.', NEW.id_lote;
        END IF;
        UPDATE Lote SET quantidade_atual = quantidade_atual - NEW.quantidade WHERE id_lote = NEW.id_lote;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_movimentacao_bi
BEFORE INSERT ON Movimentacao
FOR EACH ROW
EXECUTE FUNCTION fn_atualizar_estoque();

-- ============================================================
-- 5. DADOS INICIAIS DE TESTE (Para o sistema funcionar)
-- ============================================================
INSERT INTO Usuario (nome, email, senha_hash, cargo)
VALUES ('Admin', 'admin@logistock.com', 'hash_placeholder', 'Administrador');
