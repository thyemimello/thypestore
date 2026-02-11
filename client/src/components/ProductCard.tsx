import { useState } from "react";
import { Link } from "wouter";
import { ShoppingBag, Wine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCart();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  return (
    <Link href={`/produto/${product.id}`}>
      <div
        className="group relative cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        data-testid={`card-product-${product.id}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            data-testid={`img-product-${product.id}`}
          />

          {product.isSale && (
            <div
              className="absolute -right-[35px] top-[20px] z-10 rotate-45 bg-[hsl(345,70%,28%)] px-10 py-1 shadow-md"
              data-testid={`ribbon-promo-${product.id}`}
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-white">
                Promocao
              </span>
            </div>
          )}

          <div className="absolute left-3 top-3 flex flex-col gap-2">
            {product.isNew && (
              <Badge className="bg-primary text-primary-foreground" data-testid={`badge-new-${product.id}`}>
                Novo
              </Badge>
            )}
            {product.isSale && product.originalPrice && (
              <Badge variant="destructive" data-testid={`badge-sale-${product.id}`}>
                -{Math.round((1 - product.price / product.originalPrice) * 100)}%
              </Badge>
            )}
          </div>

          <div
            className={`absolute bottom-0 left-0 right-0 p-3 transition-all duration-300 ${
              isHovered ? "visible translate-y-0 opacity-100" : "invisible translate-y-4 opacity-0"
            }`}
          >
            <Button
              className="w-full gap-2"
              onClick={handleQuickAdd}
              data-testid={`button-quick-add-${product.id}`}
            >
              <ShoppingBag className="h-4 w-4" />
              Adicionar
            </Button>
          </div>
        </div>

        <div className="mt-3 space-y-1">
          <h3 className="font-medium text-foreground line-clamp-1" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>
          {product.grape && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Wine className="h-3 w-3" />
              {product.grape} {product.country ? `- ${product.country}` : ""}
            </p>
          )}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground" data-testid={`text-product-price-${product.id}`}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through" data-testid={`text-product-original-price-${product.id}`}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {product.volume && (
            <p className="text-xs text-muted-foreground">{product.volume}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
