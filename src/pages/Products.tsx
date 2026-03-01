import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ProductCard from '@/components/ProductCard';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Search } from 'lucide-react';

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').eq('in_stock', true).order('created_at', { ascending: false });
      return data ?? [];
    },
  });

  const categories = ['All', ...new Set(products?.map(p => p.category ?? 'General'))];

  const filtered = products?.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || p.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="container py-12">
      <div className="mb-10 text-center">
        <h1 className="font-display text-4xl font-bold">Our Collection</h1>
        <p className="mt-2 text-muted-foreground">Browse our curated selection of clothing</p>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors ${
                category === c ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground hover:bg-accent/20'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered && filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map(p => (
            <ProductCard key={p.id} id={p.id} name={p.name} price={Number(p.price)} image={p.image_url} category={p.category ?? 'General'} />
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-muted-foreground">No products found.</p>
      )}
    </div>
  );
}
