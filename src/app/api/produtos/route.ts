import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET /api/produtos
export async function GET() {
  try {
    const result = await pool.query(`
      SELECT 
        p.id_produto,
        p.nome,
        p.sku,
        p.preco_venda,
        p.estoque_minimo,
        c.nome AS categoria,
        COALESCE(SUM(l.quantidade_atual), 0) AS saldo_total,
        COUNT(l.id_lote) AS total_lotes
      FROM Produto p
      LEFT JOIN Lote l ON p.id_produto = l.id_produto
      LEFT JOIN Categoria c ON p.id_categoria = c.id_categoria
      GROUP BY p.id_produto, p.nome, p.sku, p.preco_venda, p.estoque_minimo, c.nome
      ORDER BY p.nome ASC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produtos do banco de dados.' },
      { status: 500 }
    );
  }
}

// POST /api/produtos
// Cadastra um novo produto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nome, sku, id_categoria, preco_venda, estoque_minimo } = body;

    if (!nome || !sku || !id_categoria || !preco_venda) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: nome, sku, id_categoria, preco_venda.' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO Produto (nome, sku, id_categoria, preco_venda, estoque_minimo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nome, sku, Number(id_categoria), Number(preco_venda), Number(estoque_minimo) || 10]
    );

    const novoProduto = result.rows[0];

    // Criar lote padrão automaticamente para permitir movimentações imediatas
    await pool.query(
      `INSERT INTO Lote (id_produto, id_fornecedor, numero_lote, quantidade_inicial, quantidade_atual, data_fabricacao, data_validade, localizacao)
       VALUES ($1, 1, $2, 0, 0, CURRENT_DATE, CURRENT_DATE + INTERVAL '2 years', 'Depósito Principal')`,
      [novoProduto.id_produto, `LOTE-${novoProduto.sku}`]
    );

    return NextResponse.json(
      { message: 'Produto e Lote cadastrados com sucesso!', produto: novoProduto },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Erro ao cadastrar produto:', error);
    const pgError = error as { code?: string; constraint?: string };
    if (pgError.code === '23505') {
      return NextResponse.json(
        { error: 'Já existe um produto com este SKU.' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Erro ao cadastrar produto.' },
      { status: 500 }
    );
  }
}
