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
  selectedSizes: string[];
  selectedColors: string[];
  priceRange: [number, number];
  onCategoryChange: (category: string | null) => void;
  onSizeChange: (sizes: string[]) => void;
  onColorChange: (colors: string[]) => void;
  onPriceChange: (range: [number, number]) => void;
  onClearFilters: () => void;
}

const sizes = ["PP", "P", "M", "G", "GG", "36", "38", "40", "42", "44"];
const colors = ["Preto", "Branco", "Rosa", "Azul", "Bege", "Champagne", "Vinho", "Caramelo"];

export function ProductFilters({
  selectedCategory,
  selectedSizes,
  selectedColors,
  priceRange,
  onCategoryChange,
  onSizeChange,
  onColorChange,
  onPriceChange,
  onClearFilters,
}: ProductFiltersProps) {
  const [openSections, setOpenSections] = useState({
    category: true,
    size: true,
    color: true,
    price: true,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      onSizeChange(selectedSizes.filter((s) => s !== size));
    } else {
      onSizeChange([...selectedSizes, size]);
    }
  };

  const toggleColor = (color: string) => {
    if (selectedColors.includes(color)) {
      onColorChange(selectedColors.filter((c) => c !== color));
    } else {
      onColorChange([...selectedColors, color]);
    }
  };

  const hasActiveFilters =
    selectedCategory ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    priceRange[0] > 0 ||
    priceRange[1] < 1000;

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
        open={openSections.size}
        onOpenChange={(open) => setOpenSections({ ...openSections, size: open })}
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-medium" data-testid="trigger-sizes">
          Tamanhos
          <ChevronDown className={`h-4 w-4 transition-transform ${openSections.size ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Button
                key={size}
                size="sm"
                variant={selectedSizes.includes(size) ? "default" : "outline"}
                onClick={() => toggleSize(size)}
                data-testid={`button-filter-size-${size}`}
              >
                {size}
              </Button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible
        open={openSections.color}
        onOpenChange={(open) => setOpenSections({ ...openSections, color: open })}
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-medium" data-testid="trigger-colors">
          Cores
          <ChevronDown className={`h-4 w-4 transition-transform ${openSections.color ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="space-y-2">
            {colors.map((color) => (
              <div key={color} className="flex items-center gap-2">
                <Checkbox
                  id={`color-${color}`}
                  checked={selectedColors.includes(color)}
                  onCheckedChange={() => toggleColor(color)}
                  data-testid={`checkbox-color-${color.toLowerCase()}`}
                />
                <Label htmlFor={`color-${color}`} className="flex items-center gap-2 text-sm cursor-pointer">
                  <span
                    className="h-4 w-4 rounded-full border"
                    style={{
                      backgroundColor:
                        color === "Preto"
                          ? "#1a1a1a"
                          : color === "Branco"
                          ? "#ffffff"
                          : color === "Rosa"
                          ? "#f9a8d4"
                          : color === "Azul"
                          ? "#60a5fa"
                          : color === "Bege"
                          ? "#d4a574"
                          : color === "Champagne"
                          ? "#f7e7ce"
                          : color === "Vinho"
                          ? "#722f37"
                          : color === "Caramelo"
                          ? "#c68e17"
                          : "#e5e5e5",
                    }}
                  />
                  {color}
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
          Preço
          <ChevronDown className={`h-4 w-4 transition-transform ${openSections.price ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4">
          <Slider
            min={0}
            max={1000}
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
