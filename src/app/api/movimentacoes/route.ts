import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET /api/movimentacoes
// Retorna as últimas 50 movimentações com informações de produto, lote e usuário
export async function GET() {
  try {
    const result = await pool.query(`
      SELECT 
        m.id_movimentacao,
        m.tipo_movimentacao,
        m.quantidade,
        m.data_hora,
        m.motivo,
        p.nome AS produto_nome,
        p.sku AS produto_sku,
        l.numero_lote,
        u.nome AS usuario_nome
      FROM Movimentacao m
      INNER JOIN Produto p ON m.id_produto = p.id_produto
      INNER JOIN Lote l ON m.id_lote = l.id_lote
      INNER JOIN Usuario u ON m.id_usuario = u.id_usuario
      ORDER BY m.data_hora DESC
      LIMIT 50
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar movimentações:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar movimentações do banco de dados.' },
      { status: 500 }
    );
  }
}

// POST /api/movimentacoes
// Registra uma nova movimentação no banco de dados.
// A Trigger do banco calcula automaticamente o novo saldo do lote.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id_produto, id_lote, id_usuario, tipo_movimentacao, quantidade, motivo } = body;

    // Validação básica dos campos obrigatórios
    if (!id_produto || !id_lote || !id_usuario || !tipo_movimentacao || !quantidade) {
      return NextResponse.json(
        { error: 'Todos os campos obrigatórios devem ser preenchidos.' },
        { status: 400 }
      );
    }

    // Validação do tipo de movimentação (E = Entrada, S = Saída)
    if (tipo_movimentacao !== 'E' && tipo_movimentacao !== 'S') {
      return NextResponse.json(
        { error: 'Tipo de movimentação deve ser "E" (Entrada) ou "S" (Saída).' },
        { status: 400 }
      );
    }

    // Validação da quantidade
    if (quantidade <= 0) {
      return NextResponse.json(
        { error: 'A quantidade deve ser maior que zero.' },
        { status: 400 }
      );
    }

    // INSERT na tabela Movimentacao
    // A Trigger do banco de dados irá atualizar automaticamente
    // a coluna 'quantidade_atual' na tabela Lote.
    const result = await pool.query(
      `INSERT INTO Movimentacao (id_produto, id_lote, id_usuario, tipo_movimentacao, quantidade, motivo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id_produto, id_lote, id_usuario, tipo_movimentacao, quantidade, motivo || null]
    );

    return NextResponse.json(
      { message: 'Movimentação registrada com sucesso!', movimentacao: result.rows[0] },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Erro ao registrar movimentação:', error);
    
    // Trata erros específicos do PostgreSQL
    const pgError = error as { code?: string; constraint?: string; message?: string };
    
    if (pgError.code === 'P0001') {
      // P0001 é o código para RAISE EXCEPTION na trigger
      return NextResponse.json(
        { error: pgError.message || 'Operação inválida: saldo insuficiente.' },
        { status: 400 }
      );
    }

    if (pgError.code === '23514') {
      // 23514 é violação de CHECK constraint (ex: quantidade negativa)
      return NextResponse.json(
        { error: 'Operação inválida: violação de regra do banco de dados.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Erro ao registrar movimentação no banco de dados.' },
      { status: 500 }
    );
  }
}
