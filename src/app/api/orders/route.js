import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const orders = await db.getOrders();
    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error('API get orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }
    
    if (!body.personName || body.personName.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Your Name is required' },
        { status: 400 }
      );
    }

    const newOrder = await db.createOrder({
      personName: body.personName.trim(),
      notes: body.notes ? body.notes.trim() : '',
      items: body.items,
      status: body.status === 'Pending' ? 'Pending' : 'Ordered'
    });

    return NextResponse.json({ success: true, order: newOrder }, { status: 201 });
  } catch (error) {
    console.error('API create order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit order' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();

    const orderId = body.orderId || body.id;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required for update' },
        { status: 400 }
      );
    }

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    if (!body.personName || body.personName.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Your Name is required' },
        { status: 400 }
      );
    }

    const updatedOrder = await db.updateOrder(orderId, {
      personName: body.personName.trim(),
      notes: body.notes ? body.notes.trim() : '',
      items: body.items,
      status: body.status === 'Pending' ? 'Pending' : 'Ordered'
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('API update order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  return PUT(request);
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    const deletedOrder = await db.deleteOrder(orderId);

    if (!deletedOrder) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order: deletedOrder });
  } catch (error) {
    console.error('API delete order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete order' },
      { status: 500 }
    );
  }
}
