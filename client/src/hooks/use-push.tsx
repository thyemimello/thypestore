import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export function usePush() {
  const { toast } = useToast();
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  const supported =
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator &&
    typeof window !== "undefined" &&
    "PushManager" in window &&
    typeof Notification !== "undefined";

  const inIframe = typeof window !== "undefined" && window.self !== window.top;

  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setPushEnabled(!!sub))
      .catch(() => {});
  }, [supported]);

  const openInNewTab = () => window.open(window.location.href, "_blank");

  const enablePush = async () => {
    if (!supported) {
      toast({ title: "Seu navegador não suporta notificações", variant: "destructive" });
      return;
    }
    if (inIframe) {
      toast({
        title: "Abra o app em uma aba",
        description: "Aqui na pré-visualização o navegador bloqueia as notificações. Toque para abrir em uma nova aba e ative por lá.",
      });
      openInNewTab();
      return;
    }
    if (Notification.permission === "denied") {
      toast({
        title: "Notificações bloqueadas",
        description: "Você negou as notificações para este site. Reative no cadeado ao lado do endereço (Configurações do site → Notificações → Permitir) e tente de novo.",
        variant: "destructive",
      });
      return;
    }
    setPushBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast({
          title: "Permissão negada",
          description: "Para receber os avisos você precisa permitir as notificações do site.",
          variant: "destructive",
        });
        return;
      }
      const keyRes = await fetch("/api/push/vapid-public-key");
      const { publicKey } = await keyRes.json();
      if (!publicKey) {
        toast({ title: "Notificações indisponíveis no momento", variant: "destructive" });
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      await apiRequest("POST", "/api/push/subscribe", { subscription: sub });
      setPushEnabled(true);
      toast({ title: "Notificações ativadas!", description: "Você será avisado mesmo com o app fechado ou em outra aba." });
    } catch {
      toast({ title: "Erro ao ativar notificações", variant: "destructive" });
    } finally {
      setPushBusy(false);
    }
  };

  const disablePush = async () => {
    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await apiRequest("POST", "/api/push/unsubscribe", { endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      setPushEnabled(false);
      toast({ title: "Notificações desativadas" });
    } catch {
      toast({ title: "Erro ao desativar notificações", variant: "destructive" });
    } finally {
      setPushBusy(false);
    }
  };

  const testPush = async () => {
    if (!pushEnabled) {
      toast({ title: "Ative as notificações primeiro", variant: "destructive" });
      return;
    }
    setPushBusy(true);
    try {
      const res = await apiRequest("POST", "/api/push/test", {});
      const data = await res.json().catch(() => ({ sent: 0 }));
      if (data.sent > 0) {
        toast({
          title: "Teste enviado!",
          description: `A notificação foi enviada para ${data.sent} dispositivo(s). Deve aparecer em instantes — inclusive no computador.`,
        });
      } else {
        toast({
          title: "Nenhum dispositivo recebeu",
          description: "As notificações parecem ativas aqui, mas o servidor não tem nenhum dispositivo cadastrado. Desative e ative as notificações de novo e teste outra vez.",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "Erro ao enviar teste", variant: "destructive" });
    } finally {
      setPushBusy(false);
    }
  };

  return { pushEnabled, pushBusy, supported, inIframe, enablePush, disablePush, testPush };
}
