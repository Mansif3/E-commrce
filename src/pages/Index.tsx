import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import heroBanner from '@/assets/hero-banner.jpg';

export default function Index() {
  const { site_name, site_first_name, site_last_name, hero_image_url, hero_tagline, hero_tagline_font, hero_tagline_color, hero_subtitle, hero_subtitle_font, hero_subtitle_color, featured_label, featured_label_font, featured_label_color, featured_heading, featured_heading_font, featured_heading_color, hero_name_first_font, hero_name_first_size, hero_name_first_color, hero_name_last_font, hero_name_last_size, hero_name_last_color } = useSiteSettings();
  const firstName = site_first_name || site_name;
  const lastName = site_last_name || '';

  const { data: products } = useQuery({
    queryKey: ['products-featured'],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('created_at', { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
        <img src={hero_image_url || heroBanner} alt={site_name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/50 to-primary/30" />
        <div className="relative z-10 text-center px-4 animate-fade-in">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em]" style={{ fontFamily: hero_tagline_font ? `"${hero_tagline_font}", sans-serif` : undefined, color: hero_tagline_color || undefined }}>{hero_tagline}</p>
          <h1 className="font-display leading-tight">
            <span style={{ fontFamily: hero_name_first_font ? `"${hero_name_first_font}", serif` : undefined, fontSize: hero_name_first_size || '4.5rem', color: hero_name_first_color || '#ffffff', fontWeight: 700 }}>{firstName}</span>
            {lastName && <span style={{ fontFamily: hero_name_last_font ? `"${hero_name_last_font}", serif` : undefined, fontSize: hero_name_last_size || '4.5rem', color: hero_name_last_color || '#c9a84c', fontWeight: 700 }}> {lastName}</span>}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg" style={{ fontFamily: hero_subtitle_font ? `"${hero_subtitle_font}", sans-serif` : undefined, color: hero_subtitle_color || undefined }}>
            {hero_subtitle}
          </p>
          <Link to="/products">
            <Button size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-gold-dark gap-2 text-base font-semibold">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container py-20">
        <div className="mb-12 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground" style={{ fontFamily: featured_label_font ? `"${featured_label_font}", sans-serif` : undefined, color: featured_label_color || undefined }}>{featured_label || 'Curated For You'}</p>
          <h2 className="mt-2 font-display text-4xl font-bold" style={{ fontFamily: featured_heading_font ? `"${featured_heading_font}", serif` : undefined, color: featured_heading_color || undefined }}>{featured_heading || 'Latest Arrivals'}</h2>
        </div>
        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                price={Number(p.price)}
                image={p.image_url}
                category={p.category ?? 'General'}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">No products yet. Admin can add products from the panel.</p>
        )}
        <div className="mt-12 text-center">
          <Link to="/products">
            <Button variant="outline" size="lg" className="gap-2">
              View All Products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
