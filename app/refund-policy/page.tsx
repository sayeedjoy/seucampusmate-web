import { LegalPage } from '@/components/site/legal';
import { createPageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

export const metadata = createPageMetadata('refundPolicy');

export default function RefundPolicyPage() {
  const { business } = siteConfig;

  const sections = [
    {
      title: 'Overview',
      body: (
        <>
          <p>
            CampusMate Premium is a one-time purchase that gives lifetime access. There is no
            subscription and you will never be charged again. Payments are processed by Paddle.com,
            our Merchant of Record, who also handles refunds on our behalf. This policy explains
            when you are eligible for a refund and how to request one.
          </p>
        </>
      ),
    },
    {
      title: 'Refund eligibility',
      body: (
        <>
          <p>
            We offer a <strong>{business.refundWindowDays}-day refund window</strong> from the date
            of your purchase. To be eligible:
          </p>
          <ul>
            <li>The refund must be requested within the window stated above.</li>
            <li>The request must come from the person who made the purchase.</li>
            <li>Premium access is removed once the refund is approved.</li>
          </ul>
          <p>
            Approved refunds are returned to the original payment method. Processing times depend on
            your bank or card provider.
          </p>
        </>
      ),
    },
    {
      title: 'Non-refundable cases',
      body: (
        <>
          <ul>
            <li>Requests made after the refund window has passed.</li>
            <li>Accounts suspended or terminated for violating our Terms of Service.</li>
          </ul>
        </>
      ),
    },
    {
      title: 'How to request a refund',
      body: (
        <>
          <p>
            Email us at <strong>{business.supportEmail}</strong> with the email address used for the
            purchase and your order or receipt ID (included in the confirmation email from Paddle).
            We&apos;ll respond within a reasonable timeframe. You may also contact Paddle directly
            through the receipt they send you.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Refund Policy"
      text="Refund terms for CampusMate Premium."
      sections={sections}
    />
  );
}
