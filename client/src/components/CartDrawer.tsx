import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, X, ShoppingBag } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import type { Product } from "@shared/schema";

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, clearCart } = useCart();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const total = items.reduce((acc, item) => {
    const product = products.find((p) => p.id === item.productId);
    return acc + (product?.price || 0) * item.quantity;
  }, 0);

  const handleWhatsAppCheckout = () => {
    const phoneNumber = "5547988658011";
    let message = "Ola! Gostaria de fazer o seguinte pedido:\n\n";

    items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        message += `${item.quantity}x ${product.name} - ${formatPrice(product.price * item.quantity)}\n`;
      }
    });

    message += `\nTotal: ${formatPrice(total)}`;
    message += "\n\nAguardo confirmacao!";

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    clearCart();
    closeCart();
  };

  return (
    <Sheet open={isOpen} onOpenChange={closeCart}>
      <SheetContent className="flex w-full flex-col sm:max-w-lg" data-testid="drawer-cart">
        <SheetHeader className="px-1">
          <SheetTitle className="flex items-center gap-2 font-serif text-xl">
            <ShoppingBag className="h-5 w-5" />
            Seu Carrinho
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <div className="rounded-full bg-muted p-6">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-medium" data-testid="text-empty-cart">Seu carrinho esta vazio</h3>
              <p className="text-sm text-muted-foreground">
                Adicione vinhos para continuar comprando
              </p>
            </div>
            <Button onClick={closeCart} asChild>
              <Link href="/produtos" data-testid="link-continue-shopping">
                Ver Vinhos
              </Link>
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex-1 space-y-4 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-24 w-20 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4 py-4">
                {items.map((item, index) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;

                  return (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex gap-4"
                      data-testid={`cart-item-${item.productId}`}
                    >
                      <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-1">
                          <div>
                            <h4 className="font-medium line-clamp-1" data-testid={`text-cart-item-name-${item.productId}`}>{product.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {product.volume}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.productId)}
                            data-testid={`button-remove-${item.productId}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1)
                              }
                              data-testid={`button-decrease-${item.productId}`}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium" data-testid={`text-quantity-${item.productId}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                              data-testid={`button-increase-${item.productId}`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <span className="font-semibold" data-testid={`text-item-total-${item.productId}`}>
                            {formatPrice(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <div className="space-y-4 pt-4">
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span data-testid="text-subtotal">{formatPrice(total)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span data-testid="text-cart-total">{formatPrice(total)}</span>
                </div>
              </div>
              <Button
                className="w-full gap-2 bg-[#25D366] text-white"
                size="lg"
                onClick={handleWhatsAppCheckout}
                data-testid="button-checkout-whatsapp"
              >
                <SiWhatsapp className="h-5 w-5" />
                Finalizar via WhatsApp
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={clearCart}
                data-testid="button-clear-cart"
              >
                Limpar Carrinho
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
