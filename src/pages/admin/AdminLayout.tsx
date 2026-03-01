import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Package, ShoppingCart, Users, Settings } from 'lucide-react';

const allLinks = [
  { to: '/admin/orders', icon: ShoppingCart, label: 'Orders', roles: ['admin', 'editor'] },
  { to: '/admin/products', icon: Package, label: 'Products', roles: ['admin', 'editor'] },
  { to: '/admin/customers', icon: Users, label: 'Customers', roles: ['admin'] },
  { to: '/admin/settings', icon: Settings, label: 'Settings', roles: ['admin'] },
];

export default function AdminLayout() {
  const { isAdmin, isEditor, role, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (!isAdmin && !isEditor) return <Navigate to="/" replace />;

  const allowedEditorPaths = ['/admin/products', '/admin/orders'];
  if (isEditor && !allowedEditorPaths.includes(location.pathname)) {
    return <Navigate to="/admin/orders" replace />;
  }

  const visibleLinks = allLinks.filter(l => l.roles.includes(role));

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden w-56 border-r bg-card p-4 md:block">
        <h2 className="mb-6 font-display text-lg font-bold">Admin Panel</h2>
        <nav className="space-y-1">
          {visibleLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                location.pathname === l.to ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <l.icon className="h-4 w-4" /> {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
