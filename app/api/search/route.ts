import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q');

  if (!q || !q.trim()) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      OR: [
        { name: { contains: q.trim() } },
        { description: { contains: q.trim() } },
        { sku: { contains: q.trim() } },
      ],
    },
    take: 6,
    include: {
      category: true,
      images: { take: 1, orderBy: { displayOrder: 'asc' } },
    },
  });

  return NextResponse.json({ products });
}
