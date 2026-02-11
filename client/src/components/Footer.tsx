import { Link } from "wouter";
import { Wine, MapPin, Phone, Mail } from "lucide-react";
import { SiInstagram, SiWhatsapp } from "react-icons/si";

export function Footer() {
  return (
    <footer className="border-t bg-card" data-testid="section-footer">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/">
              <span className="flex items-center gap-2 font-serif text-2xl font-semibold">
                <Wine className="h-6 w-6 text-primary" />
                Itamar Vinhos
              </span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              Os melhores vinhos selecionados para voce. Qualidade, variedade e precos especiais para todos os paladares.
            </p>
            <div className="mt-6 flex gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                data-testid="link-instagram"
              >
                <SiInstagram className="h-5 w-5" />
              </a>
              <a
                href="https://wa.me/5547997112900"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                data-testid="link-whatsapp"
              >
                <SiWhatsapp className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold">Categorias</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/produtos?categoria=tintos">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Vinhos Tintos
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=brancos">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Vinhos Brancos
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos?promocoes=true">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Promoções
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/produtos">
                  <span className="text-muted-foreground transition-colors hover:text-foreground">
                    Todos os Vinhos
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">Informacoes</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Sobre Nos
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Entrega
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                  Politica de Troca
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
                  Itajai<br />
                  Santa Catarina
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href="tel:+5547997112900" className="text-muted-foreground hover:text-foreground">(47) 99711-2900</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href="mailto:contato@itamarvinhos.com" className="text-muted-foreground hover:text-foreground">contato@itamarvinhos.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center text-sm text-muted-foreground md:flex-row">
            <p>2024 Itamar Vinhos. Todos os direitos reservados.</p>
            <p className="text-xs">Beba com moderacao. Venda proibida para menores de 18 anos.</p>
          </div>
          <div className="mt-4 flex justify-center">
            <Link href="/admin">
              <span className="text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground" data-testid="link-admin">
                Acesso Administrativo
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
