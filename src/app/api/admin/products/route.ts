import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '../../../../lib/auth';
import { createProduct } from '../../../../lib/products';
import { JewelleryItem } from '../../../../types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as JewelleryItem;

    // Validate required fields
    if (!body.name || !body.price || !body.category || !body.gemstoneType) {
      return NextResponse.json(
        { success: false, error: 'Product name, price, category, and gemstone type are required.' },
        { status: 400 }
      );
    }

    // Generate slug ID if not provided
    if (!body.id) {
      body.id = body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    const created = await createProduct(body);

    // Revalidate paths for instantaneous cache refresh
    revalidatePath('/');
    revalidatePath('/jewellery');
    revalidatePath(`/jewellery/${created.id}`);

    return NextResponse.json({
      success: true,
      message: 'Product created successfully.',
      data: created,
    });
  } catch (error) {
    console.error('Failed to create product:', error);
    const msg = error instanceof Error ? error.message : 'Database error creating product.';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
