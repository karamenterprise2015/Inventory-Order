import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const items = await db.getItems();
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error('API items error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch items' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.name || !body.name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Product name is required' },
        { status: 400 }
      );
    }

    if (!body.category || !body.category.trim()) {
      return NextResponse.json(
        { success: false, error: 'Category is required' },
        { status: 400 }
      );
    }

    const item = await db.createItem({
      name: body.name.trim(),
      category: body.category.trim(),
      unit: body.unit ? body.unit.trim() : null,
      price: body.price,
      image: body.image ? body.image.trim() : '',
    });

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (error) {
    console.error('API create item error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
