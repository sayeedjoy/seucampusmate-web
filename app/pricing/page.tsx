import { Container } from "@/components/ui/container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { createPageMetadata } from "@/lib/metadata";
import { PricingPlans } from "@/components/premium/PricingPlans";

export const metadata = createPageMetadata("pricing");

const FAQ = [
  {
    q: "Is CampusMate free to use?",
    a: "Yes. All core tools — CGPA and tuition calculators, exam routine search, academic calendar, blood donors, CP leaderboard and hackathons — are free forever. Premium removes usage limits and unlocks extra features.",
  },
  {
    q: "What does Premium include?",
    a: "Unlimited resume builder and cover page PDF exports, unlimited AI assistant messages, unlimited assessment tracking, exam routine PDF export, and priority access to new tools.",
  },
  {
    q: "How am I billed, and who processes payment?",
    a: "Premium is a one-time purchase of USD 9.99 that gives you lifetime access. Payment is processed by Paddle.com, our Merchant of Record, which handles payment, invoicing and applicable taxes. There is no subscription and nothing renews.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. You can request a full refund within 14 days of your purchase. See our Refund Policy for details.",
  },
];

export default function PricingPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">
            Simple, student-friendly pricing
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Start free and upgrade when you need unlimited exports and tools. Pay
            once — no subscriptions, no hidden fees.
          </p>
        </div>

        <PricingPlans />

        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="mb-6 text-center text-2xl font-semibold text-foreground">
            Frequently asked questions
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {FAQ.map((item, i) => (
              <AccordionItem key={item.q} value={`item-${i}`}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </Container>
  );
}
