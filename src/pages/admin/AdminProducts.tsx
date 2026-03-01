import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';

interface ProductForm {
  name: string; description: string; price: string; category: string; sizes: string; colors: string; image: File | null;
  colorImageFiles: Record<string, File>;
  existingColorImages: Record<string, string>;
}

const emptyForm: ProductForm = { name: '', description: '', price: '', category: 'General', sizes: '', colors: '', image: null, colorImageFiles: {}, existingColorImages: {} };

export default function AdminProducts() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [search, setSearch] = useState('');
  

  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      return data ?? [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      let imageUrl: string | undefined;
      if (form.image) {
        const ext = form.image.name.split('.').pop();
        const path = `${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, form.image);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      // Upload per-color images
      const colorImages: Record<string, string> = { ...form.existingColorImages };
      for (const [color, file] of Object.entries(form.colorImageFiles)) {
        const ext = file.name.split('.').pop();
        const path = `color-${Date.now()}-${color}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('product-images').upload(path, file);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(path);
        colorImages[color] = urlData.publicUrl;
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price) || 0,
        category: form.category,
        sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
        colors: form.colors.split(',').map(s => s.trim()).filter(Boolean),
        color_images: colorImages,
        ...(imageUrl ? { image_url: imageUrl } : {}),
      };

      if (editId) {
        const { error } = await supabase.from('products').update(payload).eq('id', editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(editId ? 'Product updated' : 'Product added');
      setOpen(false);
      setForm(emptyForm);
      setEditId(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted');
    },
  });

  const openEdit = (p: any) => {
    setEditId(p.id);
    setForm({
      name: p.name, description: p.description ?? '', price: String(p.price),
      category: p.category ?? 'General', sizes: (p.sizes ?? []).join(', '), colors: (p.colors ?? []).join(', '), image: null,
      colorImageFiles: {}, existingColorImages: (p.color_images as Record<string, string>) ?? {},
    });
    setOpen(true);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 w-48" />
          </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditId(null); setForm(emptyForm); } }}>
          <DialogTrigger asChild>
            <Button className="bg-accent text-accent-foreground hover:bg-gold-dark gap-2"><Plus className="h-4 w-4" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editId ? 'Edit Product' : 'Add Product'}</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
              <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Price (৳)</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div><Label>Category</Label><Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></div>
              </div>
              <div>
                <Label>Sizes</Label>
                <div className="flex flex-wrap gap-2 mt-1 mb-2">
                  {form.sizes.split(',').map(s => s.trim()).filter(Boolean).map(size => (
                    <span key={size} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                      {size}
                      <button type="button" onClick={() => {
                        const updated = form.sizes.split(',').map(s => s.trim()).filter(s => s && s !== size).join(', ');
                        setForm({ ...form, sizes: updated });
                      }} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    id="new-size-input"
                    placeholder="Enter size (e.g. S, M, L)"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val) {
                          const existing = form.sizes.split(',').map(s => s.trim()).filter(Boolean);
                          if (!existing.includes(val)) {
                            setForm({ ...form, sizes: [...existing, val].join(', ') });
                          }
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={() => {
                    const input = document.getElementById('new-size-input') as HTMLInputElement;
                    const val = input?.value.trim();
                    if (val) {
                      const existing = form.sizes.split(',').map(s => s.trim()).filter(Boolean);
                      if (!existing.includes(val)) {
                        setForm({ ...form, sizes: [...existing, val].join(', ') });
                      }
                      input.value = '';
                    }
                  }}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
              <div>
                <Label>Colors</Label>
                <div className="flex flex-wrap gap-2 mt-1 mb-2">
                  {form.colors.split(',').map(c => c.trim()).filter(Boolean).map(color => (
                    <span key={color} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                      {color}
                      <button type="button" onClick={() => {
                        const updated = form.colors.split(',').map(c => c.trim()).filter(c => c && c !== color).join(', ');
                        setForm({ ...form, colors: updated });
                      }} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    id="new-color-input"
                    placeholder="Enter color name"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val) {
                          const existing = form.colors.split(',').map(c => c.trim()).filter(Boolean);
                          if (!existing.includes(val)) {
                            setForm({ ...form, colors: [...existing, val].join(', ') });
                          }
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={() => {
                    const input = document.getElementById('new-color-input') as HTMLInputElement;
                    const val = input?.value.trim();
                    if (val) {
                      const existing = form.colors.split(',').map(c => c.trim()).filter(Boolean);
                      if (!existing.includes(val)) {
                        setForm({ ...form, colors: [...existing, val].join(', ') });
                      }
                      input.value = '';
                    }
                  }}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
              <div><Label>Product Image (default)</Label><Input type="file" accept="image/*" onChange={e => setForm({ ...form, image: e.target.files?.[0] ?? null })} /></div>
              {form.colors && form.colors.split(',').map(c => c.trim()).filter(Boolean).length > 0 && (
                <div className="space-y-2">
                  <Label>Per-Color Images</Label>
                  {form.colors.split(',').map(c => c.trim()).filter(Boolean).map(color => (
                    <div key={color} className="flex items-center gap-3">
                      <span className="min-w-[60px] text-sm font-medium">{color}</span>
                      <Input type="file" accept="image/*" onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) setForm(prev => ({ ...prev, colorImageFiles: { ...prev.colorImageFiles, [color]: file } }));
                      }} />
                      {(form.existingColorImages[color] || form.colorImageFiles[color]) && (
                        <span className="text-xs text-green-600">✓</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : 'Save Product'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="p-3 text-left">Image</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Price</th>
            <th className="p-3 text-left">Category</th>
            <th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {products?.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.category ?? '').toLowerCase().includes(search.toLowerCase())).map(p => (
              <tr key={p.id} className="border-b">
                <td className="p-3"><div className="h-12 w-10 rounded bg-muted overflow-hidden">{p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}</div></td>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">৳{Number(p.price).toLocaleString()}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products?.length === 0 && <p className="p-6 text-center text-muted-foreground">No products yet.</p>}
      </div>
    </div>
  );
}
