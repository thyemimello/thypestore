import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, X, ShoppingBag, Truck, QrCode, MapPin, User, Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/lib/cart";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, clearCart, tableNumber } = useCart();
  const { toast } = useToast();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    notes: "",
  });

  const isMesa = !!tableNumber;
  const checkoutType: "delivery" | "mesa" = isMesa ? "mesa" : "delivery";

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

  const handleOpenCheckout = () => {
    closeCart();
    setCheckoutOpen(true);
  };

  const handleWhatsAppOnly = () => {
    const phoneNumber = "5547988140013";
    let message = "Olá! Gostaria de fazer o seguinte pedido:\n\n";
    items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        message += `${item.quantity}x ${product.name} - ${formatPrice(product.price * item.quantity)}\n`;
      }
    });
    message += `\nTotal: ${formatPrice(total)}`;
    message += "\n\nAguardo confirmação!";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    clearCart();
    closeCart();
  };

  const handleSubmitOrder = async () => {
    if (!form.customerName.trim()) {
      toast({ title: "Preencha seu nome", variant: "destructive" });
      return;
    }
    if (checkoutType === "delivery" && !form.customerPhone.trim()) {
      toast({ title: "Preencha o telefone", variant: "destructive" });
      return;
    }
    if (checkoutType === "delivery" && !form.customerAddress.trim()) {
      toast({ title: "Informe o endereço de entrega", variant: "destructive" });
      return;
    }

    const orderItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: product?.name || "",
        quantity: item.quantity,
        price: product?.price || 0,
      };
    });

    setSubmitting(true);
    try {
      const res = await apiRequest("POST", "/api/orders", {
        customerName: form.customerName,
        customerPhone: form.customerPhone || "Mesa",
        customerAddress: checkoutType === "delivery" ? form.customerAddress : null,
        tableNumber: checkoutType === "mesa" ? tableNumber : null,
        orderType: checkoutType,
        items: orderItems,
        total,
        notes: form.notes || null,
      });
      const order = await res.json();

      const phoneNumber = "5547988140013";
      let message = `Olá! Novo pedido #${order.id.slice(0, 8).toUpperCase()}\n\n`;
      message += `👤 ${form.customerName}\n`;
      if (form.customerPhone) message += `📱 ${form.customerPhone}\n`;
      if (checkoutType === "delivery") message += `📍 ${form.customerAddress}\n`;
      if (checkoutType === "mesa") message += `🪑 Mesa ${tableNumber}\n`;
      message += `\n`;
      orderItems.forEach((item) => {
        message += `${item.quantity}x ${item.name} - ${formatPrice(item.price * item.quantity)}\n`;
      });
      message += `\nTotal: ${formatPrice(total)}`;
      if (form.notes) message += `\nObs: ${form.notes}`;

      window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank");

      toast({
        title: "Pedido enviado!",
        description: `Acompanhe em /pedido/${order.id}`,
      });

      clearCart();
      setCheckoutOpen(false);
      setForm({ customerName: "", customerPhone: "", customerAddress: "", notes: "" });
    } catch {
      toast({ title: "Erro ao enviar pedido", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={closeCart}>
        <SheetContent className="flex w-full flex-col sm:max-w-lg" data-testid="drawer-cart">
          <SheetHeader className="px-1">
            <SheetTitle className="flex items-center gap-2 font-serif text-xl">
              <ShoppingBag className="h-5 w-5" />
              Seu Pedido
            </SheetTitle>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <div className="rounded-full bg-muted p-6">
                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-medium" data-testid="text-empty-cart">Seu carrinho está vazio</h3>
                <p className="text-sm text-muted-foreground">
                  Adicione itens do cardápio para continuar
                </p>
              </div>
              <Button onClick={closeCart} asChild>
                <Link href="/produtos" data-testid="link-continue-shopping">
                  Ver Cardápio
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
                      <div key={`${item.productId}-${index}`} className="flex gap-4" data-testid={`cart-item-${item.productId}`}>
                        <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                          <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-1">
                            <div>
                              <h4 className="font-medium line-clamp-1" data-testid={`text-cart-item-name-${item.productId}`}>{product.name}</h4>
                              <p className="text-sm text-muted-foreground">{product.volume}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => removeItem(item.productId)} data-testid={`button-remove-${item.productId}`}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="icon" onClick={() => updateQuantity(item.productId, item.quantity - 1)} data-testid={`button-decrease-${item.productId}`}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center text-sm font-medium" data-testid={`text-quantity-${item.productId}`}>{item.quantity}</span>
                              <Button variant="outline" size="icon" onClick={() => updateQuantity(item.productId, item.quantity + 1)} data-testid={`button-increase-${item.productId}`}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <span className="font-semibold" data-testid={`text-item-total-${item.productId}`}>{formatPrice(product.price * item.quantity)}</span>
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
                <Button className="w-full gap-2" size="lg" onClick={handleOpenCheckout} data-testid="button-checkout">
                  {isMesa ? <QrCode className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
                  {isMesa ? "Enviar Pedido da Mesa" : "Finalizar Entrega"}
                </Button>
                {!isMesa && (
                  <Button variant="outline" className="w-full gap-2" size="lg" onClick={handleWhatsAppOnly} data-testid="button-checkout-whatsapp">
                    <SiWhatsapp className="h-5 w-5" />
                    Apenas WhatsApp
                  </Button>
                )}
                <Button variant="ghost" className="w-full" onClick={clearCart} data-testid="button-clear-cart">
                  Limpar Carrinho
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              {isMesa ? "Pedido na Mesa" : "Finalizar Entrega"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {isMesa ? (
              <div className="flex items-center gap-3 rounded-lg border bg-primary/5 p-3" data-testid="badge-mesa-context">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <QrCode className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Mesa {tableNumber}</p>
                  <p className="text-xs text-muted-foreground">O pedido será levado até você.</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border bg-primary/5 p-3" data-testid="badge-delivery-context">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Entrega (Delivery)</p>
                  <p className="text-xs text-muted-foreground">Receba seu pedido no endereço informado.</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <Label htmlFor="customerName">Nome completo</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="customerName"
                    placeholder="Seu nome"
                    className="pl-9"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    data-testid="input-customer-name"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="customerPhone">
                  Telefone / WhatsApp {isMesa && <span className="text-muted-foreground">(opcional)</span>}
                </Label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="customerPhone"
                    placeholder="(47) 99999-9999"
                    className="pl-9"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    data-testid="input-customer-phone"
                  />
                </div>
              </div>

              {!isMesa && (
                <div>
                  <Label htmlFor="customerAddress">Endereço de entrega</Label>
                  <div className="relative mt-1">
                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="customerAddress"
                      placeholder="Rua, número, bairro"
                      className="pl-9"
                      value={form.customerAddress}
                      onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                      data-testid="input-customer-address"
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="notes">Observações (opcional)</Label>
                <Input
                  id="notes"
                  placeholder="Ex: sem cebola, ponto da carne..."
                  className="mt-1"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  data-testid="input-notes"
                />
              </div>
            </div>

            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <Button className="w-full gap-2 bg-[#25D366] text-white hover:bg-[#22c35c]" size="lg" onClick={handleSubmitOrder} disabled={submitting} data-testid="button-confirm-order">
              <SiWhatsapp className="h-5 w-5" />
              {submitting ? "Enviando..." : "Confirmar via WhatsApp"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
