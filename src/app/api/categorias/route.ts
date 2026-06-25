import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET /api/categorias
// Retorna todas as categorias cadastradas
export async function GET() {
  try {
    const result = await pool.query(`
      SELECT id_categoria, nome, descricao
      FROM Categoria
      ORDER BY nome ASC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar categorias.' },
      { status: 500 }
    );
  }
}
