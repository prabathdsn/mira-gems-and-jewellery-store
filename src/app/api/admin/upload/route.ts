import { NextRequest, NextResponse } from 'next/server';
import path from 'node:path';
import fs from 'node:fs/promises';
import { getAdminSession } from '../../../../lib/auth';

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

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image file uploaded.' },
        { status: 400 }
      );
    }

    // Validate mime type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file format. Please upload JPEG, PNG, or WEBP images.' },
        { status: 400 }
      );
    }

    // Determine extension
    let ext = path.extname(file.name).toLowerCase();
    if (!ext) {
      ext = file.type === 'image/png' ? '.png' : file.type === 'image/webp' ? '.webp' : '.jpg';
    }

    // Generate safe clean filename with timestamp
    const baseName = path.basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 30);

    const uniqueId = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const finalFilename = `product-${baseName ? `${baseName}-` : ''}${uniqueId}${ext}`;

    const targetDir = path.join(process.cwd(), 'public', 'images', 'products');
    await fs.mkdir(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, finalFilename);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    const publicUrl = `/images/products/${finalFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: finalFilename,
      size: buffer.length,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error processing image upload.' },
      { status: 500 }
    );
  }
}
