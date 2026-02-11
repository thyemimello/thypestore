import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Category } from "@shared/schema";

interface ProductFiltersProps {
  selectedCategory: string | null;
  priceRange: [number, number];
  promoOnly: boolean;
  onCategoryChange: (category: string | null) => void;
  onPriceChange: (range: [number, number]) => void;
  onPromoChange: (promo: boolean) => void;
  onClearFilters: () => void;
}

export function ProductFilters({
  selectedCategory,
  priceRange,
  promoOnly,
  onCategoryChange,
  onPriceChange,
  onPromoChange,
  onClearFilters,
}: ProductFiltersProps) {
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const hasActiveFilters =
    selectedCategory ||
    priceRange[0] > 0 ||
    priceRange[1] < 1000 ||
    promoOnly;

  const FilterContent = () => (
    <div className="space-y-6" data-testid="filters-content">
      {hasActiveFilters && (
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={onClearFilters}
          data-testid="button-clear-filters"
        >
          <X className="h-4 w-4" />
          Limpar Filtros
        </Button>
      )}

      <div className="flex items-center gap-2 py-2">
        <Checkbox
          id="promo-filter"
          checked={promoOnly}
          onCheckedChange={(v) => onPromoChange(!!v)}
          data-testid="checkbox-promo-only"
        />
        <Label htmlFor="promo-filter" className="text-sm cursor-pointer font-medium">
          Somente Promocoes
        </Label>
      </div>

      <Collapsible
        open={openSections.category}
        onOpenChange={(open) => setOpenSections({ ...openSections, category: open })}
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-medium" data-testid="trigger-categories">
          Categorias
          <ChevronDown className={`h-4 w-4 transition-transform ${openSections.category ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="space-y-2">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                <Checkbox
                  id={`cat-${cat.id}`}
                  checked={selectedCategory === cat.slug}
                  onCheckedChange={() =>
                    onCategoryChange(selectedCategory === cat.slug ? null : cat.slug)
                  }
                  data-testid={`checkbox-category-${cat.slug}`}
                />
                <Label htmlFor={`cat-${cat.id}`} className="text-sm cursor-pointer">
                  {cat.name}
                </Label>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible
        open={openSections.price}
        onOpenChange={(open) => setOpenSections({ ...openSections, price: open })}
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-medium" data-testid="trigger-price">
          Preco
          <ChevronDown className={`h-4 w-4 transition-transform ${openSections.price ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4">
          <Slider
            min={0}
            max={500}
            step={10}
            value={priceRange}
            onValueChange={(value) => onPriceChange(value as [number, number])}
            className="mb-4"
            data-testid="slider-price"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span data-testid="text-price-min">R$ {priceRange[0]}</span>
            <span data-testid="text-price-max">R$ {priceRange[1]}</span>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block w-64 flex-shrink-0" data-testid="filters-desktop">
        <div className="sticky top-24">
          <h2 className="mb-4 font-semibold">Filtros</h2>
          <FilterContent />
        </div>
      </div>

      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2" data-testid="button-open-filters">
              <Filter className="h-4 w-4" />
              Filtros
              {hasActiveFilters && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px]" data-testid="filters-mobile-sheet">
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
