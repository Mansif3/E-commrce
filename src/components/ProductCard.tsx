import { Link } from 'react-router-dom';

interface Props {
  id: string;
  name: string;
  price: number;
  image: string | null;
  category: string;
}

export default function ProductCard({ id, name, price, image, category }: Props) {
  return (
    <Link to={`/products/${id}`} className="group block animate-fade-in">
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{category}</p>
        <h3 className="font-display text-lg font-semibold leading-tight">{name}</h3>
        <p className="text-sm font-semibold text-accent">৳{price.toLocaleString()}</p>
      </div>
    </Link>
  );
}
