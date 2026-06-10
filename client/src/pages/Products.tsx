import { useState, useMemo, useEffect } from "react";
import { useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Grid3X3, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { ProductFilters } from "@/components/ProductFilters";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import type { Product, Category } from "@shared/schema";

type SortOption = "popular" | "newest" | "price-asc" | "price-desc" | "name";

function ProductSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-[4/5] w-full rounded-md" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
    </div>
  );
}

export default function Products({ forcePromo }: { forcePromo?: boolean }) {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const categoryFromUrl = params.get("categoria");
  const showPromos = params.get("promocoes") === "true" || !!forcePromo;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(categoryFromUrl);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [promoOnly, setPromoOnly] = useState(showPromos);
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const chipScrollRef = useDragScroll<HTMLDivElement>();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: orderCounts = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/products/popular"],
  });

  useEffect(() => {
    setSelectedCategory(categoryFromUrl);
  }, [categoryFromUrl]);

  useEffect(() => {
    setPromoOnly(showPromos);
  }, [showPromos]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (promoOnly) {
      result = result.filter((p) => p.isSale);
    }

    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }

    result = result.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        result.sort((a, b) => {
          const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case "popular":
      default:
        result.sort((a, b) => {
          const countA = orderCounts[a.id] || 0;
          const countB = orderCounts[b.id] || 0;
          if (countB !== countA) return countB - countA;
          const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          return dateB - dateA;
        });
    }

    return result;
  }, [products, selectedCategory, priceRange, sortBy, promoOnly, orderCounts]);

  const clearFilters = () => {
    setSelectedCategory(null);
    setPriceRange([0, 500]);
    setPromoOnly(false);
    setSortBy("popular");
  };

  const categoryTitle = promoOnly
    ? "Promoções"
    : selectedCategory
      ? categories.find((c) => c.slug === selectedCategory)?.name || "Cardápio"
      : "Mais Pedidos";

  return (
    <main className="min-h-screen pb-8" data-testid="page-products">
      <div className="sticky top-16 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
        <div ref={chipScrollRef} className="no-scrollbar flex cursor-grab gap-2 overflow-x-auto px-4 py-3 select-none">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(null);
              setPromoOnly(false);
              setSortBy("popular");
            }}
            aria-pressed={!selectedCategory && !promoOnly}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors active:scale-95 ${
              !selectedCategory && !promoOnly
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground"
            }`}
            data-testid="chip-category-all"
          >
            Mais pedidos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(selectedCategory === cat.slug ? null : cat.slug);
                setPromoOnly(false);
              }}
              aria-pressed={selectedCategory === cat.slug}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors active:scale-95 ${
                selectedCategory === cat.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
              data-testid={`chip-category-${cat.slug}`}
            >
              {cat.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPromoOnly(true);
              setSelectedCategory(null);
            }}
            aria-pressed={promoOnly}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors active:scale-95 ${
              promoOnly
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground"
            }`}
            data-testid="chip-category-promo"
          >
            Ofertas
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8">
        <div className="mb-8">
          <h1 className="font-serif text-2xl font-semibold sm:text-3xl md:text-4xl" data-testid="text-page-title">
            {categoryTitle}
          </h1>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          <ProductFilters
            selectedCategory={selectedCategory}
            priceRange={priceRange}
            promoOnly={promoOnly}
            onCategoryChange={setSelectedCategory}
            onPriceChange={setPriceRange}
            onPromoChange={setPromoOnly}
            onClearFilters={clearFilters}
          />

          <div className="flex-1">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 ml-auto">
                <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                  <SelectTrigger className="w-[180px]" data-testid="select-sort">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Mais pedidos</SelectItem>
                    <SelectItem value="newest">Mais recentes</SelectItem>
                    <SelectItem value="price-asc">Menor preco</SelectItem>
                    <SelectItem value="price-desc">Maior preco</SelectItem>
                    <SelectItem value="name">Nome A-Z</SelectItem>
                  </SelectContent>
                </Select>

                <div className="hidden items-center gap-1 lg:flex">
                  <Button
                    variant={gridCols === 3 ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setGridCols(3)}
                    data-testid="button-grid-3"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={gridCols === 4 ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setGridCols(4)}
                    data-testid="button-grid-4"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div
                className={`grid gap-4 sm:gap-6 ${
                  gridCols === 3
                    ? "grid-cols-2 md:grid-cols-3"
                    : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                }`}
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                <p className="text-lg text-muted-foreground">
                  Nenhum item encontrado com os filtros selecionados
                </p>
                <Button variant="outline" className="mt-4" onClick={clearFilters} data-testid="button-clear-filters-empty">
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div
                className={`grid gap-4 sm:gap-6 ${
                  gridCols === 3
                    ? "grid-cols-2 md:grid-cols-3"
                    : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                }`}
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
