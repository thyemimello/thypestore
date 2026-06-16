import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { Plus, Trash2, Save, X, Download, Table2, ExternalLink, LayoutGrid, QrCode as QrIcon, Bell, BellOff, BellRing, Volume2, Clock, CheckCircle, ChefHat, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { usePush } from "@/hooks/use-push";
import { queryClient } from "@/lib/queryClient";
import type { Table, Order, OrderItem } from "@shared/schema";

function tableUrl(number: string) {
  return `${window.location.origin}/mesa/${encodeURIComponent(number)}`;
}

function formatPrice(price: number) {
  return `R$ ${price.toFixed(2).replace(".", ",")}`;
}

const ACTIVE_STATUSES = ["recebido", "preparando", "pronto"];

type TableState = "livre" | "chamando" | "atendimento" | "pronto";

function tableStateFromOrders(orders: Order[]): { state: TableState; activeOrders: Order[] } {
  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  if (activeOrders.length === 0) return { state: "livre", activeOrders };
  if (activeOrders.some((o) => o.status === "recebido")) return { state: "chamando", activeOrders };
  if (activeOrders.some((o) => o.status === "pronto")) return { state: "pronto", activeOrders };
  return { state: "atendimento", activeOrders };
}

const stateStyles: Record<TableState, { label: string; top: string; chair: string; badge: string }> = {
  livre: {
    label: "Livre",
    top: "border-border bg-muted/40 text-muted-foreground",
    chair: "bg-muted-foreground/30",
    badge: "bg-muted text-muted-foreground",
  },
  chamando: {
    label: "Pedido novo!",
    top: "border-red-600 bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40",
    chair: "bg-red-500",
    badge: "bg-white text-red-600",
  },
  atendimento: {
    label: "Em preparo",
    top: "border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300",
    chair: "bg-blue-500/60",
    badge: "bg-blue-500 text-white",
  },
  pronto: {
    label: "Pronto p/ servir",
    top: "border-green-500 bg-green-500/15 text-green-700 dark:text-green-300",
    chair: "bg-green-500/60",
    badge: "bg-green-500 text-white",
  },
};

function TableShape({
  number,
  name,
  topClass,
  chairClass,
  calling,
}: {
  number: string;
  name?: string | null;
  topClass: string;
  chairClass: string;
  calling: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center">
      {calling && (
        <span className="absolute -right-2 -top-2 z-10 flex h-6 w-6 animate-bounce items-center justify-center rounded-full bg-amber-500 text-white shadow-md">
          <BellRing className="h-3.5 w-3.5" />
        </span>
      )}
      <div className="flex gap-2">
        <span className={`h-2.5 w-7 rounded-t-md ${chairClass}`} />
        <span className={`h-2.5 w-7 rounded-t-md ${chairClass}`} />
      </div>
      <div className="my-1 flex items-stretch gap-1">
        <span className={`my-1 w-2.5 rounded-l-md ${chairClass}`} />
        <div
          className={`flex min-w-[5rem] flex-col items-center justify-center rounded-lg border-2 px-4 py-3 ${topClass} ${calling ? "ring-2 ring-amber-500 ring-offset-1" : ""}`}
        >
          <span className="text-2xl font-bold leading-none">{number}</span>
          {name && <span className="mt-0.5 max-w-[5.5rem] truncate text-[11px] opacity-80">{name}</span>}
        </div>
        <span className={`my-1 w-2.5 rounded-r-md ${chairClass}`} />
      </div>
      <div className="flex gap-2">
        <span className={`h-2.5 w-7 rounded-b-md ${chairClass}`} />
        <span className={`h-2.5 w-7 rounded-b-md ${chairClass}`} />
      </div>
    </div>
  );
}

function useAlarm() {
  const ctxRef = useRef<AudioContext | null>(null);

  const ensure = useCallback(() => {
    if (!ctxRef.current) {
      const Ctx = (window.AudioContext || (window as any).webkitAudioContext);
      if (!Ctx) return null;
      ctxRef.current = new Ctx();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const play = useCallback(() => {
    const ctx = ensure();
    if (!ctx) return;
    const beep = (start: number, freq: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.35, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      o.start(start);
      o.stop(start + 0.36);
    };
    const t = ctx.currentTime;
    beep(t, 880);
    beep(t + 0.45, 1175);
  }, [ensure]);

  useEffect(() => {
    return () => {
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  return { ensure, play };
}

function OrderTimer({ createdAt }: { createdAt: Date | string | null }) {
  const [, force] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => force((n) => n + 1), 30000);
    return () => clearInterval(iv);
  }, []);
  if (!createdAt) return null;
  const mins = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Clock className="h-3 w-3" /> há {mins} min
    </span>
  );
}

function TableFloorPanel({ token, tables }: { token: string; tables: Table[] }) {
  const { toast } = useToast();
  const { ensure, play } = useAlarm();
  const { pushEnabled, pushBusy, enablePush, disablePush, testPush } = usePush();
  const [soundOn, setSoundOn] = useState(() => {
    try { return localStorage.getItem("mesa-alarm-muted") !== "1"; } catch { return true; }
  });
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const knownPendingRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    const unlock = () => { try { ensure(); } catch {} };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [ensure]);

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Erro ao carregar pedidos");
      return res.json();
    },
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const { data: waiterCalls = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/admin/waiter-calls"],
    queryFn: async () => {
      const res = await fetch("/api/admin/waiter-calls", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Erro ao carregar chamados");
      return res.json();
    },
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const callTableNumbers = useMemo(() => Object.keys(waiterCalls), [waiterCalls]);
  const hasCall = useCallback((n: string) => Object.prototype.hasOwnProperty.call(waiterCalls, n), [waiterCalls]);

  const clearCallMutation = useMutation({
    mutationFn: async (number: string) => {
      const res = await fetch(`/api/admin/waiter-calls/${encodeURIComponent(number)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Falha ao limpar chamado");
      return res.json();
    },
    onMutate: async (number: string) => {
      await queryClient.cancelQueries({ queryKey: ["/api/admin/waiter-calls"] });
      const previous = queryClient.getQueryData<Record<string, number>>(["/api/admin/waiter-calls"]);
      queryClient.setQueryData<Record<string, number>>(["/api/admin/waiter-calls"], (old) => {
        const next = { ...(old || {}) };
        delete next[number];
        return next;
      });
      return { previous };
    },
    onError: (_e, _v, context: any) => {
      if (context?.previous) queryClient.setQueryData(["/api/admin/waiter-calls"], context.previous);
      toast({ title: "Erro ao limpar chamado", variant: "destructive" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/waiter-calls"] }),
  });

  const ordersByTable = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const o of orders) {
      if (o.orderType !== "mesa" || !o.tableNumber) continue;
      const list = map.get(o.tableNumber) || [];
      list.push(o);
      map.set(o.tableNumber, list);
    }
    return map;
  }, [orders]);

  const attentionIds = useMemo(() => {
    const ids = orders
      .filter((o) => o.orderType === "mesa" && o.status === "recebido")
      .map((o) => `o:${o.id}`);
    callTableNumbers.forEach((n) => ids.push(`c:${n}`));
    return ids;
  }, [orders, callTableNumbers]);

  useEffect(() => {
    const current = new Set(attentionIds);
    if (!initializedRef.current) {
      knownPendingRef.current = current;
      initializedRef.current = true;
      return;
    }
    let hasNew = false;
    current.forEach((id) => {
      if (!knownPendingRef.current.has(id)) hasNew = true;
    });
    knownPendingRef.current = current;
    if (hasNew && soundOn) {
      play();
      try { navigator.vibrate?.([400, 150, 400, 150, 400]); } catch {}
    }
  }, [attentionIds, soundOn, play]);

  useEffect(() => {
    if (!soundOn || attentionIds.length === 0) return;
    const iv = setInterval(() => {
      play();
      try { navigator.vibrate?.([300, 150, 300]); } catch {}
    }, 15000);
    return () => clearInterval(iv);
  }, [soundOn, attentionIds, play]);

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
    onError: (_e, _v, context: any) => {
      if (context?.previous) queryClient.setQueryData(["/api/admin/orders"], context.previous);
      toast({ title: "Erro ao atualizar status", variant: "destructive" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] }),
  });

  const toggleSound = () => {
    if (!soundOn) {
      ensure();
      play();
      setSoundOn(true);
      try { localStorage.removeItem("mesa-alarm-muted"); } catch {}
      toast({ title: "Som do alarme ligado" });
    } else {
      setSoundOn(false);
      try { localStorage.setItem("mesa-alarm-muted", "1"); } catch {}
      toast({ title: "Som do alarme silenciado" });
    }
  };

  const callingCount = useMemo(() => {
    let c = 0;
    tables.forEach((t) => {
      if (tableStateFromOrders(ordersByTable.get(t.number) || []).state === "chamando") c++;
    });
    return c;
  }, [tables, ordersByTable]);

  const selected = selectedTable ? tables.find((t) => t.number === selectedTable) : null;
  const selectedOrders = selectedTable ? tableStateFromOrders(ordersByTable.get(selectedTable) || []).activeOrders : [];

  if (tables.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-12 text-center">
          <Table2 className="mb-3 h-12 w-12 text-muted-foreground/30" />
          <p className="text-lg font-medium">Nenhuma mesa configurada</p>
          <p className="mt-1 text-sm text-muted-foreground">Crie uma mesa na aba "QR Codes" para começar a monitorar.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {(["livre", "chamando", "atendimento", "pronto"] as TableState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={`inline-block h-3 w-3 rounded-full ${stateStyles[s].badge}`} />
              {stateStyles[s].label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={soundOn ? "outline" : "default"}
            size="sm"
            className="gap-2"
            onClick={toggleSound}
            data-testid="button-toggle-alarm"
          >
            {soundOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            {soundOn ? "Som ligado — silenciar" : "Som silenciado — ligar"}
          </Button>
          <Button
            variant={pushEnabled ? "outline" : "default"}
            size="sm"
            className="gap-2"
            disabled={pushBusy}
            onClick={pushEnabled ? disablePush : enablePush}
            data-testid="button-toggle-push-tables"
          >
            {pushEnabled ? <BellOff className="h-4 w-4" /> : <BellRing className="h-4 w-4" />}
            {pushEnabled ? "Notificações ativas" : "Ativar notificações"}
          </Button>
          {pushEnabled && (
            <Button variant="outline" size="sm" className="gap-2" disabled={pushBusy} onClick={testPush} data-testid="button-test-push-tables">
              <BellRing className="h-4 w-4" /> Testar
            </Button>
          )}
        </div>
      </div>

      {!soundOn && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400" data-testid="banner-enable-alarm">
          <Volume2 className="h-4 w-4 shrink-0" />
          <span>O som do alarme está silenciado. Toque em "Som silenciado — ligar" para voltar a ouvir o aviso quando um novo pedido chegar numa mesa.</span>
        </div>
      )}

      {callingCount > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400" data-testid="banner-calling">
          <Hand className="h-4 w-4 shrink-0" />
          <span>{callingCount} {callingCount === 1 ? "mesa precisa" : "mesas precisam"} de atendimento!</span>
        </div>
      )}

      {callTableNumbers.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-amber-500/60 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-700 dark:text-amber-400" data-testid="banner-waiter-call">
          <BellRing className="h-4 w-4 shrink-0" />
          <span>
            {callTableNumbers.length === 1
              ? `A mesa ${callTableNumbers[0]} está chamando o atendente!`
              : `${callTableNumbers.length} mesas estão chamando o atendente!`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {tables.map((table) => {
          const { state, activeOrders } = tableStateFromOrders(ordersByTable.get(table.number) || []);
          const style = stateStyles[state];
          const calling = hasCall(table.number);
          const total = activeOrders.reduce((sum, o) => sum + o.total, 0);
          return (
            <button
              key={table.id}
              onClick={() => setSelectedTable(table.number)}
              className="flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-center transition-transform hover:scale-[1.04]"
              data-testid={`tile-table-${table.id}`}
            >
              <TableShape
                number={table.number}
                name={table.name}
                topClass={style.top}
                chairClass={style.chair}
                calling={calling}
              />
              <span
                className={`mt-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${calling ? "bg-amber-500 text-white" : style.badge}`}
                data-testid={`status-table-${table.id}`}
              >
                {calling ? "Chamando garçom" : style.label}
              </span>
              {activeOrders.length > 0 && (
                <span className="text-[11px] font-medium text-muted-foreground">{formatPrice(total)}</span>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={!!selectedTable} onOpenChange={(open) => !open && setSelectedTable(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto" data-testid="dialog-table-orders">
          <DialogHeader>
            <DialogTitle>Mesa {selected?.number}{selected?.name ? ` — ${selected.name}` : ""}</DialogTitle>
            <DialogDescription>
              {selectedOrders.length === 0 ? "Sem pedidos ativos no momento." : "Acompanhe e atenda os pedidos desta mesa."}
            </DialogDescription>
          </DialogHeader>

          {selectedTable && hasCall(selectedTable) && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-amber-500/60 bg-amber-500/10 px-3 py-2.5 text-sm font-medium text-amber-700 dark:text-amber-400" data-testid="dialog-waiter-call">
              <span className="flex items-center gap-2">
                <BellRing className="h-4 w-4 shrink-0" />
                Cliente chamou o atendente
              </span>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 border-amber-500/60"
                onClick={() => clearCallMutation.mutate(selectedTable)}
                disabled={clearCallMutation.isPending}
                data-testid="button-clear-waiter-call"
              >
                <CheckCircle className="h-3.5 w-3.5" /> Marcar como atendido
              </Button>
            </div>
          )}

          {selectedOrders.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">Mesa livre. Nenhum pedido para atender.</div>
          ) : (
            <div className="space-y-3">
              {selectedOrders.map((order) => {
                const st = tableStateFromOrders([order]).state;
                return (
                  <div key={order.id} className="rounded-lg border p-3" data-testid={`dialog-order-${order.id}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">#{order.id.slice(0, 8).toUpperCase()}</span>
                        <Badge className={`${stateStyles[st].badge} border-0 text-xs`}>{stateStyles[st].label}</Badge>
                      </div>
                      <OrderTimer createdAt={order.createdAt} />
                    </div>
                    <div className="space-y-1">
                      {(order.items as OrderItem[]).map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>{item.quantity}x {item.name}</span>
                          <span className="text-muted-foreground">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    {order.notes && <p className="mt-2 border-t pt-2 text-xs text-muted-foreground">Obs: {order.notes}</p>}
                    <div className="mt-2 flex justify-between border-t pt-2 text-sm font-semibold">
                      <span>Total</span>
                      <span>{formatPrice(order.total)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {order.status === "recebido" && (
                        <Button size="sm" className="gap-1" onClick={() => updateStatusMutation.mutate({ id: order.id, status: "preparando" })} disabled={updateStatusMutation.isPending} data-testid={`button-attend-${order.id}`}>
                          <ChefHat className="h-3.5 w-3.5" /> Atender / Iniciar preparo
                        </Button>
                      )}
                      {order.status === "preparando" && (
                        <Button size="sm" className="gap-1" onClick={() => updateStatusMutation.mutate({ id: order.id, status: "pronto" })} disabled={updateStatusMutation.isPending} data-testid={`button-ready-${order.id}`}>
                          <CheckCircle className="h-3.5 w-3.5" /> Pronto para servir
                        </Button>
                      )}
                      {order.status === "pronto" && (
                        <Button size="sm" className="gap-1" onClick={() => updateStatusMutation.mutate({ id: order.id, status: "entregue" })} disabled={updateStatusMutation.isPending} data-testid={`button-deliver-${order.id}`}>
                          <CheckCircle className="h-3.5 w-3.5" /> Entregue / Fechar
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={() => { if (window.confirm("Cancelar este pedido?")) updateStatusMutation.mutate({ id: order.id, status: "cancelado" }); }} data-testid={`button-cancel-order-${order.id}`}>
                        <X className="h-3.5 w-3.5" /> Cancelar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TableQrCard({ table, onDelete, deleting }: { table: Table; onDelete: () => void; deleting: boolean }) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const { toast } = useToast();
  const url = tableUrl(table.number);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 400, margin: 2, errorCorrectionLevel: "H" })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [url]);

  const handleDownloadPdf = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(url, { width: 600, margin: 1, errorCorrectionLevel: "H" });
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const qrSize = 110;
      const qrX = (pageWidth - qrSize) / 2;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(30);
      doc.text("Cafe Encanto", pageWidth / 2, 35, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(16);
      doc.text("Aponte a camera para o cardapio digital", pageWidth / 2, 48, { align: "center" });

      doc.addImage(dataUrl, "PNG", qrX, 60, qrSize, qrSize);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(40);
      doc.text(`Mesa ${table.number}`, pageWidth / 2, 190, { align: "center" });

      if (table.name) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(18);
        doc.text(table.name, pageWidth / 2, 202, { align: "center" });
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.setTextColor(120);
      doc.text("Faca seu pedido direto pelo celular", pageWidth / 2, 220, { align: "center" });

      doc.save(`mesa-${table.number}-qrcode.pdf`);
    } catch {
      toast({ title: "Erro ao gerar PDF", variant: "destructive" });
    }
  };

  return (
    <Card data-testid={`table-card-${table.id}`}>
      <CardContent className="flex flex-col items-center p-4 text-center">
        <div className="mb-3 flex w-full items-start justify-between">
          <div className="text-left">
            <p className="text-lg font-semibold" data-testid={`text-table-number-${table.id}`}>Mesa {table.number}</p>
            {table.name && <p className="text-sm text-muted-foreground">{table.name}</p>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            onClick={onDelete}
            disabled={deleting}
            data-testid={`button-delete-table-${table.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="mb-3 flex h-44 w-44 items-center justify-center rounded-lg border bg-white p-2">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR Code Mesa ${table.number}`} className="h-full w-full" data-testid={`img-qr-${table.id}`} />
          ) : (
            <Skeleton className="h-full w-full" />
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <Button className="w-full gap-2" onClick={handleDownloadPdf} data-testid={`button-download-pdf-${table.id}`}>
            <Download className="h-4 w-4" /> Baixar PDF
          </Button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="w-full">
            <Button variant="outline" className="w-full gap-2" data-testid={`button-open-table-${table.id}`}>
              <ExternalLink className="h-4 w-4" /> Abrir comanda
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export function TablesTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [view, setView] = useState<"panel" | "qr">("panel");
  const [showAdd, setShowAdd] = useState(false);
  const [newNumber, setNewNumber] = useState("");
  const [newName, setNewName] = useState("");

  const { data: tables = [], isLoading } = useQuery<Table[]>({
    queryKey: ["/api/admin/tables"],
    queryFn: async () => {
      const res = await fetch("/api/admin/tables", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Erro ao carregar mesas");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { number: string; name: string | null }) => {
      const res = await fetch("/api/admin/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao criar mesa");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      setNewNumber("");
      setNewName("");
      setShowAdd(false);
      toast({ title: "Mesa criada!" });
    },
    onError: (err: Error) => toast({ title: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/tables/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao remover mesa");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      toast({ title: "Mesa removida!" });
    },
    onError: () => toast({ title: "Erro ao remover mesa", variant: "destructive" }),
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Mesas</h2>
          <p className="text-sm text-muted-foreground">
            {view === "panel"
              ? "Acompanhe as mesas em tempo real. Pedido novo acende a mesa em vermelho e toca o alarme."
              : "Gere o QR Code de cada mesa e exporte em PDF para imprimir."}
          </p>
        </div>
        {view === "qr" && (
          <Button onClick={() => setShowAdd(!showAdd)} className="gap-2" data-testid="button-add-table">
            <Plus className="h-4 w-4" /> Nova Mesa
          </Button>
        )}
      </div>

      <div className="mb-5 inline-flex rounded-lg border bg-muted/40 p-1">
        <button
          onClick={() => setView("panel")}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${view === "panel" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          data-testid="subtab-panel"
        >
          <LayoutGrid className="h-4 w-4" /> Painel de Mesas
        </button>
        <button
          onClick={() => setView("qr")}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${view === "qr" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          data-testid="subtab-qr"
        >
          <QrIcon className="h-4 w-4" /> QR Codes
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-lg" />)}
        </div>
      ) : view === "panel" ? (
        <TableFloorPanel token={token} tables={tables} />
      ) : (
        <>
          {showAdd && (
            <Card className="mb-4">
              <CardContent className="p-4">
                <h3 className="mb-3 font-medium">Adicionar Mesa</h3>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <Label className="text-sm">Número / Identificação *</Label>
                    <Input
                      placeholder="Ex: 1, 12, Varanda 3"
                      value={newNumber}
                      onChange={(e) => setNewNumber(e.target.value)}
                      data-testid="input-new-table-number"
                    />
                  </div>
                  <div className="flex-1">
                    <Label className="text-sm">Apelido (opcional)</Label>
                    <Input
                      placeholder="Ex: Área externa"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      data-testid="input-new-table-name"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        if (!newNumber.trim()) {
                          toast({ title: "Informe o número da mesa", variant: "destructive" });
                          return;
                        }
                        createMutation.mutate({ number: newNumber.trim(), name: newName.trim() || null });
                      }}
                      disabled={createMutation.isPending}
                      data-testid="button-save-table"
                    >
                      <Save className="mr-1 h-4 w-4" /> Salvar
                    </Button>
                    <Button variant="outline" onClick={() => { setShowAdd(false); setNewNumber(""); setNewName(""); }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {tables.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                <Table2 className="mb-3 h-12 w-12 text-muted-foreground/30" />
                <p className="text-lg font-medium">Nenhuma mesa configurada</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Crie uma mesa para gerar o QR Code que os clientes vão escanear.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map((table) => (
                <TableQrCard
                  key={table.id}
                  table={table}
                  deleting={deleteMutation.isPending}
                  onDelete={() => { if (window.confirm(`Remover a Mesa ${table.number}?`)) deleteMutation.mutate(table.id); }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
