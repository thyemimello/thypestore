import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Heart, Minus, Plus, Truck, RotateCcw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <Skeleton className="mb-6 h-10 w-24" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <Skeleton className="aspect-[4/5] w-full rounded-lg" />
            <div className="flex gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-16 rounded-md" />
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetail() {
  const [, params] = useRoute("/produto/:id");
  const productId = params?.id || "";

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    enabled: !!productId,
  });

  const { data: allProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const { toast } = useToast();

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Produto não encontrado</h1>
          <Link href="/produtos">
            <Button variant="link" className="mt-4" data-testid="link-back-to-products">
              Voltar para produtos
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const inWishlist = isInWishlist(product.id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({
        title: "Selecione um tamanho",
        description: "Por favor, escolha um tamanho antes de adicionar ao carrinho.",
        variant: "destructive",
      });
      return;
    }
    if (!selectedColor) {
      toast({
        title: "Selecione uma cor",
        description: "Por favor, escolha uma cor antes de adicionar ao carrinho.",
        variant: "destructive",
      });
      return;
    }

    addItem(product, selectedSize, selectedColor, quantity);
    toast({
      title: "Adicionado ao carrinho",
      description: `${product.name} foi adicionado ao seu carrinho.`,
    });
  };

  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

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
    <main className="min-h-screen py-8" data-testid="page-product-detail">
      <div className="mx-auto max-w-7xl px-4">
        <Link href="/produtos">
          <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back">
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="h-full w-full object-cover"
                data-testid="img-product-main"
              />
              {product.isNew && (
                <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground">
                  Novo
                </Badge>
              )}
              {product.isSale && product.originalPrice && (
                <Badge variant="destructive" className="absolute left-4 top-12">
                  -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                </Badge>
              )}
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((image, index) => (
                <div key={index} className="h-20 w-16 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`block h-full w-full overflow-hidden rounded-md transition-opacity ${
                      selectedImage === index
                        ? "ring-2 ring-primary ring-offset-2"
                        : "opacity-70 hover:opacity-100 focus:opacity-100"
                    }`}
                    data-testid={`button-thumbnail-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} - Imagem ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-2xl font-semibold sm:text-3xl md:text-4xl" data-testid="text-product-name">
                {product.name}
              </h1>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-2xl font-bold" data-testid="text-product-price">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-muted-foreground line-through" data-testid="text-product-original-price">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                ou 3x de {formatPrice(product.price / 3)} sem juros
              </p>
            </div>

            <Separator />

            <div>
              <h3 className="mb-3 font-medium">Cor: {selectedColor || "Selecione"}</h3>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => (
                  <Button
                    key={color}
                    variant={selectedColor === color ? "default" : "outline"}
                    onClick={() => setSelectedColor(color)}
                    className="gap-2 rounded-full"
                    data-testid={`button-color-${color.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border"
                      style={{ backgroundColor: getColorHex(color) }}
                    />
                    {color}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-medium">Tamanho: {selectedSize || "Selecione"}</h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    onClick={() => setSelectedSize(size)}
                    data-testid={`button-size-${size}`}
                  >
                    {size}
                  </Button>
                ))}
              </div>
              <button className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:underline" data-testid="link-size-guide">
                Guia de tamanhos
              </button>
            </div>

            <div>
              <h3 className="mb-3 font-medium">Quantidade</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  data-testid="button-quantity-decrease"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center text-lg font-medium" data-testid="text-quantity">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-quantity-increase"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                Adicionar ao Carrinho
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => toggleItem(product.id)}
                data-testid="button-add-to-wishlist"
              >
                <Heart className={`h-5 w-5 ${inWishlist ? "fill-current text-destructive" : ""}`} />
              </Button>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Truck className="h-5 w-5 text-muted-foreground" />
                <span>Frete grátis para compras acima de R$ 299</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <RotateCcw className="h-5 w-5 text-muted-foreground" />
                <span>Troca grátis em até 30 dias</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <span>Compra 100% segura</span>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="mb-3 font-medium">Descrição</h3>
              <p className="text-muted-foreground" data-testid="text-product-description">{product.description}</p>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-8 font-serif text-2xl font-semibold">Você Também Pode Gostar</h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
