import { Link } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCartStore } from '@/lib/cart-store';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, isEditor, signOut } = useAuth();
  const items = useCartStore((s) => s.items);
  const { site_name, site_first_name, site_last_name, logo_url, site_name_first_font, site_name_first_size, site_name_first_color, site_name_last_font, site_name_last_size, site_name_last_color } = useSiteSettings();
  const firstName = site_first_name || site_name;
  const lastName = site_last_name || '';
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
          {logo_url ? (
            <img src={logo_url} alt={site_name} className="h-8 w-auto object-contain" />
          ) : null}
          <span style={{ fontFamily: site_name_first_font ? `"${site_name_first_font}", serif` : undefined, fontSize: site_name_first_size || undefined, color: site_name_first_color || undefined }}>{firstName}</span>
          {lastName && <span style={{ fontFamily: site_name_last_font ? `"${site_name_last_font}", serif` : undefined, fontSize: site_name_last_size || undefined, color: site_name_last_color || undefined }}> {lastName}</span>}
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="text-sm font-medium tracking-wide uppercase hover:text-accent transition-colors">Home</Link>
          <Link to="/products" className="text-sm font-medium tracking-wide uppercase hover:text-accent transition-colors">Shop</Link>
          {user && (
            <Link to="/orders" className="text-sm font-medium tracking-wide uppercase hover:text-accent transition-colors">My Orders</Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {(isAdmin || isEditor) && (
            <Link to="/admin">
              <Button variant="ghost" size="icon"><Shield className="h-5 w-5" /></Button>
            </Link>
          )}
          <Link to="/cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                  {count}
                </span>
              )}
            </Button>
          </Link>
          {user ? (
            <>
              <Link to="/profile">
                <Button variant="ghost" size="icon"><User className="h-5 w-5" /></Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => signOut()} className="text-sm">
                Logout
              </Button>
            </>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" size="icon"><User className="h-5 w-5" /></Button>
            </Link>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t md:hidden animate-fade-in">
          <div className="container flex flex-col gap-4 py-4">
            <Link to="/" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">Home</Link>
            <Link to="/products" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">Shop</Link>
            {user && <Link to="/orders" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">My Orders</Link>}
          </div>
        </div>
      )}
    </nav>
  );
}
