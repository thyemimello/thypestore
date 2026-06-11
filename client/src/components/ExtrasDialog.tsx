import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { extrasTotal } from "@/lib/cart";
import type { Product, ProductExtra } from "@shared/schema";

function formatPrice(price: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price);
}

interface ExtrasPickerProps {
  extras: ProductExtra[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function ExtrasPicker({ extras, selectedIds, onToggle }: ExtrasPickerProps) {
  return (
    <div className="space-y-2">
      {extras.map((extra) => {
        const checked = selectedIds.includes(extra.id);
        return (
          <label
            key={extra.id}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-md border p-3 hover:bg-muted/50"
            data-testid={`extra-option-${extra.id}`}
          >
            <div className="flex items-center gap-3">
              <Checkbox checked={checked} onCheckedChange={() => onToggle(extra.id)} data-testid={`checkbox-extra-${extra.id}`} />
              <span className="text-sm font-medium">{extra.name}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {extra.price > 0 ? `+ ${formatPrice(extra.price)}` : "Grátis"}
            </span>
          </label>
        );
      })}
    </div>
  );
}

interface ExtrasDialogProps {
  product: Product & { extras?: ProductExtra[] };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (selected: ProductExtra[]) => void;
}

export function ExtrasDialog({ product, open, onOpenChange, onConfirm }: ExtrasDialogProps) {
  const extras = product.extras || [];
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (open) setSelectedIds(extras.filter((e) => e.defaultSelected).map((e) => e.id));
  }, [open]);

  const toggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedExtras = extras.filter((e) => selectedIds.includes(e.id));
  const unitPrice = product.price + extrasTotal(selectedExtras);

  const handleConfirm = () => {
    onConfirm(selectedExtras);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm" data-testid="dialog-extras">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">{product.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Marque o que deseja. Itens já marcados vêm inclusos — desmarque para tirar.</p>
          <ExtrasPicker extras={extras} selectedIds={selectedIds} onToggle={toggle} />
          <Button className="w-full" size="lg" onClick={handleConfirm} data-testid="button-confirm-extras">
            Adicionar — {formatPrice(unitPrice)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
