import { Link } from "wouter";

const galleryImages = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=600&q=80",
    alt: "Vinho tinto elegante",
    span: "col-span-1 row-span-1",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=600&q=80",
    alt: "Adega de vinhos",
    span: "col-span-1 row-span-2",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&q=80",
    alt: "Vinho rose",
    span: "col-span-1 row-span-1",
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1566995541428-f2246c17cda1?w=600&q=80",
    alt: "Vinhedos",
    span: "col-span-1 row-span-1",
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=600&q=80",
    alt: "Degustacao de vinho",
    span: "col-span-1 row-span-1",
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1568213816046-0ee1c42bd559?w=600&q=80",
    alt: "Garrafas de vinho",
    span: "col-span-1 row-span-1",
  },
];

export function LifestyleGallery() {
  return (
    <section className="py-16 md:py-24" data-testid="section-lifestyle-gallery">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">
            O Mundo dos Vinhos
          </h2>
          <p className="mt-3 text-muted-foreground">
            Das vinhas a sua taca, uma experiencia unica
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {galleryImages.map((image) => (
            <Link key={image.id} href="/produtos">
              <div
                className={`group relative overflow-hidden rounded-md cursor-pointer ${image.span}`}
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
