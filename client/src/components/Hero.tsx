import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden" data-testid="section-hero">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=80"
          alt="Moda feminina elegante"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />
      </div>

      <div className="relative mx-auto flex h-full max-w-7xl items-center px-4">
        <div className="max-w-xl space-y-4 text-white sm:space-y-6">
          <span className="inline-block text-sm font-medium uppercase tracking-widest text-white/80">
            Nova Coleção 2024
          </span>
          <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-5xl md:text-6xl lg:text-7xl" data-testid="text-hero-title">
            Elegância que Inspira
          </h1>
          <p className="text-base text-white/90 sm:text-lg md:text-xl">
            Descubra peças exclusivas que celebram a feminilidade com sofisticação e estilo contemporâneo.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Button
              size="lg"
              className="gap-2 bg-white text-black"
              asChild
            >
              <Link href="/produtos" data-testid="link-shop-now">
                Comprar Agora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/50 bg-white/10 text-white backdrop-blur-sm"
              asChild
            >
              <Link href="/produtos?categoria=vestidos" data-testid="link-view-collection">
                Ver Coleção
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
