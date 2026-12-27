import { LegalPage } from '@/components/site/legal';
import { createPageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

export const metadata = createPageMetadata('privacy');

export default function PrivacyPage() {
  const { business } = siteConfig;
  const sections = [
    {
      title: 'Information We Collect',
      body: (
        <>
          <h3>Personal Information</h3>
          <p>
            We collect information you provide directly to us, such as your name, student ID, email
            address, and academic information when you create an account or use our services.
          </p>
          <h3>Academic Data</h3>
          <p>
            To provide our academic tools, we may collect and store your course information, grades,
            attendance records, and other academic-related data that you input into our platform.
          </p>
          <h3>Usage Information</h3>
          <p>
            We automatically collect information about how you use our app, including features
            accessed, time spent, and interaction patterns to improve our services.
          </p>
        </>
      ),
    },
    {
      title: 'How We Use Your Information',
      body: (
        <>
          <ul>
            <li>Provide and maintain our academic tools and services</li>
            <li>Calculate and track your academic progress (CGPA, attendance, etc.)</li>
            <li>Send you important notifications and updates about your academic status</li>
            <li>Improve our app functionality and user experience</li>
            <li>Ensure the security and integrity of our platform</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Information Sharing',
      body: (
        <>
          <p>
            We do not sell, trade, or otherwise transfer your personal information to third parties
            without your consent, except in the following circumstances:
          </p>
          <ul>
            <li>With your explicit consent</li>
            <li>To comply with legal obligations or court orders</li>
            <li>To protect our rights, property, or safety, or that of our users</li>
            <li>
              With service providers who assist in operating our platform (under strict
              confidentiality agreements)
            </li>
          </ul>
        </>
      ),
    },
    {
      title: 'Payment Data',
      body: (
        <>
          <p>
            When you purchase Premium, payment is processed by Paddle.com Market Limited
            (&quot;Paddle&quot;), our Merchant of Record. We do not collect or store your full card
            or banking details — these are handled directly by Paddle under their own privacy
            policy.
          </p>
          <ul>
            <li>
              Paddle collects the information needed to process your payment (such as billing name,
              email, country, and payment details).
            </li>
            <li>
              Paddle shares limited data back with us — for example your purchase status and the
              email associated with the order — so we can provide and manage your Premium access.
            </li>
            <li>
              Please review{' '}
              <a
                href="https://www.paddle.com/legal/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Paddle&apos;s Privacy Policy
              </a>{' '}
              to understand how they handle your data.
            </li>
          </ul>
        </>
      ),
    },
    {
      title: 'Data Security',
      body: (
        <>
          <p>
            We implement appropriate technical and organizational security measures to protect your
            personal information against unauthorized access, alteration, disclosure, or
            destruction. These measures include:
          </p>
          <ul>
            <li>Encryption of sensitive data in transit and at rest</li>
            <li>Regular security assessments and updates</li>
            <li>Access controls and authentication mechanisms</li>
            <li>Secure data storage and backup procedures</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Your Rights',
      body: (
        <>
          <p>You have the right to:</p>
          <ul>
            <li>Access and review your personal information</li>
            <li>Request corrections to inaccurate data</li>
            <li>Request deletion of your account and associated data</li>
            <li>Export your data in a portable format</li>
            <li>Opt-out of non-essential communications</li>
          </ul>
        </>
      ),
    },
    {
      title: 'Contact Us',
      body: (
        <>
          <p>
            If you have any questions about this Privacy Policy or our data practices, please
            contact us at:
          </p>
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
      title="Privacy Policy"
      text="Your privacy is important to us. Learn how we protect your data."
      sections={sections}
    />
  );
}
