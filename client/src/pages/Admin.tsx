import { useState, useEffect, useRef, useMemo } from "react";
import QRCode from "qrcode";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, LogOut, Coffee, Save, X, Eye, EyeOff, Phone, MessageCircle, Search, UserPlus, Send, CheckSquare, Square, Percent, ShoppingBag, ChefHat, Bike, CheckCircle, Package, Clock, RefreshCw, QrCode, Store, Image as ImageIcon, Upload, Loader2, Megaphone, Boxes, Minus, AlertTriangle, Bell, BellOff, Hand, BellRing, MapPin, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { usePush } from "@/hooks/use-push";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { TablesTab } from "@/components/TablesTab";
import type { Product, WhatsappContact, Order, OrderItem, ProductExtra, ProductWithExtras, Category } from "@shared/schema";

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  category: string;
  subcategory: string;
  volume: string;
  region: string;
  grape: string;
  country: string;
  images: string[];
  inStock: boolean;
  isNew: boolean;
  isSale: boolean;
  featured: boolean;
  extras: ProductExtra[];
  trackStock: boolean;
  quantity: number;
  lowStockThreshold: number;
}

const emptyForm: ProductFormData = {
  name: "",
  description: "",
  price: 0,
  originalPrice: null,
  category: "cafes",
  subcategory: "",
  volume: "",
  region: "",
  grape: "",
  country: "",
  images: [""],
  inStock: true,
  isNew: false,
  isSale: false,
  featured: false,
  extras: [],
  trackStock: false,
  quantity: 0,
  lowStockThreshold: 5,
};

const statusConfig: Record<string, { label: string; color: string; icon: any; next?: string; nextLabel?: string }> = {
  recebido: { label: "Recebido", color: "bg-yellow-500", icon: Package, next: "preparando", nextLabel: "Iniciar Preparo" },
  preparando: { label: "Preparando", color: "bg-blue-500", icon: ChefHat, next: "a_caminho", nextLabel: "Saiu para Entrega" },
  a_caminho: { label: "A Caminho", color: "bg-orange-500", icon: Bike, next: "entregue", nextLabel: "Confirmar Entrega" },
  pronto: { label: "Pronto", color: "bg-green-500", icon: CheckCircle, next: "entregue", nextLabel: "Confirmar Retirada" },
  entregue: { label: "Entregue", color: "bg-green-700", icon: CheckCircle },
  cancelado: { label: "Cancelado", color: "bg-red-500", icon: X },
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price);
}

