import { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import { getAllProducts } from '@/lib/products';
import AdminLoginForm from '@/components/admin/AdminLoginForm';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'MIRA Gems Admin Portal | Haute Joaillerie Management',
  description: 'Administrative portal for MIRA Gems & Jewellery inventory and curation.',
  robots: 'noindex, nofollow',
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLoginForm />;
  }

  const products = await getAllProducts();

  return <AdminDashboardClient initialProducts={products} username={session.username} />;
}
