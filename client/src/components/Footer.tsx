import { Link } from "wouter";
import { Instagram, Facebook, Twitter, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card" data-testid="section-footer">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/">
              <span className="font-serif text-2xl font-semibold">ThypeStore</span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              Moda feminina com elegância e sofisticação. Peças exclusivas para mulheres que valorizam estilo e qualidade.
            </p>
            <div className="mt-6 flex gap-4">
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                data-testid="link-instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                data-testid="link-facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                data-testid="link-twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold">Comprar</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/produtos?categoria=vestidos">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Vestidos
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=blusas">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Blusas & Tops
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=calcas">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Calças
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=acessorios">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Acessórios
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=promocoes">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Promoções
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">Ajuda</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Envio & Entrega
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Trocas & Devoluções
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Guia de Tamanhos
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Fale Conosco
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">Contato</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Itajaí<br />
                  Santa Catarina
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href="tel:+5547988658011" className="text-muted-foreground hover:text-foreground">(47) 98865-8011</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href="mailto:contato@thypetech.com" className="text-muted-foreground hover:text-foreground">contato@thypetech.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 text-center text-sm text-muted-foreground md:flex-row">
          <p>&copy; 2024 ThypeStore. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">
              Termos de Uso
            </a>
            <a href="#" className="hover:text-foreground">
              Privacidade
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
