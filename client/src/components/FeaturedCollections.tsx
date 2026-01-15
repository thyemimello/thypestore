import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const collections = [
  {
    id: "vestidos",
    name: "Vestidos",
    description: "Elegância para todas as ocasiões",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    href: "/produtos?categoria=vestidos",
  },
  {
    id: "acessorios",
    name: "Acessórios",
    description: "Detalhes que fazem a diferença",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800&q=80",
    href: "/produtos?categoria=acessorios",
  },
  {
    id: "promocoes",
    name: "Promoções",
    description: "Até 50% de desconto",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
    href: "/produtos?categoria=promocoes",
  },
];

export function FeaturedCollections() {
  return (
    <section className="py-16 md:py-24" data-testid="section-featured-collections">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl md:text-4xl" data-testid="text-collections-title">
            Explore Nossas Coleções
          </h2>
          <p className="mt-3 text-muted-foreground">
            Encontre o estilo perfeito para cada momento
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {collections.map((collection) => (
            <Link key={collection.id} href={collection.href}>
              <div
                className="group relative h-[400px] overflow-hidden rounded-lg cursor-pointer"
                data-testid={`card-collection-${collection.id}`}
              >
                <img
                  src={collection.image}
                  alt={collection.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="font-serif text-2xl font-semibold">{collection.name}</h3>
                  <p className="mt-1 text-white/80">{collection.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-sm font-medium uppercase tracking-wider opacity-0 transition-opacity group-hover:opacity-100">
                    Ver mais <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
