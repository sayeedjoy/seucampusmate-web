import Link from 'next/link';
import { LegalPage } from '@/components/site/legal';
import { createPageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

export const metadata = createPageMetadata('terms');

export default function TermsPage() {
  const { business } = siteConfig;
  const sections = [
    {
      title: 'Acceptance of Terms',
      body: (
        <>
          <p>
            CampusMate (&quot;the Service&quot;) is operated by{' '}
            <strong>{business.legalName}</strong> (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;).
            By accessing and using CampusMate, you accept and agree to be bound by the terms and
            provision of this agreement. If you do not agree to abide by the above, please do not
            use this service.
          </p>
        </>
      ),
    },
    {
      title: 'Eligibility',
      body: (
        <>
          <p>CampusMate is intended for use by:</p>
          <ul>
            <li>Current students of Southeast University</li>
            <li>Faculty and staff members of Southeast University</li>
            <li>Alumni with valid university credentials</li>
            <li>Authorized university personnel</li>
          </ul>
          <p>You must be at least 18 years old or have parental consent to use this service.</p>
        </>
      ),
    },
    {
      title: 'User Accounts and Responsibilities',
      body: (
        <>
          <h3>Account Creation</h3>
          <p>
            You must provide accurate and complete information when creating your account. You are
            responsible for maintaining the confidentiality of your account credentials.
          </p>
          <h3>Prohibited Activities</h3>
          <ul>
            <li>Sharing false or misleading academic information</li>
            <li>Attempting to access other users accounts or data</li>
            <li>Using the platform for commercial purposes without authorization</li>
            <li>Violating university policies or academic integrity guidelines</li>
            <li>Engaging in harassment or inappropriate behavior</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Academic Data and Accuracy',
      body: (
        <>
          <p>
            CampusMate provides tools to help you track and calculate academic metrics. However:
          </p>
          <ul>
            <li>You are responsible for entering accurate data</li>
            <li>Calculations are estimates and may not reflect official university records</li>
            <li>Always verify important academic information with official university sources</li>
            <li>We are not responsible for decisions made based on app calculations</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Intellectual Property',
      body: (
        <>
          <p>
            The CampusMate platform, including its design, functionality, and content, is owned by
            the development team and Southeast University. You may not:
          </p>
          <ul>
            <li>Copy, modify, or distribute our software or content</li>
            <li>Reverse engineer or attempt to extract source code</li>
            <li>Use our trademarks or branding without permission</li>
            <li>Create derivative works based on our platform</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Service Availability',
      body: (
        <>
          <p>
            We strive to maintain high availability of our services, but we cannot guarantee
            uninterrupted access. We reserve the right to modify, suspend, or discontinue any part
            of the service with or without notice. We are not liable for any inconvenience or loss
            resulting from service interruptions.
          </p>
        </>
      ),
    },
    {
      title: 'Purchases and Billing',
      body: (
        <>
          <h3>Free and Premium plans</h3>
          <p>
            CampusMate offers a free plan with certain usage limits and a &quot;Premium&quot;
            one-time purchase that removes those limits and unlocks additional features for life.
            Current features and prices are listed on our <Link href="/pricing">Pricing page</Link>.
          </p>
          <h3>Payments and Merchant of Record</h3>
          <p>
            Premium payments are processed by Paddle.com Market Limited (&quot;Paddle&quot;), which
            acts as the Merchant of Record for all orders. Paddle handles billing, payment
            processing, invoicing, and the collection of any applicable taxes. By purchasing, you
            also agree to Paddle&apos;s buyer terms.
          </p>
          <h3>One-time payment</h3>
          <p>
            Premium is a single, one-time payment. It is not a subscription, does not renew, and you
            will not be charged again. Premium access does not expire.
          </p>
          <h3>Refunds</h3>
          <p>
            Refunds are governed by our <Link href="/refund-policy">Refund Policy</Link>. Price
            changes do not affect purchases you have already made.
          </p>
        </>
      ),
    },
    {
      title: 'Privacy and Data Protection',
      body: (
        <>
          <p>
            Your privacy is important to us. Please review our Privacy Policy to understand how we
            collect, use, and protect your information. By using CampusMate, you consent to our data
            practices as described in the Privacy Policy.
          </p>
        </>
      ),
    },
    {
      title: 'Limitation of Liability',
      body: (
        <>
          <p>
            CampusMate is provided as is without warranties of any kind. We are not liable for any
            direct, indirect, incidental, or consequential damages arising from your use of the
            platform. This includes but is not limited to academic decisions made based on app
            calculations or any data loss.
          </p>
        </>
      ),
    },
    {
      title: 'Termination',
      body: (
        <>
          <p>We may terminate or suspend your account at any time for:</p>
          <ul>
            <li>Violation of these terms</li>
            <li>Inappropriate or harmful behavior</li>
            <li>Inactivity for extended periods</li>
            <li>At your request</li>
          </ul>
          <p>
            Upon termination, your access to the service will cease, and we may delete your account
            data in accordance with our data retention policies.
          </p>
        </>
      ),
    },
    {
      title: 'Changes to Terms',
      body: (
        <>
          <p>
            We reserve the right to modify these terms at any time. We will notify users of
            significant changes through the app or email. Continued use of CampusMate after changes
            constitutes acceptance of the new terms.
          </p>
        </>
      ),
    },
    {
      title: 'Contact Information',
      body: (
        <>
          <p>If you have questions about these Terms of Service, please contact us:</p>
          <p>
            <strong>Operated by:</strong> {business.legalName} <br /> <strong>Email:</strong>{' '}
            {business.supportEmail}
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Terms of Service"
      text="Please read these terms carefully before using CampusMate."
      sections={sections}
    />
  );
}
