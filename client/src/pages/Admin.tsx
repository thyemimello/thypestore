import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, LogOut, Wine, Save, X, Eye, EyeOff, Phone, MessageCircle, Search, UserPlus, Send, CheckSquare, Square, Percent } from "lucide-react";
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
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Product, WhatsappContact } from "@shared/schema";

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
}

const emptyForm: ProductFormData = {
  name: "",
  description: "",
  price: 0,
  originalPrice: null,
  category: "tintos",
  subcategory: "",
  volume: "750ml",
  region: "",
  grape: "",
  country: "",
  images: [""],
  inStock: true,
  isNew: false,
  isSale: false,
};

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
            <Wine className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-serif text-2xl">Painel Administrativo</CardTitle>
          <p className="text-sm text-muted-foreground">Itamar Vinhos</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
                data-testid="input-admin-username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha"
                  required
                  data-testid="input-admin-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            {error && (
              <p className="text-sm text-destructive" data-testid="text-login-error">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading} data-testid="button-admin-login">
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ProductForm({
  product,
  onSave,
  onCancel,
  isPending,
}: {
  product?: Product;
  onSave: (data: ProductFormData) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<ProductFormData>(
    product
      ? {
          name: product.name,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice,
          category: product.category,
          subcategory: product.subcategory || "",
          volume: product.volume || "750ml",
          region: product.region || "",
          grape: product.grape || "",
          country: product.country || "",
          images: product.images.length > 0 ? product.images : [""],
          inStock: product.inStock ?? true,
          isNew: product.isNew ?? false,
          isSale: product.isSale ?? false,
        }
      : emptyForm
  );

  const updateField = (field: keyof ProductFormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      images: form.images.filter((img) => img.trim() !== ""),
    };
    if (data.images.length === 0) {
      data.images = ["https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80"];
    }
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="form-name">Nome do Produto</Label>
          <Input
            id="form-name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
            data-testid="input-product-name"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="form-description">Descricao</Label>
          <Textarea
            id="form-description"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={3}
            required
            data-testid="input-product-description"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-price">Preco (R$)</Label>
          <Input
            id="form-price"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => updateField("price", parseFloat(e.target.value) || 0)}
            required
            data-testid="input-product-price"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-original-price">Preco Original (R$)</Label>
          <Input
            id="form-original-price"
            type="number"
            step="0.01"
            value={form.originalPrice || ""}
            onChange={(e) =>
              updateField("originalPrice", e.target.value ? parseFloat(e.target.value) : null)
            }
            placeholder="Deixe vazio se nao tiver desconto"
            data-testid="input-product-original-price"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-category">Categoria</Label>
          <Select value={form.category} onValueChange={(v) => updateField("category", v)}>
            <SelectTrigger data-testid="select-product-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tintos">Vinhos Tintos</SelectItem>
              <SelectItem value="brancos">Vinhos Brancos e Rosé</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-volume">Volume</Label>
          <Input
            id="form-volume"
            value={form.volume}
            onChange={(e) => updateField("volume", e.target.value)}
            data-testid="input-product-volume"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-grape">Uva</Label>
          <Input
            id="form-grape"
            value={form.grape}
            onChange={(e) => updateField("grape", e.target.value)}
            data-testid="input-product-grape"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-region">Regiao</Label>
          <Input
            id="form-region"
            value={form.region}
            onChange={(e) => updateField("region", e.target.value)}
            data-testid="input-product-region"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-country">Pais</Label>
          <Input
            id="form-country"
            value={form.country}
            onChange={(e) => updateField("country", e.target.value)}
            data-testid="input-product-country"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-subcategory">Subcategoria</Label>
          <Input
            id="form-subcategory"
            value={form.subcategory}
            onChange={(e) => updateField("subcategory", e.target.value)}
            data-testid="input-product-subcategory"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label>URL da Imagem</Label>
          {form.images.map((img, idx) => (
            <div key={idx} className="flex gap-2">
              <Input
                value={img}
                onChange={(e) => {
                  const newImages = [...form.images];
                  newImages[idx] = e.target.value;
                  updateField("images", newImages);
                }}
                placeholder="https://..."
                data-testid={`input-product-image-${idx}`}
              />
              {form.images.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const newImages = form.images.filter((_, i) => i !== idx);
                    updateField("images", newImages);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => updateField("images", [...form.images, ""])}
            data-testid="button-add-image"
          >
            <Plus className="mr-1 h-3 w-3" /> Adicionar Imagem
          </Button>
        </div>
      </div>

      <Separator />

      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <Switch
            checked={form.inStock}
            onCheckedChange={(v) => updateField("inStock", v)}
            data-testid="switch-in-stock"
          />
          <Label>Em Estoque</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={form.isNew}
            onCheckedChange={(v) => updateField("isNew", v)}
            data-testid="switch-is-new"
          />
          <Label>Novidade</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={form.isSale}
            onCheckedChange={(v) => updateField("isSale", v)}
            data-testid="switch-is-sale"
          />
          <Label>Promocao</Label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel-form">
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending} className="gap-2" data-testid="button-save-product">
          <Save className="h-4 w-4" />
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "contacts">("products");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [selectedContacts, setSelectedContacts] = useState<Set<number>>(new Set());
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactName, setNewContactName] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const savedToken = localStorage.getItem("admin-token");
    if (savedToken) {
      fetch("/api/admin/verify", {
        headers: { Authorization: `Bearer ${savedToken}` },
      })
        .then((res) => {
          if (res.ok) setToken(savedToken);
          else localStorage.removeItem("admin-token");
        })
        .catch(() => localStorage.removeItem("admin-token"));
    }
  }, []);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: !!token,
  });

  const { data: contacts = [], isLoading: contactsLoading } = useQuery<WhatsappContact[]>({
    queryKey: ["/api/admin/whatsapp-contacts"],
    enabled: !!token && activeTab === "contacts",
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/whatsapp-contacts");
      return res.json();
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/whatsapp-contacts/${id}`);
      return res.json();
    },
    onSuccess: (_data, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/whatsapp-contacts"] });
      setSelectedContacts((prev) => { const next = new Set(prev); next.delete(deletedId); return next; });
      toast({ title: "Contato removido!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover contato", variant: "destructive" });
    },
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: { phone: string; name: string | null }) => {
      const res = await apiRequest("POST", "/api/admin/whatsapp-contacts", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/whatsapp-contacts"] });
      setNewContactPhone("");
      setNewContactName("");
      setShowAddContact(false);
      toast({ title: "Contato adicionado!" });
    },
    onError: () => {
      toast({ title: "Erro ao adicionar contato", variant: "destructive" });
    },
  });

  const toggleContactSelection = (id: number) => {
    setSelectedContacts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllContacts = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.id)));
    }
  };

  const getSelectedPhones = () => {
    return contacts.filter((c) => selectedContacts.has(c.id)).map((c) => c.phone.replace(/\D/g, ""));
  };

  const [sendQueue, setSendQueue] = useState<{ phones: string[]; message: string; index: number } | null>(null);

  const openNextWhatsApp = (phones: string[], message: string, index: number) => {
    if (index >= phones.length) {
      setSendQueue(null);
      toast({ title: "Todas as mensagens foram enviadas!" });
      return;
    }
    window.open(`https://wa.me/${phones[index]}?text=${message}`, "_blank");
    if (index + 1 >= phones.length) {
      setSendQueue(null);
      toast({ title: "Todas as mensagens foram enviadas!" });
    } else {
      setSendQueue({ phones, message, index: index + 1 });
    }
  };

  const handleSendCatalog = () => {
    const phones = getSelectedPhones();
    if (phones.length === 0) {
      toast({ title: "Selecione pelo menos um contato", variant: "destructive" });
      return;
    }
    const siteUrl = window.location.origin;
    const message = encodeURIComponent(
      `Ola! Confira nosso catalogo completo de vinhos argentinos:\n${siteUrl}/produtos\n\nItamar Vinhos - Os melhores vinhos argentinos em Itajai!`
    );
    openNextWhatsApp(phones, message, 0);
  };

  const handleSendPromo = () => {
    const phones = getSelectedPhones();
    if (phones.length === 0) {
      toast({ title: "Selecione pelo menos um contato", variant: "destructive" });
      return;
    }
    const siteUrl = window.location.origin;
    const message = encodeURIComponent(
      `Ola! Temos promocoes especiais para voce!\nConfira nossos vinhos com desconto:\n${siteUrl}/promocoes\n\nAproveite, por tempo limitado!\nItamar Vinhos`
    );
    openNextWhatsApp(phones, message, 0);
  };

  const handleAddContact = () => {
    if (!newContactPhone.trim()) {
      toast({ title: "Informe o numero do WhatsApp", variant: "destructive" });
      return;
    }
    createContactMutation.mutate({
      phone: newContactPhone.trim(),
      name: newContactName.trim() || null,
    });
  };

  const createMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const res = await apiRequest("POST", "/api/admin/products", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setShowForm(false);
      toast({ title: "Produto criado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao criar produto", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProductFormData }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setEditingProduct(null);
      setShowForm(false);
      toast({ title: "Produto atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar produto", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/admin/products/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Produto removido com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover produto", variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    if (token) {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    localStorage.removeItem("admin-token");
    setToken(null);
  };

  const handleSave = (data: ProductFormData) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDelete = (product: Product) => {
    if (window.confirm(`Tem certeza que deseja remover "${product.name}"?`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const handleNewProduct = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  if (!token) {
    return <LoginForm onLogin={setToken} />;
  }

  const categoryNames: Record<string, string> = {
    tintos: "Tintos",
    brancos: "Brancos e Rosé",
  };

  return (
    <div className="min-h-screen bg-background" data-testid="admin-panel">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <Wine className="h-6 w-6 text-primary" />
            <h1 className="font-serif text-xl font-semibold">Painel Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{products.length} produtos</Badge>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-admin-logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-0 px-4">
          <button
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "products"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-products"
          >
            <Wine className="h-4 w-4" />
            Produtos
          </button>
          <button
            onClick={() => setActiveTab("contacts")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "contacts"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-contacts"
          >
            <MessageCircle className="h-4 w-4" />
            Contatos WhatsApp
            {contacts.length > 0 && (
              <Badge variant="secondary" className="text-xs">{contacts.length}</Badge>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4">
        {activeTab === "contacts" ? (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Contatos WhatsApp</h2>
                <p className="text-sm text-muted-foreground">Gerencie contatos e envie mensagens via WhatsApp</p>
              </div>
              <Button onClick={() => setShowAddContact(!showAddContact)} className="gap-2" data-testid="button-add-contact">
                <UserPlus className="h-4 w-4" />
                Novo Contato
              </Button>
            </div>

            {showAddContact && (
              <Card className="mb-4">
                <CardContent className="p-4">
                  <h3 className="mb-3 font-medium">Adicionar Contato</h3>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Label htmlFor="contact-phone" className="text-sm">WhatsApp *</Label>
                      <Input
                        id="contact-phone"
                        placeholder="(47) 99999-9999"
                        value={newContactPhone}
                        onChange={(e) => setNewContactPhone(e.target.value)}
                        data-testid="input-new-contact-phone"
                      />
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="contact-name" className="text-sm">Nome (opcional)</Label>
                      <Input
                        id="contact-name"
                        placeholder="Nome do contato"
                        value={newContactName}
                        onChange={(e) => setNewContactName(e.target.value)}
                        data-testid="input-new-contact-name"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAddContact}
                        disabled={createContactMutation.isPending}
                        data-testid="button-save-contact"
                      >
                        <Save className="mr-1 h-4 w-4" />
                        Salvar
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
                <Button size="sm" variant="outline" className="gap-1" onClick={handleSendCatalog} disabled={!!sendQueue} data-testid="button-send-catalog">
                  <Send className="h-3 w-3" />
                  Enviar Catalogo
                </Button>
                <Button size="sm" variant="outline" className="gap-1" onClick={handleSendPromo} disabled={!!sendQueue} data-testid="button-send-promo">
                  <Percent className="h-3 w-3" />
                  Enviar Promocao
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={() => setSelectedContacts(new Set())} data-testid="button-clear-selection">
                  <X className="h-3 w-3" />
                  Limpar
                </Button>
              </div>
            )}

            {sendQueue && sendQueue.index < sendQueue.phones.length && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-green-600/30 bg-green-600/5 p-3">
                <MessageCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">
                  Enviado {sendQueue.index} de {sendQueue.phones.length}
                </span>
                <Button
                  size="sm"
                  className="gap-1"
                  onClick={() => openNextWhatsApp(sendQueue.phones, sendQueue.message, sendQueue.index)}
                  data-testid="button-send-next"
                >
                  <Send className="h-3 w-3" />
                  Proximo contato
                </Button>
                <Button size="sm" variant="outline" onClick={() => setSendQueue(null)} data-testid="button-cancel-send">
                  Cancelar
                </Button>
              </div>
            )}

            {contactsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="flex items-center gap-4 p-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/4" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : contacts.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                  <MessageCircle className="mb-3 h-12 w-12 text-muted-foreground/30" />
                  <p className="text-lg font-medium">Nenhum contato ainda</p>
                  <p className="mt-1 text-sm text-muted-foreground">Adicione contatos manualmente ou espere alguem deixar o WhatsApp no site.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-2 pb-1">
                  <button onClick={toggleAllContacts} className="text-muted-foreground" data-testid="button-select-all-contacts">
                    {selectedContacts.size === contacts.length ? (
                      <CheckSquare className="h-5 w-5 text-primary" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <span className="text-xs text-muted-foreground">
                    {selectedContacts.size === contacts.length ? "Desmarcar todos" : "Selecionar todos"}
                  </span>
                </div>
                {contacts.map((contact) => (
                  <Card key={contact.id} data-testid={`contact-${contact.id}`}>
                    <CardContent className="flex items-center gap-3 p-4">
                      <button onClick={() => toggleContactSelection(contact.id)} data-testid={`checkbox-contact-${contact.id}`}>
                        {selectedContacts.has(contact.id) ? (
                          <CheckSquare className="h-5 w-5 text-primary" />
                        ) : (
                          <Square className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600/10">
                        <Phone className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium" data-testid={`text-contact-phone-${contact.id}`}>
                          {contact.phone}
                        </p>
                        {contact.name && (
                          <p className="text-sm text-muted-foreground truncate" data-testid={`text-contact-name-${contact.id}`}>
                            {contact.name}
                          </p>
                        )}
                        {contact.createdAt && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(contact.createdAt).toLocaleDateString("pt-BR", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`https://wa.me/${contact.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="outline" size="sm" className="gap-1" data-testid={`button-whatsapp-${contact.id}`}>
                            <MessageCircle className="h-3 w-3" /> Conversar
                          </Button>
                        </a>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-destructive"
                          onClick={() => {
                            if (window.confirm("Remover este contato?")) {
                              deleteContactMutation.mutate(contact.id);
                            }
                          }}
                          data-testid={`button-delete-contact-${contact.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Gerenciar Produtos</h2>
            <p className="text-sm text-muted-foreground">Adicione, edite ou remova vinhos do catalogo</p>
          </div>
          <Button onClick={handleNewProduct} className="gap-2" data-testid="button-new-product">
            <Plus className="h-4 w-4" />
            Novo Produto
          </Button>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar vinho por nome..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-admin-search"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "all", label: "Todos" },
              { value: "tintos", label: "Tintos" },
              { value: "brancos", label: "Brancos e Rosé" },
              { value: "promo", label: "Promoções" },
            ].map((filter) => (
              <Button
                key={filter.value}
                variant={filterCategory === filter.value ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterCategory(filter.value)}
                data-testid={`filter-${filter.value}`}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {(() => {
          const filtered = products.filter((p) => {
            const matchesSearch = searchQuery === "" || p.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter =
              filterCategory === "all" ||
              (filterCategory === "promo" ? p.isSale : p.category === filterCategory);
            return matchesSearch && matchesFilter;
          });

          return isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Skeleton className="h-20 w-16 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <Search className="mb-3 h-12 w-12 text-muted-foreground/30" />
              <p className="text-lg font-medium">Nenhum vinho encontrado</p>
              <p className="mt-1 text-sm text-muted-foreground">Tente buscar com outro nome ou limpe os filtros.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <Card key={product.id} data-testid={`admin-product-${product.id}`}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="h-20 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <h3 className="font-medium line-clamp-1" data-testid={`text-admin-product-name-${product.id}`}>
                        {product.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {categoryNames[product.category] || product.category}
                        </Badge>
                        {product.isNew && <Badge className="bg-primary text-primary-foreground text-xs">Novo</Badge>}
                        {product.isSale && <Badge variant="destructive" className="text-xs">Promo</Badge>}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-semibold text-sm">{formatPrice(product.price)}</span>
                        {product.originalPrice && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(product)}
                      className="gap-1"
                      data-testid={`button-edit-${product.id}`}
                    >
                      <Pencil className="h-3 w-3" /> Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(product)}
                      className="gap-1 text-destructive"
                      data-testid={`button-delete-${product.id}`}
                    >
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
            <DialogTitle className="font-serif text-xl">
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editingProduct || undefined}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingProduct(null);
            }}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
