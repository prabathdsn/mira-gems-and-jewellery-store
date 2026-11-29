import { NextResponse } from 'next/server';
import { clearAdminSession } from '../../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await clearAdminSession();
    return NextResponse.json({
      success: true,
      message: 'Signed out successfully.',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to sign out.' },
      { status: 500 }
    );
  }
}
