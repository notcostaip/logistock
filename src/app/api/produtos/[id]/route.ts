import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// DELETE /api/produtos/[id]
// Exclui um produto pelo ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const produtoId = Number(id);

    if (!produtoId || isNaN(produtoId)) {
      return NextResponse.json(
        { error: 'ID do produto inválido.' },
        { status: 400 }
      );
    }

    // Verifica se o produto existe
    const check = await pool.query(
      'SELECT id_produto FROM Produto WHERE id_produto = $1',
      [produtoId]
    );

    if (check.rows.length === 0) {
      return NextResponse.json(
        { error: 'Produto não encontrado.' },
        { status: 404 }
      );
    }

    // Iniciamos uma transação para excluir tudo de forma segura
    await pool.query('BEGIN');
    
    // 1. Exclui todo o histórico de movimentações deste produto
    await pool.query('DELETE FROM Movimentacao WHERE id_produto = $1', [produtoId]);
    
    // 2. Exclui todos os lotes vinculados ao produto
    await pool.query('DELETE FROM Lote WHERE id_produto = $1', [produtoId]);
    
    // 3. Exclui o produto em si
    await pool.query('DELETE FROM Produto WHERE id_produto = $1', [produtoId]);
    
    await pool.query('COMMIT');

    return NextResponse.json({ message: 'Produto excluído com sucesso!' });
  } catch (error: unknown) {
    await pool.query('ROLLBACK'); // Faz rollback caso dê erro na transação
    console.error('Erro ao excluir produto:', error);
    const pgError = error as { code?: string };
    // Foreign key violation residual
    if (pgError.code === '23503') {
      return NextResponse.json(
        { error: 'Não é possível excluir: erro de integridade relacional.' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Erro ao excluir produto.' },
      { status: 500 }
    );
  }
}
