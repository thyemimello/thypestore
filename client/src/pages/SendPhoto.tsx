import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Coffee, Upload, Loader2, CheckCircle, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function SendPhoto() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const [lastPreview, setLastPreview] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/upload-session/${id}`)
      .then((r) => r.json())
      .then((d) => setValid(!!d.valid))
      .catch(() => setValid(false))
      .finally(() => setChecking(false));
  }, [id]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) { toast({ title: "Selecione uma imagem", variant: "destructive" }); return; }
    if (file.size > 10 * 1024 * 1024) { toast({ title: "Imagem muito grande (máx. 10MB)", variant: "destructive" }); return; }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch(`/api/upload-session/${id}/image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: reader.result }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Erro");
        }
        setLastPreview(reader.result as string);
        setSentCount((c) => c + 1);
        toast({ title: "Foto enviada com sucesso!" });
      } catch (e: any) {
        toast({ title: e.message || "Erro ao enviar foto", variant: "destructive" });
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => { setUploading(false); toast({ title: "Erro ao ler imagem", variant: "destructive" }); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-6 flex items-center gap-2 text-primary">
        <Coffee className="h-7 w-7" />
        <span className="text-xl font-bold">Café Encanto</span>
      </div>

      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          {checking ? (
            <div className="flex flex-col items-center gap-3 py-8 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p>Carregando...</p>
            </div>
          ) : !valid ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-lg font-medium">Link expirado</p>
              <p className="text-sm text-muted-foreground">Gere um novo QR Code no painel de administração e tente de novo.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <h1 className="text-lg font-semibold">Enviar foto do produto</h1>
              <p className="text-sm text-muted-foreground">Tire uma foto agora ou escolha uma da galeria. Ela aparece automaticamente no computador.</p>

              {sentCount > 0 && (
                <div className="flex items-center gap-2 rounded-md bg-green-500/10 px-3 py-2 text-sm text-green-600 dark:text-green-400" data-testid="text-sent-count">
                  <CheckCircle className="h-4 w-4" /> {sentCount} foto(s) enviada(s)
                </div>
              )}

              {lastPreview && <img src={lastPreview} alt="Última foto enviada" className="h-40 w-40 rounded-md border object-cover" data-testid="img-last-preview" />}

              <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6 text-center text-muted-foreground hover:bg-muted/50" data-testid="label-camera">
                {uploading ? <Loader2 className="h-7 w-7 animate-spin" /> : <Camera className="h-7 w-7" />}
                <span className="text-sm font-medium">{uploading ? "Enviando..." : "Tirar foto"}</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} data-testid="input-camera" />
              </label>

              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border bg-background p-3 text-sm hover:bg-muted/50" data-testid="label-gallery">
                <Upload className="h-4 w-4" />
                <span>Escolher da galeria</span>
                <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} data-testid="input-gallery" />
              </label>

              {sentCount > 0 && <p className="text-xs text-muted-foreground">Pode enviar mais fotos se quiser. Quando terminar, é só fechar esta página.</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
