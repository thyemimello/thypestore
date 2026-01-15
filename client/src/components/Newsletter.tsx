import { useState } from "react";
import { Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      toast({
        title: "Inscrição realizada!",
        description: "Você receberá nossas novidades em breve.",
      });
      setTimeout(() => {
        setEmail("");
        setIsSubmitted(false);
      }, 3000);
    }
  };

  return (
    <section className="bg-muted/50 py-16 md:py-24" data-testid="section-newsletter">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl md:text-4xl">
            Receba Novidades
          </h2>
          <p className="mt-3 text-muted-foreground">
            Inscreva-se para receber ofertas exclusivas, lançamentos e dicas de moda.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Input
              type="email"
              placeholder="Seu melhor e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-newsletter-email"
            />
            <Button
              type="submit"
              size="lg"
              className="gap-2"
              disabled={isSubmitted}
              data-testid="button-newsletter-submit"
            >
              {isSubmitted ? (
                <>
                  <Check className="h-4 w-4" />
                  Inscrito
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Inscrever
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-xs text-muted-foreground">
            Ao se inscrever, você concorda com nossa política de privacidade.
          </p>
        </div>
      </div>
    </section>
  );
}
