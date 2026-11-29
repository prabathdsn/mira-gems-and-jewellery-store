import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '../../../../../lib/auth';
import { updateProduct, deleteProduct, getProductById } from '../../../../../lib/products';
import { JewelleryItem } from '../../../../../types';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = (await request.json()) as Partial<JewelleryItem>;

    const updated = await updateProduct(id, body);

    revalidatePath('/');
    revalidatePath('/jewellery');
    revalidatePath(`/jewellery/${id}`);

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully.',
      data: updated,
    });
  } catch (error) {
    console.error('Failed to update product:', error);
    const msg = error instanceof Error ? error.message : 'Database error updating product.';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: `Product "${id}" does not exist.` },
        { status: 404 }
      );
    }

    await deleteProduct(id);

    revalidatePath('/');
    revalidatePath('/jewellery');
    revalidatePath(`/jewellery/${id}`);

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    console.error('Failed to delete product:', error);
    const msg = error instanceof Error ? error.message : 'Database error deleting product.';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
