import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET /api/lotes
// Retorna todos os lotes com informações do produto associado
export async function GET() {
  try {
    const result = await pool.query(`
      SELECT 
        l.id_lote,
        l.id_produto,
        l.numero_lote,
        l.quantidade_atual,
        l.data_validade,
        l.localizacao,
        p.nome AS produto_nome
      FROM Lote l
      INNER JOIN Produto p ON l.id_produto = p.id_produto
      ORDER BY p.nome ASC, l.numero_lote ASC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar lotes:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar lotes do banco de dados.' },
      { status: 500 }
    );
  }
}
