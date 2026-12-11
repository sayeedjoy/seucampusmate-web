import { Container } from "@/components/ui/container";
import { createPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";
import { Mail } from "lucide-react";

export const metadata = createPageMetadata("contact");

export default function ContactPage() {
  const { business } = siteConfig;

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-foreground">Contact Us</h1>
          <p className="text-xl text-muted-foreground">
            Questions, feedback, or need help with your purchase? We&apos;re here.
          </p>
        </div>

        <div className="mx-auto max-w-md">
          <a
            href={`mailto:${business.supportEmail}`}
            className="group flex items-start gap-4 rounded-xl border bg-card p-6 transition-colors hover:border-primary/50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-foreground">Email</span>
              <span className="block text-sm text-muted-foreground group-hover:text-primary">
                {business.supportEmail}
              </span>
            </span>
          </a>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          For billing and refund questions, please include the email address used for your
          purchase. See our{" "}
          <a href="/refund-policy" className="text-primary hover:underline">
            Refund Policy
          </a>
          .
        </p>
      </div>
    </Container>
  );
}
