import { useState } from "react";
import { Link } from "wouter";
import { Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const inWishlist = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, product.sizes[0], product.colors[0]);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product.id);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const getColorHex = (color: string) => {
    const colorMap: Record<string, string> = {
      preto: "#1a1a1a",
      branco: "#ffffff",
      rosa: "#f9a8d4",
      azul: "#60a5fa",
      bege: "#d4a574",
      nude: "#d4a574",
      champagne: "#f7e7ce",
      vinho: "#722f37",
      marsala: "#722f37",
      caramelo: "#c68e17",
      marinho: "#1e3a5f",
      dourado: "#ffd700",
      prata: "#c0c0c0",
      "verde oliva": "#556b2f",
      "verde menta": "#98fb98",
      cinza: "#808080",
      "off white": "#faf9f6",
      "rosa blush": "#de98ab",
    };
    return colorMap[color.toLowerCase()] || "#e5e5e5";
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
            src={product.images[isHovered && product.images[1] ? 1 : 0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            data-testid={`img-product-${product.id}`}
          />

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

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-3 top-3 bg-background/80 backdrop-blur-sm"
            onClick={handleToggleWishlist}
            data-testid={`button-wishlist-${product.id}`}
          >
            <Heart className={`h-5 w-5 ${inWishlist ? "fill-current text-destructive" : "text-muted-foreground"}`} />
          </Button>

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
          <div className="flex gap-1" data-testid={`colors-${product.id}`}>
            {product.colors.slice(0, 4).map((color, index) => (
              <div
                key={index}
                className="h-3 w-3 rounded-full border border-border"
                style={{ backgroundColor: getColorHex(color) }}
                title={color}
                data-testid={`color-swatch-${product.id}-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