function buildWhatsAppLink(phone: string, message?: string) {
  const digits = phone.replace(/\D/g, "");
  const number = digits.length <= 11 ? `55${digits}` : digits;
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Login falhou");
      }
      const data = await response.json();
      localStorage.setItem("admin-token", data.token);
      onLogin(data.token);
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4" data-testid="admin-login">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Coffee className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-serif text-2xl">Painel Administrativo</CardTitle>
          <p className="text-sm text-muted-foreground">Café Encanto</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuário</Label>
              <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" required data-testid="input-admin-username" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" required className="pr-10" data-testid="input-admin-password" />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground no-default-hover-elevate no-default-active-elevate" onClick={() => setShowPassword(!showPassword)} data-testid="button-toggle-password">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-destructive" data-testid="text-login-error">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading} data-testid="button-admin-login">
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
          <Link href="/">
            <Button variant="ghost" className="mt-3 w-full gap-2 text-muted-foreground" data-testid="button-back-to-store">
              <Store className="h-4 w-4" />
              Voltar ao cardápio
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function ProductForm({ product, onSave, onCancel, isPending }: { product?: ProductWithExtras; onSave: (data: ProductFormData) => void; onCancel: () => void; isPending: boolean }) {
  const [form, setForm] = useState<ProductFormData>(
    product ? {
      name: product.name,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice,
      category: product.category,
      subcategory: product.subcategory || "",
      volume: product.volume || "",
      region: product.region || "",
      grape: product.grape || "",
      country: product.country || "",
      images: product.images.length > 0 ? product.images : [""],
      inStock: product.inStock ?? true,
      isNew: product.isNew ?? false,
      isSale: product.isSale ?? false,
      featured: product.featured ?? false,
      extras: product.extras ?? [],
      trackStock: product.quantity !== null && product.quantity !== undefined,
      quantity: product.quantity ?? 0,
      lowStockThreshold: product.lowStockThreshold ?? 5,
    } : emptyForm
  );

  const updateField = (field: keyof ProductFormData, value: any) => setForm((prev) => ({ ...prev, [field]: value }));

  const { toast } = useToast();
  const [uploadingFile, setUploadingFile] = useState(false);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [qrLink, setQrLink] = useState<string | null>(null);
  const sessionRef = useRef<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const importedRef = useRef<Set<string>>(new Set());

  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["/api/categories"] });
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await apiRequest("POST", "/api/admin/categories", { name });
      return res.json() as Promise<Category>;
    },
    onSuccess: (cat) => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      updateField("category", cat.id);
      setNewCategoryName("");
      setShowNewCategory(false);
      toast({ title: `Categoria "${cat.name}" criada!` });
    },
    onError: () => toast({ title: "Erro ao criar categoria", variant: "destructive" }),
  });
  const handleCreateCategory = () => {
    const name = newCategoryName.trim();
    if (!name) { toast({ title: "Digite o nome da categoria", variant: "destructive" }); return; }
    createCategoryMutation.mutate(name);
  };

  const appendImage = (url: string) => setForm((prev) => {
    const imgs = prev.images.filter((i) => i.trim() !== "");
    if (imgs.includes(url)) return prev;
    return { ...prev, images: [...imgs, url] };
  });

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith("image/")) { toast({ title: "Selecione um arquivo de imagem", variant: "destructive" }); return; }
    if (file.size > 10 * 1024 * 1024) { toast({ title: "Imagem muito grande (máx. 10MB)", variant: "destructive" }); return; }
    setUploadingFile(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest("POST", "/api/admin/upload", { image: reader.result });
        const data = await res.json();
        appendImage(data.url);
        toast({ title: "Imagem enviada!" });
      } catch {
        toast({ title: "Erro ao enviar imagem", variant: "destructive" });
      } finally {
        setUploadingFile(false);
      }
    };
    reader.onerror = () => { setUploadingFile(false); toast({ title: "Erro ao ler imagem", variant: "destructive" }); };
    reader.readAsDataURL(file);
  };

  const stopMobileUpload = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    sessionRef.current = null;
    setQrImage(null);
    setQrLink(null);
  };

  const startMobileUpload = async () => {
    try {
      const res = await apiRequest("POST", "/api/admin/upload-session");
      const { sessionId } = await res.json();
      sessionRef.current = sessionId;
      importedRef.current = new Set();
      const link = `${window.location.origin}/enviar-foto/${sessionId}`;
      setQrLink(link);
      const dataUrl = await QRCode.toDataURL(link, { width: 240, margin: 1 });
      setQrImage(dataUrl);
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        const id = sessionRef.current;
        if (!id) return;
        try {
          const r = await fetch(`/api/upload-session/${id}`);
          const d = await r.json();
          if (Array.isArray(d.images)) {
            for (const u of d.images) {
              if (!importedRef.current.has(u)) {
                importedRef.current.add(u);
                appendImage(u);
                toast({ title: "Foto recebida do celular!" });
              }
            }
          }
        } catch {}
      }, 3000);
    } catch {
      toast({ title: "Erro ao gerar QR Code", variant: "destructive" });
    }
  };

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      images: form.images.filter((img) => img.trim() !== ""),
      extras: form.extras
        .map((ex) => ({ ...ex, name: ex.name.trim(), price: Number(ex.price) || 0 }))
        .filter((ex) => ex.name !== ""),
    };
    if (data.images.length === 0) data.images = ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80"];
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Nome do Produto</Label>
          <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} required data-testid="input-product-name" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Descrição</Label>
          <Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={3} required data-testid="input-product-description" />
        </div>
        <div className="space-y-2">
          <Label>Preço (R$)</Label>
          <Input type="number" step="0.01" value={form.price} onChange={(e) => updateField("price", parseFloat(e.target.value) || 0)} required data-testid="input-product-price" />
        </div>
        <div className="space-y-2">
          <Label>Preço Original (R$)</Label>
          <Input type="number" step="0.01" value={form.originalPrice || ""} onChange={(e) => updateField("originalPrice", e.target.value ? parseFloat(e.target.value) : null)} placeholder="Deixe vazio se não tiver desconto" data-testid="input-product-original-price" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Categoria</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-primary"
              onClick={() => setShowNewCategory((v) => !v)}
              data-testid="button-add-category"
            >
              <Plus className="h-3.5 w-3.5" /> Categoria
            </Button>
          </div>
          <Select value={form.category} onValueChange={(v) => updateField("category", v)}>
            <SelectTrigger data-testid="select-product-category"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(categories.length > 0
                ? categories.map((c) => ({ value: c.id, label: c.name }))
                : [
                    { value: "cafes", label: "Cafés Especiais" },
                    { value: "doces", label: "Doces & Sobremesas" },
                    { value: "salgados", label: "Salgados & Lanches" },
                    { value: "bebidas", label: "Bebidas Frias" },
                  ]
              ).map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showNewCategory && (
            <div className="flex gap-2 pt-1">
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleCreateCategory(); } }}
                placeholder="Nome da nova categoria"
                data-testid="input-new-category"
                autoFocus
              />
              <Button
                type="button"
                size="sm"
                onClick={handleCreateCategory}
                disabled={createCategoryMutation.isPending}
                data-testid="button-save-category"
              >
                {createCategoryMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Criar"}
              </Button>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label>Tamanho / Porção</Label>
          <Input value={form.volume} onChange={(e) => updateField("volume", e.target.value)} placeholder="Ex: 250ml, 100g" data-testid="input-product-volume" />
        </div>
        <div className="space-y-2">
          <Label>Subcategoria</Label>
          <Input value={form.subcategory} onChange={(e) => updateField("subcategory", e.target.value)} placeholder="Ex: espresso, bolo..." data-testid="input-product-subcategory" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>URL da Imagem</Label>
          {form.images.map((img, idx) => (
            <div key={idx} className="flex gap-2">
              <Input value={img} onChange={(e) => { const newImages = [...form.images]; newImages[idx] = e.target.value; updateField("images", newImages); }} placeholder="https://..." data-testid={`input-product-image-${idx}`} />
              {form.images.length > 1 && (
                <Button type="button" variant="ghost" size="icon" onClick={() => updateField("images", form.images.filter((_, i) => i !== idx))}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => updateField("images", [...form.images, ""])} data-testid="button-add-image">
            <Plus className="mr-1 h-3 w-3" /> Adicionar Imagem
          </Button>

          <div className="mt-3 rounded-md border bg-muted/30 p-3">
            <p className="mb-2 text-sm font-medium">Enviar foto direto para o card</p>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm hover:bg-muted/50" data-testid="label-upload-product-image">
                {uploadingFile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span>{uploadingFile ? "Enviando..." : "Enviar do computador"}</span>
                <input type="file" accept="image/*" className="hidden" disabled={uploadingFile} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); e.target.value = ""; }} data-testid="input-upload-product-image" />
              </label>
              <Button type="button" variant="outline" size="sm" className="gap-2" onClick={startMobileUpload} data-testid="button-mobile-upload">
                <QrCode className="h-4 w-4" /> Enviar pelo celular
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">As fotos enviadas entram automaticamente na lista acima.</p>
          </div>
        </div>
      </div>

      <Dialog open={!!qrImage} onOpenChange={(o) => { if (!o) stopMobileUpload(); }}>
        <DialogContent className="sm:max-w-sm" data-testid="dialog-mobile-upload">
          <DialogHeader>
            <DialogTitle>Enviar foto pelo celular</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">Aponte a câmera do celular para o QR Code abaixo. Vai abrir uma página para escolher ou tirar a foto.</p>
            {qrImage && <img src={qrImage} alt="QR Code" className="h-56 w-56 rounded-md border bg-white p-2" data-testid="img-qr-code" />}
            <p className="text-xs text-muted-foreground">Deixe esta janela aberta. As fotos aparecem aqui automaticamente.</p>
            {qrLink && <a href={qrLink} target="_blank" rel="noreferrer" className="break-all text-xs text-primary underline" data-testid="link-mobile-upload">{qrLink}</a>}
            <Button type="button" variant="outline" size="sm" onClick={stopMobileUpload} data-testid="button-close-qr">Concluir</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Separator />
      <div className="space-y-3">
        <div>
          <Label className="text-base">Adicionais / Complementos</Label>
          <p className="text-xs text-muted-foreground">
            Itens que aparecem no cardápio para o cliente marcar/desmarcar. Deixe o preço vazio (R$ 0,00) para itens que já vêm inclusos e não somam no valor.
            Ative "Vem incluído" para o item já aparecer marcado — assim o cliente só desmarca o que quiser tirar.
          </p>
        </div>
        {form.extras.map((ex, idx) => (
          <div key={ex.id} className="flex flex-wrap items-center gap-2" data-testid={`row-extra-${idx}`}>
            <Input
              value={ex.name}
              onChange={(e) => updateField("extras", form.extras.map((x, i) => i === idx ? { ...x, name: e.target.value } : x))}
              placeholder="Nome do item (ex: com ovo, alface, tomate)"
              className="min-w-[180px] flex-1"
              data-testid={`input-extra-name-${idx}`}
            />
            <div className="relative w-28">
              <span className="absolute left-3 top-2.5 text-sm text-muted-foreground">R$</span>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={ex.price === 0 ? "" : ex.price}
                onChange={(e) => updateField("extras", form.extras.map((x, i) => i === idx ? { ...x, price: parseFloat(e.target.value) || 0 } : x))}
                placeholder="0,00"
                className="pl-9"
                data-testid={`input-extra-price-${idx}`}
              />
            </div>
            <label className="flex items-center gap-2 rounded-md border px-3 py-2" data-testid={`label-extra-default-${idx}`}>
              <Switch
                checked={!!ex.defaultSelected}
                onCheckedChange={(v) => updateField("extras", form.extras.map((x, i) => i === idx ? { ...x, defaultSelected: v } : x))}
                data-testid={`switch-extra-default-${idx}`}
              />
              <span className="text-xs text-muted-foreground">Vem incluído</span>
            </label>
            <Button type="button" variant="ghost" size="icon" onClick={() => updateField("extras", form.extras.filter((_, i) => i !== idx))} data-testid={`button-remove-extra-${idx}`}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => updateField("extras", [...form.extras, { id: crypto.randomUUID(), name: "", price: 0, defaultSelected: false }])}
          data-testid="button-add-extra"
        >
          <Plus className="mr-1 h-3 w-3" /> Adicionar item
        </Button>
      </div>

      <Separator />
      <div className="space-y-3">
        <div>
          <Label className="text-base">Estoque</Label>
          <p className="text-xs text-muted-foreground">Coloque quantos você tem. A quantidade diminui sozinha a cada pedido e você é avisado quando estiver acabando. Deixe vazio se não quiser controlar este item.</p>
        </div>
        <div className="grid gap-4 rounded-md border bg-muted/30 p-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Quantidade em estoque</Label>
            <Input
              type="number"
              min="0"
              step="1"
              value={form.trackStock ? form.quantity : ""}
              placeholder="Ex: 20 — vazio = sem controle"
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") setForm((prev) => ({ ...prev, trackStock: false, quantity: 0 }));
                else setForm((prev) => ({ ...prev, trackStock: true, quantity: parseInt(v) || 0 }));
              }}
              data-testid="input-product-quantity"
            />
          </div>
          {form.trackStock && (
            <div className="space-y-2">
              <Label>Avisar quando faltar (mínimo)</Label>
              <Input type="number" min="0" step="1" value={form.lowStockThreshold} onChange={(e) => updateField("lowStockThreshold", parseInt(e.target.value) || 0)} data-testid="input-product-low-stock" />
            </div>
          )}
        </div>
      </div>

      <Separator />
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2"><Switch checked={form.inStock} onCheckedChange={(v) => updateField("inStock", v)} data-testid="switch-in-stock" /><Label>Disponível</Label></div>
        <div className="flex items-center gap-2"><Switch checked={form.isNew} onCheckedChange={(v) => updateField("isNew", v)} data-testid="switch-is-new" /><Label>Novidade</Label></div>
        <div className="flex items-center gap-2"><Switch checked={form.isSale} onCheckedChange={(v) => updateField("isSale", v)} data-testid="switch-is-sale" /><Label>Promoção</Label></div>
        <div className="flex items-center gap-2"><Switch checked={form.featured} onCheckedChange={(v) => updateField("featured", v)} data-testid="switch-featured" /><Label>Mais Pedido</Label></div>
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel-form">Cancelar</Button>
        <Button type="submit" disabled={isPending} className="gap-2" data-testid="button-save-product">
          <Save className="h-4 w-4" />
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

function OrdersTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState<string>("recebido");
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const copyAddress = async (addr: string) => {
    try {
      await navigator.clipboard.writeText(addr);
      toast({ title: "Endereço copiado!" });
    } catch {
      toast({ title: "Não foi possível copiar", variant: "destructive" });
    }
  };

  const { data: orders = [], isLoading, refetch } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } });
      return res.json();
    },
    refetchInterval: 8000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Falha ao atualizar status");
      return res.json();
    },
    onMutate: async ({ id, status }: { id: string; status: string }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/admin/orders"] });
      const previous = queryClient.getQueryData<Order[]>(["/api/admin/orders"]);
      queryClient.setQueryData<Order[]>(["/api/admin/orders"], (old) =>
        (old || []).map((o) => (o.id === id ? { ...o, status } : o)),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(["/api/admin/orders"], context.previous);
      toast({ title: "Erro ao atualizar status", variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
    },
  });

  const deliveryOrders = orders.filter((o) => o.orderType === "delivery");
  const filtered = filterStatus === "todos" ? deliveryOrders : deliveryOrders.filter((o) => o.status === filterStatus);

  const newOrdersCount = deliveryOrders.filter((o) => o.status === "recebido").length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            Delivery
            {newOrdersCount > 0 && (
              <Badge className="bg-red-500 text-white">{newOrdersCount} novos</Badge>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">Pedidos de delivery — os pedidos de mesa ficam na aba Mesas</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => refetch()} data-testid="button-refresh-orders">
          <RefreshCw className="h-4 w-4" /> Atualizar
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {["recebido", "preparando", "a_caminho", "entregue", "cancelado", "todos"].map((s) => (
          <Button key={s} variant={filterStatus === s ? "default" : "outline"} size="sm" onClick={() => setFilterStatus(s)} data-testid={`filter-order-${s}`}>
            {s === "todos" ? "Todos" : statusConfig[s]?.label || s}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <ShoppingBag className="mb-3 h-12 w-12 text-muted-foreground/30" />
            <p className="text-lg font-medium">Nenhum pedido encontrado</p>
            <p className="mt-1 text-sm text-muted-foreground">Os pedidos aparecerão aqui assim que forem feitos.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const st = statusConfig[order.status] || statusConfig.recebido;
            const StIcon = st.icon;
            return (
              <Card key={order.id} data-testid={`order-card-${order.id}`} onClick={() => setDetailOrder(order)} className={`cursor-pointer transition-colors hover-elevate ${order.status === "recebido" ? "border-yellow-400" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${st.color} text-white`}>
                      <StIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">#{order.id.slice(0, 8).toUpperCase()}</span>
                        <Badge className={`${st.color} text-white border-0 text-xs`}>{st.label}</Badge>
                        <Badge variant="outline" className="text-xs">
                          {order.orderType === "delivery" ? "🚴 Delivery" : order.orderType === "mesa" ? `🪑 Mesa ${order.tableNumber}` : "🏪 Balcão"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-medium break-words">{order.customerName}</p>
                      {order.customerPhone && order.customerPhone !== "Mesa" && (
                        <a href={`tel:${order.customerPhone}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" data-testid={`link-phone-${order.id}`}>
                          <Phone className="h-3 w-3 shrink-0" /> {order.customerPhone}
                        </a>
                      )}
                      {order.customerAddress && (
                        <div className="mt-1 flex items-start gap-1.5">
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.customerAddress)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex min-w-0 flex-1 items-start gap-1 text-xs text-primary hover:underline"
                            data-testid={`link-address-${order.id}`}
                          >
                            <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                            <span className="break-words">{order.customerAddress}</span>
                          </a>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); copyAddress(order.customerAddress!); }}
                            className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Copiar endereço"
                            aria-label="Copiar endereço"
                            data-testid={`button-copy-address-${order.id}`}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      {order.createdAt && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
                      <a href={`/pedido/${order.id}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-xs text-primary hover:underline">
                        Rastrear →
                      </a>
                    </div>
                  </div>

                  <div className="mt-3 rounded-md bg-muted/50 p-3">
                    <div className="space-y-2">
                      {(order.items as OrderItem[]).map((item, i) => (
                        <div key={i} className="text-sm">
                          <div className="flex items-start justify-between gap-2">
                            <span className="min-w-0 break-words font-medium">{item.quantity}x {item.name}</span>
                            <span className="shrink-0 text-muted-foreground">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                          {item.extras && item.extras.length > 0 && (
                            <p className="mt-0.5 break-words pl-4 text-xs text-muted-foreground">
                              {item.extras.map((ex) => (ex.price ? `${ex.name} (${formatPrice(ex.price)})` : `${ex.name} (grátis)`)).join(", ")}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    {order.notes && (
                      <p className="mt-2 break-words border-t pt-2 text-xs text-muted-foreground">Obs: {order.notes}</p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    {st.next && (
                      <Button size="sm" className="min-w-0 flex-1 gap-1 px-2" onClick={() => updateStatusMutation.mutate({ id: order.id, status: st.next! })} disabled={updateStatusMutation.isPending} data-testid={`button-advance-${order.id}`}>
                        <CheckCircle className="h-3 w-3 shrink-0" /> <span className="truncate">{st.nextLabel}</span>
                      </Button>
                    )}
                    {order.status !== "entregue" && order.status !== "cancelado" && (
                      <Button size="icon" variant="outline" className="shrink-0 text-destructive" title="Cancelar pedido" aria-label="Cancelar pedido" onClick={() => { if (window.confirm("Cancelar este pedido?")) updateStatusMutation.mutate({ id: order.id, status: "cancelado" }); }} data-testid={`button-cancel-${order.id}`}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                    <a href={buildWhatsAppLink(order.customerPhone, `Olá ${order.customerName}! Sobre o seu pedido #${order.id.slice(0, 8).toUpperCase()} na Café Encanto:`)} target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <Button size="icon" variant="outline" title="Enviar WhatsApp" aria-label="Enviar WhatsApp" data-testid={`button-whatsapp-order-${order.id}`}>
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!detailOrder} onOpenChange={(o) => { if (!o) setDetailOrder(null); }}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto" data-testid="dialog-order-detail">
          {detailOrder && (() => {
            const dSt = statusConfig[detailOrder.status] || statusConfig.recebido;
            const DStIcon = dSt.icon;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${dSt.color} text-white`}>
                      <DStIcon className="h-4 w-4" />
                    </span>
                    Pedido #{detailOrder.id.slice(0, 8).toUpperCase()}
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={`${dSt.color} text-white border-0 text-xs`}>{dSt.label}</Badge>
                    <Badge variant="outline" className="text-xs">
                      {detailOrder.orderType === "delivery" ? "🚴 Delivery" : detailOrder.orderType === "mesa" ? `🪑 Mesa ${detailOrder.tableNumber}` : "🏪 Balcão"}
                    </Badge>
                    {detailOrder.createdAt && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(detailOrder.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 rounded-md border p-3">
                    <p className="font-medium" data-testid="text-detail-name">{detailOrder.customerName}</p>
                    {detailOrder.customerPhone && detailOrder.customerPhone !== "Mesa" && (
                      <a href={`tel:${detailOrder.customerPhone}`} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" /> {detailOrder.customerPhone}
                      </a>
                    )}
                    {detailOrder.customerAddress && (
                      <div className="flex items-start gap-1.5">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(detailOrder.customerAddress)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-w-0 flex-1 items-start gap-1.5 text-primary hover:underline"
                        >
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span className="break-words">{detailOrder.customerAddress}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => copyAddress(detailOrder.customerAddress!)}
                          className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Copiar endereço"
                          aria-label="Copiar endereço"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    {detailOrder.paymentMethod && (
                      <p className="text-muted-foreground">Pagamento: <span className="font-medium text-foreground">{detailOrder.paymentMethod}</span></p>
                    )}
                  </div>

                  <div className="rounded-md border p-3">
                    <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Itens</p>
                    <div className="space-y-2">
                      {(detailOrder.items as OrderItem[]).map((item, i) => (
                        <div key={i}>
                          <div className="flex items-start justify-between gap-2">
                            <span className="min-w-0 break-words font-medium">{item.quantity}x {item.name}</span>
                            <span className="shrink-0 text-muted-foreground">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                          {item.extras && item.extras.length > 0 && (
                            <ul className="mt-0.5 space-y-0.5 pl-4 text-xs text-muted-foreground">
                              {item.extras.map((ex, j) => (
                                <li key={j} className="break-words">
                                  + {ex.name}{ex.price ? ` (${formatPrice(ex.price)})` : " (grátis)"}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t pt-2 font-semibold">
                      <span>Total</span>
                      <span data-testid="text-detail-total">{formatPrice(detailOrder.total)}</span>
                    </div>
                  </div>

                  {detailOrder.notes && (
                    <div className="rounded-md bg-muted/50 p-3 text-xs">
                      <span className="font-medium">Observações:</span> {detailOrder.notes}
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    {dSt.next && (
                      <Button className="w-full gap-1" onClick={() => { updateStatusMutation.mutate({ id: detailOrder.id, status: dSt.next! }); setDetailOrder(null); }} disabled={updateStatusMutation.isPending} data-testid="button-detail-advance">
                        <CheckCircle className="h-4 w-4" /> {dSt.nextLabel}
                      </Button>
                    )}
                    <div className="flex gap-2">
                      <a href={buildWhatsAppLink(detailOrder.customerPhone, `Olá ${detailOrder.customerName}! Sobre o seu pedido #${detailOrder.id.slice(0, 8).toUpperCase()} na Café Encanto:`)} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button variant="outline" className="w-full gap-1" data-testid="button-detail-whatsapp">
                          <MessageCircle className="h-4 w-4" /> WhatsApp
                        </Button>
                      </a>
                      {detailOrder.status !== "entregue" && detailOrder.status !== "cancelado" && (
                        <Button variant="outline" className="flex-1 gap-1 text-destructive" onClick={() => { if (window.confirm("Cancelar este pedido?")) { updateStatusMutation.mutate({ id: detailOrder.id, status: "cancelado" }); setDetailOrder(null); } }} data-testid="button-detail-cancel">
                          <X className="h-4 w-4" /> Cancelar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StockTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [onlyLow, setOnlyLow] = useState(false);
  const [search, setSearch] = useState("");
  const { pushEnabled, pushBusy, enablePush, disablePush, testPush } = usePush();

  const { data: products = [], isLoading } = useQuery<ProductWithExtras[]>({
    queryKey: ["/api/admin/products"],
    queryFn: async () => { const res = await apiRequest("GET", "/api/admin/products"); return res.json(); },
    enabled: !!token,
  });

  const stockMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}/stock`, body);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    },
    onError: () => toast({ title: "Erro ao atualizar estoque", variant: "destructive" }),
  });

  const isTracked = (p: ProductWithExtras) => p.quantity !== null && p.quantity !== undefined;
  const isLow = (p: ProductWithExtras) => isTracked(p) && (p.quantity as number) <= (p.lowStockThreshold ?? 0);
  const tracked = products.filter(isTracked);
  const lowCount = tracked.filter(isLow).length;

  const visible = products
    .filter((p) => (onlyLow ? isLow(p) : true))
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const at = isTracked(a) ? 0 : 1;
      const bt = isTracked(b) ? 0 : 1;
      if (at !== bt) return at - bt;
      const al = isLow(a) ? 0 : 1;
      const bl = isLow(b) ? 0 : 1;
      if (al !== bl) return al - bl;
      return a.name.localeCompare(b.name);
    });

  return (
    <div data-testid="stock-tab">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Estoque</h2>
          <p className="text-sm text-muted-foreground">Controle a quantidade de cada produto. A baixa é automática a cada pedido.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={pushEnabled ? "outline" : "default"}
            size="sm"
            className="gap-2"
            disabled={pushBusy}
            onClick={pushEnabled ? disablePush : enablePush}
            data-testid="button-toggle-push"
          >
            {pushBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : pushEnabled ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            {pushEnabled ? "Notificações ativas" : "Ativar notificações"}
          </Button>
          {pushEnabled && (
            <Button variant="outline" size="sm" className="gap-2" disabled={pushBusy} onClick={testPush} data-testid="button-test-push">
              <Bell className="h-4 w-4" /> Testar
            </Button>
          )}
        </div>
      </div>

      {lowCount > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive" data-testid="banner-low-stock">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{lowCount === 1 ? "1 produto está acabando ou esgotado." : `${lowCount} produtos estão acabando ou esgotados.`}</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar produto..." className="pl-9" data-testid="input-stock-search" />
        </div>
        <label className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
          <Switch checked={onlyLow} onCheckedChange={setOnlyLow} data-testid="switch-only-low" />
          Só acabando
        </label>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : visible.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground" data-testid="text-no-stock">Nenhum produto encontrado.</p>
      ) : (
        <div className="space-y-2">
          {visible.map((p) => {
            const tracked = isTracked(p);
            const low = isLow(p);
            const out = tracked && (p.quantity as number) <= 0;
            return (
              <Card key={p.id} className={`${low ? "border-destructive/60 bg-destructive/5" : ""}`} data-testid={`stock-row-${p.id}`}>
                <CardContent className="flex flex-wrap items-center gap-4 p-3">
                  <div className="min-w-[160px] flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium" data-testid={`text-stock-name-${p.id}`}>{p.name}</span>
                      {out ? (
                        <Badge variant="destructive" data-testid={`badge-stock-status-${p.id}`}>Esgotado</Badge>
                      ) : low ? (
                        <Badge variant="destructive" data-testid={`badge-stock-status-${p.id}`}>Acabando</Badge>
                      ) : tracked ? (
                        <Badge variant="secondary" data-testid={`badge-stock-status-${p.id}`}>Em estoque</Badge>
                      ) : null}
                    </div>
                    {tracked && (
                      <p className="text-xs text-muted-foreground">Avisar quando ≤ {p.lowStockThreshold}</p>
                    )}
                  </div>

                  {tracked ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={stockMutation.isPending || (p.quantity as number) <= 0} onClick={() => stockMutation.mutate({ id: p.id, body: { adjust: -1 } })} data-testid={`button-stock-minus-${p.id}`}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className={`w-10 text-center font-semibold ${low ? "text-destructive" : ""}`} data-testid={`text-stock-qty-${p.id}`}>{p.quantity}</span>
                        <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={stockMutation.isPending} onClick={() => stockMutation.mutate({ id: p.id, body: { adjust: 1 } })} data-testid={`button-stock-plus-${p.id}`}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-1">
                        <Input type="number" min="0" className="h-8 w-20" defaultValue={p.quantity as number} key={`set-${p.id}-${p.quantity}`} onBlur={(e) => { const v = parseInt(e.target.value); if (!isNaN(v) && v !== p.quantity) stockMutation.mutate({ id: p.id, body: { quantity: v } }); }} data-testid={`input-stock-set-${p.id}`} />
                        <span className="text-xs text-muted-foreground">definir</span>
                      </div>
                      <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" disabled={stockMutation.isPending} onClick={() => stockMutation.mutate({ id: p.id, body: { trackStock: false } })} data-testid={`button-stock-untrack-${p.id}`}>
                        Parar controle
                      </Button>
                    </>
                  ) : (
                    <Button type="button" variant="outline" size="sm" className="gap-2" disabled={stockMutation.isPending} onClick={() => stockMutation.mutate({ id: p.id, body: { quantity: 0, lowStockThreshold: 5 } })} data-testid={`button-stock-track-${p.id}`}>
                      <Boxes className="h-4 w-4" /> Controlar estoque
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "contacts" | "orders" | "tables" | "campaign" | "estoque">("orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [selectedContacts, setSelectedContacts] = useState<Set<number>>(new Set());
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactName, setNewContactName] = useState("");
  const [campaignText, setCampaignText] = useState("");
  const [campaignImageUrl, setCampaignImageUrl] = useState<string | null>(null);
  const [campaignImagePreview, setCampaignImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const savedToken = localStorage.getItem("admin-token");
    if (savedToken) {
      fetch("/api/admin/verify", { headers: { Authorization: `Bearer ${savedToken}` } })
        .then((res) => { if (res.ok) setToken(savedToken); else localStorage.removeItem("admin-token"); })
        .catch(() => localStorage.removeItem("admin-token"));
    }
  }, []);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/products"],
    queryFn: async () => { const res = await apiRequest("GET", "/api/admin/products"); return res.json(); },
    enabled: !!token,
  });

  const { data: allCategories = [] } = useQuery<Category[]>({ queryKey: ["/api/categories"] });

  const { data: allOrders = [] } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    enabled: !!token,
    queryFn: async () => { const res = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } }); if (!res.ok) throw new Error("orders"); return res.json(); },
    refetchInterval: 8000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const { data: waiterCalls = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/admin/waiter-calls"],
    enabled: !!token,
    queryFn: async () => { const res = await fetch("/api/admin/waiter-calls", { headers: { Authorization: `Bearer ${token}` } }); if (!res.ok) throw new Error("waiter-calls"); return res.json(); },
    refetchInterval: 8000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const pendingTables = useMemo(() => {
    const s = new Set<string>();
    for (const o of allOrders) {
      if (o.orderType === "mesa" && o.status === "recebido" && o.tableNumber) s.add(o.tableNumber);
    }
    return Array.from(s).sort((a, b) => Number(a) - Number(b));
  }, [allOrders]);

  const callingTables = useMemo(
    () => Object.keys(waiterCalls || {}).sort((a, b) => Number(a) - Number(b)),
    [waiterCalls],
  );

  const mesaAttentionCount = useMemo(() => {
    const tablesSet = new Set<string>([...pendingTables, ...callingTables]);
    return tablesSet.size;
  }, [pendingTables, callingTables]);

  useEffect(() => {
    const base = "Café Encanto — Admin";
    document.title = mesaAttentionCount > 0
      ? `(${mesaAttentionCount}) 🔔 Mesa chamando — Café Encanto`
      : base;
    return () => { document.title = base; };
  }, [mesaAttentionCount]);

  const { data: contacts = [], isLoading: contactsLoading, refetch: refetchContacts } = useQuery<WhatsappContact[]>({
    queryKey: ["/api/admin/whatsapp-contacts"],
    enabled: !!token && (activeTab === "contacts" || activeTab === "campaign"),
    queryFn: async () => { const res = await apiRequest("GET", "/api/admin/whatsapp-contacts"); return res.json(); },
    refetchInterval: 8000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0,
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: number) => { const res = await apiRequest("DELETE", `/api/admin/whatsapp-contacts/${id}`); return res.json(); },
    onSuccess: (_data, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/whatsapp-contacts"] });
      setSelectedContacts((prev) => { const next = new Set(prev); next.delete(deletedId); return next; });
      toast({ title: "Contato removido!" });
    },
    onError: () => toast({ title: "Erro ao remover contato", variant: "destructive" }),
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: { phone: string; name: string | null }) => { const res = await apiRequest("POST", "/api/admin/whatsapp-contacts", data); return res.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/whatsapp-contacts"] });
      setNewContactPhone(""); setNewContactName(""); setShowAddContact(false);
      toast({ title: "Contato adicionado!" });
    },
    onError: () => toast({ title: "Erro ao adicionar contato", variant: "destructive" }),
  });

  const [sendQueue, setSendQueue] = useState<{ phones: string[]; message: string; index: number } | null>(null);

  const openNextWhatsApp = (phones: string[], message: string, index: number) => {
    if (index >= phones.length) { setSendQueue(null); toast({ title: "Todas as mensagens foram enviadas!" }); return; }
    window.open(`https://wa.me/${phones[index]}?text=${message}`, "_blank");
    if (index + 1 >= phones.length) { setSendQueue(null); toast({ title: "Todas as mensagens foram enviadas!" }); }
    else setSendQueue({ phones, message, index: index + 1 });
  };

  const getSelectedPhones = () => contacts.filter((c) => selectedContacts.has(c.id)).map((c) => { const d = c.phone.replace(/\D/g, ""); return d.length <= 11 ? `55${d}` : d; });

  const handleCampaignImage = (file: File) => {
    if (!file.type.startsWith("image/")) { toast({ title: "Selecione um arquivo de imagem", variant: "destructive" }); return; }
    if (file.size > 10 * 1024 * 1024) { toast({ title: "Imagem muito grande (máx. 10MB)", variant: "destructive" }); return; }
    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest("POST", "/api/admin/upload", { image: reader.result });
        const data = await res.json();
        setCampaignImageUrl(data.url);
        setCampaignImagePreview(reader.result as string);
        toast({ title: "Imagem carregada!" });
      } catch {
        toast({ title: "Erro ao enviar imagem", variant: "destructive" });
      } finally {
        setUploadingImage(false);
      }
    };
    reader.onerror = () => { setUploadingImage(false); toast({ title: "Erro ao ler imagem", variant: "destructive" }); };
    reader.readAsDataURL(file);
  };

  const handleSendCampaign = () => {
    const phones = getSelectedPhones();
    if (phones.length === 0) { toast({ title: "Selecione pelo menos um contato", variant: "destructive" }); return; }
    if (!campaignText.trim() && !campaignImageUrl) { toast({ title: "Adicione um texto ou uma imagem", variant: "destructive" }); return; }
    const parts: string[] = [];
    if (campaignText.trim()) parts.push(campaignText.trim());
    if (campaignImageUrl) parts.push(`${window.location.origin}${campaignImageUrl}`);
    const message = encodeURIComponent(parts.join("\n\n"));
    openNextWhatsApp(phones, message, 0);
  };

  const handleSendCatalog = () => {
    const phones = getSelectedPhones();
    if (phones.length === 0) { toast({ title: "Selecione pelo menos um contato", variant: "destructive" }); return; }
    const message = encodeURIComponent(`Olá! Confira nosso cardápio completo:\n${window.location.origin}/produtos\n\nCafé Encanto - Itajaí, SC`);
    openNextWhatsApp(phones, message, 0);
  };

  const handleSendPromo = () => {
    const phones = getSelectedPhones();
    if (phones.length === 0) { toast({ title: "Selecione pelo menos um contato", variant: "destructive" }); return; }
    const message = encodeURIComponent(`Olá! Temos ofertas especiais para você!\nConfira nossas promoções:\n${window.location.origin}/promocoes\n\nAproveite! ☕ Café Encanto`);
    openNextWhatsApp(phones, message, 0);
  };

  const invalidateProducts = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
    queryClient.invalidateQueries({ queryKey: ["/api/products"] });
  };

  const createMutation = useMutation({
    mutationFn: async (data: ProductFormData) => { const res = await apiRequest("POST", "/api/admin/products", data); return res.json(); },
    onSuccess: () => { invalidateProducts(); setShowForm(false); toast({ title: "Produto criado com sucesso!" }); },
    onError: () => toast({ title: "Erro ao criar produto", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProductFormData }) => { const res = await apiRequest("PATCH", `/api/admin/products/${id}`, data); return res.json(); },
    onSuccess: () => { invalidateProducts(); setEditingProduct(null); setShowForm(false); toast({ title: "Produto atualizado!" }); },
    onError: () => toast({ title: "Erro ao atualizar produto", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const res = await apiRequest("DELETE", `/api/admin/products/${id}`); return res.json(); },
    onSuccess: () => { invalidateProducts(); toast({ title: "Produto removido!" }); },
    onError: () => toast({ title: "Erro ao remover produto", variant: "destructive" }),
  });

  const visibilityMutation = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => { const res = await apiRequest("PATCH", `/api/admin/products/${id}/visibility`, { hidden }); return res.json(); },
    onSuccess: (_data, variables) => { invalidateProducts(); toast({ title: variables.hidden ? "Item ocultado do cardápio" : "Item visível no cardápio" }); },
    onError: () => toast({ title: "Erro ao alterar visibilidade", variant: "destructive" }),
  });

  const handleLogout = async () => {
    if (token) await fetch("/api/admin/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    localStorage.removeItem("admin-token");
    setToken(null);
  };

  const categoryNames: Record<string, string> = allCategories.reduce(
    (acc, c) => { acc[c.id] = c.name; return acc; },
    { cafes: "Cafés", doces: "Doces", salgados: "Salgados", bebidas: "Bebidas" } as Record<string, string>,
  );

  const tabsRef = useRef<HTMLDivElement>(null);
  const tabDrag = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  const onTabsPointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tabsRef.current;
    if (!el) return;
    tabDrag.current = { down: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
  };
  const onTabsPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tabsRef.current;
    if (!el || !tabDrag.current.down) return;
    const dx = e.pageX - tabDrag.current.startX;
    if (Math.abs(dx) > 4) tabDrag.current.moved = true;
    el.scrollLeft = tabDrag.current.scrollLeft - dx;
  };
  const endTabsDrag = () => { tabDrag.current.down = false; };
  const onTabsClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tabDrag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      tabDrag.current.moved = false;
    }
  };

  if (!token) return <LoginForm onLogin={setToken} />;

  return (
    <div className="no-scrollbar h-screen overflow-y-auto bg-background" data-testid="admin-panel">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <Coffee className="h-6 w-6 text-primary" />
            <h1 className="font-serif text-xl font-semibold">Painel Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">{products.length} itens</Badge>
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-admin-view-store">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">Ver loja</span>
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-admin-logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div
          ref={tabsRef}
          onMouseDown={onTabsPointerDown}
          onMouseMove={onTabsPointerMove}
          onMouseUp={endTabsDrag}
          onMouseLeave={endTabsDrag}
          onClickCapture={onTabsClickCapture}
          className="no-scrollbar mx-auto flex max-w-7xl cursor-grab select-none gap-0 overflow-x-auto px-4 active:cursor-grabbing"
        >
          {[
            { key: "orders", label: "Delivery", icon: ShoppingBag },
            { key: "tables", label: "Mesas", icon: QrCode },
            { key: "products", label: "Cardápio", icon: Coffee },
            { key: "estoque", label: "Estoque", icon: Boxes },
            { key: "contacts", label: "Contatos", icon: MessageCircle },
            { key: "campaign", label: "Campanha", icon: Megaphone },
          ].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key as any)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              data-testid={`tab-${key}`}>
              <Icon className="h-4 w-4" />
              {label}
              {key === "tables" && mesaAttentionCount > 0 && (
                <span className="flex h-5 min-w-5 animate-pulse items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white" data-testid="badge-tables-attention">
                  {mesaAttentionCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4">
        {activeTab !== "tables" && pendingTables.length > 0 && (
          <button
            onClick={() => setActiveTab("tables")}
            className="mb-3 flex w-full items-center gap-2 rounded-md border border-red-500/50 bg-red-500/10 px-4 py-3 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-400"
            data-testid="banner-global-attention"
          >
            <Hand className="h-4 w-4 shrink-0" />
            <span>
              {pendingTables.length === 1
                ? `A mesa ${pendingTables[0]} precisa de atendimento!`
                : `${pendingTables.length} mesas precisam de atendimento!`}
            </span>
          </button>
        )}

        {activeTab !== "tables" && callingTables.length > 0 && (
          <button
            onClick={() => setActiveTab("tables")}
            className="mb-3 flex w-full items-center gap-2 rounded-md border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-left text-sm font-medium text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-400"
            data-testid="banner-global-calling"
          >
            <BellRing className="h-4 w-4 shrink-0" />
            <span>
              {callingTables.length === 1
                ? `A mesa ${callingTables[0]} está chamando o atendente!`
                : `As mesas ${callingTables.join(", ")} estão chamando o atendente!`}
            </span>
          </button>
        )}

        {activeTab === "orders" && token && <OrdersTab token={token} />}

        {activeTab === "estoque" && token && <StockTab token={token} />}

        {activeTab === "tables" && token && <TablesTab token={token} />}

        {activeTab === "contacts" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Contatos WhatsApp</h2>
                <p className="text-sm text-muted-foreground">Gerencie contatos e envie mensagens</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => refetchContacts()} className="gap-2" data-testid="button-refresh-contacts">
                  <RefreshCw className="h-4 w-4" /> Atualizar
                </Button>
                <Button onClick={() => setShowAddContact(!showAddContact)} className="gap-2" data-testid="button-add-contact">
                  <UserPlus className="h-4 w-4" /> Novo Contato
                </Button>
              </div>
            </div>

            {showAddContact && (
              <Card className="mb-4">
                <CardContent className="p-4">
                  <h3 className="mb-3 font-medium">Adicionar Contato</h3>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Label className="text-sm">WhatsApp *</Label>
                      <Input placeholder="(47) 99999-9999" value={newContactPhone} onChange={(e) => setNewContactPhone(e.target.value)} data-testid="input-new-contact-phone" />
                    </div>
                    <div className="flex-1">
                      <Label className="text-sm">Nome (opcional)</Label>
                      <Input placeholder="Nome do contato" value={newContactName} onChange={(e) => setNewContactName(e.target.value)} data-testid="input-new-contact-name" />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => { if (!newContactPhone.trim()) { toast({ title: "Informe o número", variant: "destructive" }); return; } createContactMutation.mutate({ phone: newContactPhone.trim(), name: newContactName.trim() || null }); }} disabled={createContactMutation.isPending} data-testid="button-save-contact">
                        <Save className="mr-1 h-4 w-4" /> Salvar
                      </Button>
                      <Button variant="outline" onClick={() => { setShowAddContact(false); setNewContactPhone(""); setNewContactName(""); }}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedContacts.size > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border bg-muted/50 p-3">
                <span className="text-sm font-medium">{selectedContacts.size} selecionado(s)</span>
                <Separator orientation="vertical" className="h-5" />
                <Button size="sm" variant="outline" className="gap-1" onClick={handleSendCatalog} disabled={!!sendQueue} data-testid="button-send-catalog"><Send className="h-3 w-3" /> Enviar Cardápio</Button>
                <Button size="sm" variant="outline" className="gap-1" onClick={handleSendPromo} disabled={!!sendQueue} data-testid="button-send-promo"><Percent className="h-3 w-3" /> Enviar Promoção</Button>
                <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={() => setSelectedContacts(new Set())} data-testid="button-clear-selection"><X className="h-3 w-3" /> Limpar</Button>
              </div>
            )}

            {sendQueue && sendQueue.index < sendQueue.phones.length && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-green-600/30 bg-green-600/5 p-3">
                <MessageCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Enviado {sendQueue.index} de {sendQueue.phones.length}</span>
                <Button size="sm" className="gap-1" onClick={() => openNextWhatsApp(sendQueue.phones, sendQueue.message, sendQueue.index)} data-testid="button-send-next"><Send className="h-3 w-3" /> Próximo contato</Button>
                <Button size="sm" variant="outline" onClick={() => setSendQueue(null)} data-testid="button-cancel-send">Cancelar</Button>
              </div>
            )}

            {contactsLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Card key={i}><CardContent className="flex items-center gap-4 p-4"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-1/4" /></div></CardContent></Card>)}</div>
            ) : contacts.length === 0 ? (
              <Card><CardContent className="flex flex-col items-center justify-center p-12 text-center"><MessageCircle className="mb-3 h-12 w-12 text-muted-foreground/30" /><p className="text-lg font-medium">Nenhum contato ainda</p></CardContent></Card>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-2 pb-1">
                  <button onClick={() => selectedContacts.size === contacts.length ? setSelectedContacts(new Set()) : setSelectedContacts(new Set(contacts.map(c => c.id)))} className="text-muted-foreground" data-testid="button-select-all-contacts">
                    {selectedContacts.size === contacts.length ? <CheckSquare className="h-5 w-5 text-primary" /> : <Square className="h-5 w-5" />}
                  </button>
                  <span className="text-xs text-muted-foreground">{selectedContacts.size === contacts.length ? "Desmarcar todos" : "Selecionar todos"}</span>
                </div>
                {contacts.map((contact) => (
                  <Card key={contact.id} data-testid={`contact-${contact.id}`}>
                    <CardContent className="flex items-center gap-3 p-4">
                      <button onClick={() => { setSelectedContacts((prev) => { const next = new Set(prev); if (next.has(contact.id)) next.delete(contact.id); else next.add(contact.id); return next; }); }} data-testid={`checkbox-contact-${contact.id}`}>
                        {selectedContacts.has(contact.id) ? <CheckSquare className="h-5 w-5 text-primary" /> : <Square className="h-5 w-5 text-muted-foreground" />}
                      </button>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600/10"><Phone className="h-5 w-5 text-green-600" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium" data-testid={`text-contact-phone-${contact.id}`}>{contact.phone}</p>
                        {contact.name && <p className="text-sm text-muted-foreground truncate">{contact.name}</p>}
                        {contact.createdAt && <p className="text-xs text-muted-foreground">{new Date(contact.createdAt).toLocaleDateString("pt-BR")}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <a href={`https://wa.me/${contact.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="gap-1" data-testid={`button-whatsapp-${contact.id}`}><MessageCircle className="h-3 w-3" /> Conversar</Button>
                        </a>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive" onClick={() => { if (window.confirm("Remover este contato?")) deleteContactMutation.mutate(contact.id); }} data-testid={`button-delete-contact-${contact.id}`}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "campaign" && (
          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Campanha WhatsApp</h2>
              <p className="text-sm text-muted-foreground">Envie uma imagem e/ou um texto para os contatos selecionados</p>
            </div>

            <div className="mb-4 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
              A imagem é enviada como um link com pré-visualização. O WhatsApp não permite anexar o arquivo automaticamente, então o cliente toca no link para ver a imagem.
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardContent className="space-y-3 p-4">
                  <h3 className="font-medium">Imagem</h3>
                  {campaignImagePreview ? (
                    <div className="space-y-2">
                      <img src={campaignImagePreview} alt="Prévia da campanha" className="max-h-64 w-full rounded-md object-contain bg-muted" data-testid="img-campaign-preview" />
                      <Button variant="outline" size="sm" className="gap-1 text-destructive" onClick={() => { setCampaignImageUrl(null); setCampaignImagePreview(null); }} data-testid="button-remove-campaign-image">
                        <X className="h-3 w-3" /> Remover imagem
                      </Button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed p-8 text-center text-muted-foreground hover:bg-muted/50" data-testid="label-upload-campaign-image">
                      {uploadingImage ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                      <span className="text-sm">{uploadingImage ? "Enviando..." : "Clique para enviar uma imagem"}</span>
                      <span className="text-xs">PNG, JPG, WEBP ou GIF (máx. 10MB)</span>
                      <input type="file" accept="image/*" className="hidden" disabled={uploadingImage} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCampaignImage(f); e.target.value = ""; }} data-testid="input-campaign-image" />
                    </label>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-3 p-4">
                  <h3 className="font-medium">Mensagem (opcional)</h3>
                  <Textarea rows={8} placeholder="Escreva a mensagem que será enviada junto com a imagem..." value={campaignText} onChange={(e) => setCampaignText(e.target.value)} data-testid="input-campaign-text" />
                </CardContent>
              </Card>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button className="gap-2" onClick={handleSendCampaign} disabled={!!sendQueue || uploadingImage} data-testid="button-send-campaign">
                <Send className="h-4 w-4" /> Enviar para {selectedContacts.size} selecionado(s)
              </Button>
              {selectedContacts.size > 0 && (
                <Button variant="outline" className="gap-1 text-destructive" onClick={() => setSelectedContacts(new Set())} data-testid="button-clear-campaign-selection"><X className="h-3 w-3" /> Limpar seleção</Button>
              )}
            </div>

            {sendQueue && sendQueue.index < sendQueue.phones.length && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md border border-green-600/30 bg-green-600/5 p-3">
                <MessageCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Enviado {sendQueue.index} de {sendQueue.phones.length}</span>
                <Button size="sm" className="gap-1" onClick={() => openNextWhatsApp(sendQueue.phones, sendQueue.message, sendQueue.index)} data-testid="button-campaign-send-next"><Send className="h-3 w-3" /> Próximo contato</Button>
                <Button size="sm" variant="outline" onClick={() => setSendQueue(null)} data-testid="button-campaign-cancel-send">Cancelar</Button>
              </div>
            )}

            <div className="mt-6">
              <h3 className="mb-2 font-medium">Selecione os contatos</h3>
              {contactsLoading ? (
                <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
              ) : contacts.length === 0 ? (
                <Card><CardContent className="flex flex-col items-center justify-center p-12 text-center"><MessageCircle className="mb-3 h-12 w-12 text-muted-foreground/30" /><p className="text-lg font-medium">Nenhum contato ainda</p><p className="text-sm text-muted-foreground">Os números aparecem aqui quando os clientes fazem pedidos.</p></CardContent></Card>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-2 pb-1">
                    <button onClick={() => selectedContacts.size === contacts.length ? setSelectedContacts(new Set()) : setSelectedContacts(new Set(contacts.map(c => c.id)))} className="text-muted-foreground" data-testid="button-campaign-select-all">
                      {selectedContacts.size === contacts.length ? <CheckSquare className="h-5 w-5 text-primary" /> : <Square className="h-5 w-5" />}
                    </button>
                    <span className="text-xs text-muted-foreground">{selectedContacts.size === contacts.length ? "Desmarcar todos" : "Selecionar todos"}</span>
                  </div>
                  {contacts.map((contact) => (
                    <Card key={contact.id} data-testid={`campaign-contact-${contact.id}`}>
                      <CardContent className="flex items-center gap-3 p-3">
                        <button onClick={() => { setSelectedContacts((prev) => { const next = new Set(prev); if (next.has(contact.id)) next.delete(contact.id); else next.add(contact.id); return next; }); }} data-testid={`campaign-checkbox-contact-${contact.id}`}>
                          {selectedContacts.has(contact.id) ? <CheckSquare className="h-5 w-5 text-primary" /> : <Square className="h-5 w-5 text-muted-foreground" />}
                        </button>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600/10"><Phone className="h-4 w-4 text-green-600" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">{contact.phone}</p>
                          {contact.name && <p className="text-sm text-muted-foreground truncate">{contact.name}</p>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Cardápio</h2>
                <p className="text-sm text-muted-foreground">Adicione, edite ou remova itens do cardápio</p>
              </div>
              <Button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="gap-2" data-testid="button-new-product">
                <Plus className="h-4 w-4" /> Novo Item
              </Button>
            </div>

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Buscar no cardápio..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" data-testid="input-admin-search" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "all", label: "Todos" },
                  ...(allCategories.length > 0
                    ? allCategories.map((c) => ({ value: c.id, label: c.name }))
                    : [{ value: "cafes", label: "Cafés" }, { value: "doces", label: "Doces" }, { value: "salgados", label: "Salgados" }, { value: "bebidas", label: "Bebidas" }]),
                  { value: "promo", label: "Promoções" },
                ].map((filter) => (
                  <Button key={filter.value} variant={filterCategory === filter.value ? "default" : "outline"} size="sm" onClick={() => setFilterCategory(filter.value)} data-testid={`filter-${filter.value}`}>
                    {filter.label}
                  </Button>
                ))}
              </div>
            </div>

            {(() => {
              const filtered = products.filter((p) => {
                const matchesSearch = searchQuery === "" || p.name.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesFilter = filterCategory === "all" || (filterCategory === "promo" ? p.isSale : p.category === filterCategory);
                return matchesSearch && matchesFilter;
              });

              return isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Card key={i}><CardContent className="p-4"><div className="flex gap-4"><Skeleton className="h-20 w-16 rounded-md" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /></div></div></CardContent></Card>)}</div>
              ) : filtered.length === 0 ? (
                <Card><CardContent className="flex flex-col items-center justify-center p-12 text-center"><Search className="mb-3 h-12 w-12 text-muted-foreground/30" /><p className="text-lg font-medium">Nenhum item encontrado</p></CardContent></Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((product) => (
                    <Card key={product.id} data-testid={`admin-product-${product.id}`} className={product.hidden ? "opacity-60" : ""}>
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className="h-20 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                          </div>
                          <div className="flex flex-1 flex-col">
                            <h3 className="font-medium line-clamp-1" data-testid={`text-admin-product-name-${product.id}`}>{product.name}</h3>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <Badge variant="secondary" className="text-xs">{categoryNames[product.category] || product.category}</Badge>
                              {product.isNew && <Badge className="bg-primary text-primary-foreground text-xs">Novo</Badge>}
                              {product.isSale && <Badge variant="destructive" className="text-xs">Promo</Badge>}
                              {product.featured && <Badge className="bg-amber-500 text-white text-xs">Mais Pedido</Badge>}
                              {!product.inStock && <Badge variant="outline" className="text-xs text-muted-foreground">Indisponível</Badge>}
                              {product.hidden && <Badge variant="outline" className="text-xs border-muted-foreground/40 text-muted-foreground" data-testid={`badge-hidden-${product.id}`}>Oculto</Badge>}
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="font-semibold text-sm">{formatPrice(product.price)}</span>
                              {product.originalPrice && <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => visibilityMutation.mutate({ id: product.id, hidden: !product.hidden })} disabled={visibilityMutation.isPending} className="gap-1" data-testid={`button-toggle-visibility-${product.id}`}>
                            {product.hidden ? <><Eye className="h-3 w-3" /> Mostrar</> : <><EyeOff className="h-3 w-3" /> Ocultar</>}
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { setEditingProduct(product); setShowForm(true); }} className="gap-1" data-testid={`button-edit-${product.id}`}>
                            <Pencil className="h-3 w-3" /> Editar
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { if (window.confirm(`Remover "${product.name}"?`)) deleteMutation.mutate(product.id); }} className="gap-1 text-destructive" data-testid={`button-delete-${product.id}`}>
                            <Trash2 className="h-3 w-3" /> Remover
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              );
            })()}
          </>
        )}
      </main>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">{editingProduct ? "Editar Item" : "Novo Item"}</DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editingProduct || undefined}
            onSave={(data) => { if (editingProduct) updateMutation.mutate({ id: editingProduct.id, data }); else createMutation.mutate(data); }}
            onCancel={() => { setShowForm(false); setEditingProduct(null); }}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
