import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCartStore } from '@/lib/cart-store';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, ArrowLeft, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);
  const { user } = useAuth();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').eq('id', id!).single();
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>;
  if (!product) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Product not found</div>;

  const sizes = (product.sizes as string[]) ?? [];
  const colors = (product.colors as string[]) ?? [];
  const colorImages = (product.color_images as Record<string, string>) ?? {};

  // Determine which image to show based on selected color
  const displayImage = selectedColor && colorImages[selectedColor]
    ? colorImages[selectedColor]
    : product.image_url;

  const handleAdd = () => {
    if (sizes.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    if (colors.length > 0 && !selectedColor) { toast.error('Please select a color'); return; }
    addItem({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      size: selectedSize,
      color: selectedColor,
      quantity: quantity,
      image: product.image_url ?? '',
    });
    toast.success('Added to cart!');
  };

  const handleBuyNow = () => {
    if (sizes.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    if (colors.length > 0 && !selectedColor) { toast.error('Please select a color'); return; }
    addItem({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      size: selectedSize,
      color: selectedColor,
      quantity: quantity,
      image: product.image_url ?? '',
    });
    if (user) {
      navigate('/checkout');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div className="container py-12">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <div className="grid gap-12 md:grid-cols-2">
        <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted">
          {displayImage ? (
            <img src={displayImage} alt={product.name} className="h-full w-full object-cover transition-all duration-300" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>
          )}
        </div>
        <div className="flex flex-col justify-center space-y-6 animate-fade-in">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">{product.category}</p>
          <h1 className="font-display text-4xl font-bold">{product.name}</h1>
          <p className="text-2xl font-bold text-accent">৳{Number(product.price).toLocaleString()}</p>
          {product.description && <p className="text-muted-foreground leading-relaxed">{product.description}</p>}

          {sizes.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map(s => (
                  <button key={s} onClick={() => setSelectedSize(s)}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${selectedSize === s ? 'border-accent bg-accent text-accent-foreground' : 'hover:border-accent'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map(c => (
                  <button key={c} onClick={() => setSelectedColor(c)}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${selectedColor === c ? 'border-accent bg-accent text-accent-foreground' : 'hover:border-accent'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <p className="mb-2 text-sm font-medium">Quantity</p>
            <div className="flex items-center gap-3">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="rounded-md border p-2 hover:bg-muted transition-colors"><Minus className="h-4 w-4" /></button>
              <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(100, quantity + 1))}
                className="rounded-md border p-2 hover:bg-muted transition-colors"><Plus className="h-4 w-4" /></button>
              <span className="text-xs text-muted-foreground">(Max 100)</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button onClick={handleAdd} size="lg" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark gap-2 text-base">
              <ShoppingBag className="h-5 w-5" /> Add to Cart
            </Button>
            <Button onClick={handleBuyNow} size="lg" variant="outline" className="w-full gap-2 text-base border-accent text-accent hover:bg-accent/10">
              <ShoppingCart className="h-5 w-5" /> Proceed to Checkout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}