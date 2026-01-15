import { Link } from "wouter";

const galleryImages = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80",
    alt: "Look elegante",
    span: "col-span-1 row-span-1",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    alt: "Moda urbana",
    span: "col-span-1 row-span-2",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
    alt: "Estilo sofisticado",
    span: "col-span-1 row-span-1",
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=600&q=80",
    alt: "Look casual chic",
    span: "col-span-1 row-span-1",
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80",
    alt: "Moda minimalista",
    span: "col-span-1 row-span-1",
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=80",
    alt: "Elegância natural",
    span: "col-span-1 row-span-1",
  },
];

export function LifestyleGallery() {
  return (
    <section className="py-16 md:py-24" data-testid="section-lifestyle-gallery">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">
            Inspire-se
          </h2>
          <p className="mt-3 text-muted-foreground">
            Looks selecionados para inspirar seu estilo
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {galleryImages.map((image) => (
            <Link key={image.id} href="/produtos">
              <div
                className={`group relative overflow-hidden rounded-lg cursor-pointer ${image.span}`}
                data-testid={`gallery-image-${image.id}`}
              >
                <div className="aspect-[3/4] h-full w-full">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
