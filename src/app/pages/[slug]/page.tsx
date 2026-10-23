import { notFound } from 'next/navigation';
import AboutPage from '@/app/about/page';
import StoreLocatorPage from '@/app/locator/page';
import ContactPage from '@/app/contact/page';
import CareersPage from '@/app/careers/page';
import PrivacyPolicyView from '@/components/PrivacyPolicyView';
import Link from 'next/link';

interface PolicyData {
  title: string;
  category: string;
  body: string;
}

const contentMap: Record<string, PolicyData> = {
  'terms': {
    title: 'Terms of Service',
    category: 'Legal & Compliance',
    body: `
Welcome to Shivaan Studio. These Terms of Service outline the rules and regulations for the use of our website and services.

**1. General Conditions**
By accessing this website, we assume you accept these terms and conditions. Do not continue to use Shivaan Studio if you do not agree to take all of the terms and conditions stated on this page.

**2. Trademarks & Copyrights**
All physical designs, silhouettes, patterns, and digital content are strictly the intellectual property of Shivaan Studio. Unauthorized reproduction or commercial utilization of our designs will result in immediate legal action.

**3. Modifications to the Service and Prices**
Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice at any time.

**4. Errors, Inaccuracies, and Omissions**
Occasionally there may be information on our site or in the Service that contains typographical errors, inaccuracies, or omissions that may relate to product descriptions, pricing, promotions, offers, product shipping charges, transit times, and availability. We reserve the right to correct any errors.
    `
  },
  'privacy': {
    title: 'Privacy Policy',
    category: 'Security & Data Protection',
    body: `
At **CLASSIC TRADING**, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect your information when you visit our website, interact with our social media pages, or submit your information through Meta (Facebook & Instagram) Lead Ads.

**1. Information We Collect**
When you interact with us, we may collect the following information:
- Full Name
- Mobile Number
- Email Address

**2. How We Use Your Information**
We use your information to:
- Contact you regarding your enquiry.
- Schedule appointments and consultations.
- Send quotations and order updates.
- Share new collections, exclusive offers, and promotions.
- Improve our customer experience.
- Respond to your requests and feedback.
- Comply with legal obligations.

**3. Meta (Facebook & Instagram) Lead Ads**
When you submit your information through our Meta Lead Ads, you consent to us using your details to:
- Contact you via phone, WhatsApp, SMS, or email.
- Provide information about our products and services.
- Offer personalized recommendations.
- Send promotional communications, where permitted by law.
Your information is collected in accordance with Meta's applicable policies and this Privacy Policy.

**4. Data Protection**
We implement reasonable security measures to protect your personal information from unauthorized access, misuse, alteration, or disclosure.
Only authorized personnel have access to customer information.

**5. Information Sharing**
We do **not** sell, rent, or trade your personal information.
We may share your information only with:
- Payment service providers
- Courier and logistics partners
- IT and software service providers
- Government authorities when required by law

**6. Cookies**
Our website may use cookies to:
- Improve website functionality
- Analyze visitor behavior
- Personalize your browsing experience
- Enhance website performance
You may disable cookies through your browser settings if you prefer.

**7. Marketing Communications**
By submitting your information, you agree that we may contact you regarding:
- New arrivals
- Exclusive offers
- Wedding collections
- Seasonal promotions
- Appointment reminders
- Customer support
You may opt out of promotional communications at any time by contacting us or using the unsubscribe option where available.

**8. Data Retention**
We retain your information only for as long as necessary to:
- Provide our services
- Maintain business records
- Fulfill legal and regulatory obligations
- Resolve disputes

**9. Your Rights**
You have the right to:
- Request access to your personal information.
- Correct inaccurate information.
- Request deletion of your data, subject to legal requirements.
- Withdraw consent for marketing communications.
To exercise these rights, please contact us using the details below.

**10. Third-Party Links**
Our website or social media pages may contain links to third-party websites. We are not responsible for the privacy practices or content of those websites.

**11. Children's Privacy**
Our services are intended for individuals aged 18 years or older. We do not knowingly collect personal information from children.

**12. Changes to This Privacy Policy**
We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.

**13. Contact Us**
**CLASSIC TRADING**
📍 **Address:** Shop No 14 Hariom Market, Nagar Nigam Ke Pass, Marhatal, Jabalpur, Madhya Pradesh - 482002
📞 **Phone / WhatsApp:** +91 8889220033
📧 **Email:** shivan.stitch@gmail.com
🌐 **Website:** luxe.shivanstitchandstyle.com
    `
  },
  'shipping': {
    title: 'Return, Exchange & Shipping Policy',
    category: 'Logistics & Policies',
    body: `
**RETURN & EXCHANGE POLICY**
1. Hassle-free returns within 7 days; specific conditions apply based on products and promotions.
2. Prepaid order refunds are processed to the original payment method; COD orders receive a refund in the SHIVAN wallet.
3. Issues with defective, incorrect, or damaged products must be reported within 24 hours of delivery.
4. Items purchased during special sales with free product offers, like BOGO, are ineligible for returns.
5. A reverse shipment fee upto Rs 100 can be charged for excessive returns, which will be deducted from the refund.
6. For hygiene, items such as accessories, sunglasses, perfumes, masks, and innerwear are non-returnable.

**FOR SHIVANX MEMBERS**
1. ShivanX members can return or exchange online orders within 30 days. Please note that any points earned or credited on the order will be revoked if the items are returned within this period.
2. Free gifts can only be exchanged, not returned.
3. Items purchased together with a free gift are only eligible for exchange, not return, to prevent misuse.
4. If you redeem points within 8 days before they are credited to your account, the order associated with the redemption will only be eligible for exchange, not return.
5. A reverse shipment fee upto Rs 100 can be charged for excessive returns, which will be deducted from the refund.
    `
  },
  'returns': {
    title: 'Return & Cancellation Policy',
    category: 'Client Satisfaction',
    body: `
**RETURN & EXCHANGE POLICY**
1. Hassle-free returns within 7 days; specific conditions apply based on products and promotions.
2. Prepaid order refunds are processed to the original payment method; COD orders receive a refund in the SHIVAN wallet.
3. Issues with defective, incorrect, or damaged products must be reported within 24 hours of delivery.
4. Items purchased during special sales with free product offers, like BOGO, are ineligible for returns.
5. A reverse shipment fee upto Rs 100 can be charged for excessive returns, which will be deducted from the refund.
6. For hygiene, items such as accessories, sunglasses, perfumes, masks, and innerwear are non-returnable.

**FOR SHIVANX MEMBERS**
1. ShivanX members can return or exchange online orders within 30 days. Please note that any points earned or credited on the order will be revoked if the items are returned within this period.
2. Free gifts can only be exchanged, not returned.
3. Items purchased together with a free gift are only eligible for exchange, not return, to prevent misuse.
4. If you redeem points within 8 days before they are credited to your account, the order associated with the redemption will only be eligible for exchange, not return.
5. A reverse shipment fee upto Rs 100 can be charged for excessive returns, which will be deducted from the refund.
    `
  }
};

// Map URL aliases
contentMap['privacy-policy'] = contentMap['privacy'];
contentMap['privacy-policy-2'] = contentMap['privacy'];
contentMap['return-cancellation-policy'] = contentMap['returns'];
contentMap['shipping-policy'] = contentMap['shipping'];

const BRAND_PAGES = ['about', 'about-us', 'locator', 'store-locator', 'contact', 'contact-us', 'careers', 'jobs'];

export function generateStaticParams() {
  const policyKeys = Object.keys(contentMap);
  const allSlugs = Array.from(new Set([...policyKeys, ...BRAND_PAGES]));
  return allSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = contentMap[slug];
  if (!data) return { title: 'Shivaan Studio' };
  return {
    title: `${data.title} | Shivaan Studio`,
    description: `Official ${data.title} for Shivaan Studio / Classic Trading.`,
  };
}

function renderFormattedText(str: string) {
  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} style={{ fontWeight: 600, color: '#1C1917' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.includes('shivan.stitch@gmail.com')) {
      const chunks = part.split('shivan.stitch@gmail.com');
      return (
        <span key={i}>
          {chunks[0]}
          <a href="mailto:shivan.stitch@gmail.com" style={{ textDecoration: 'underline', color: '#1C1917', fontWeight: 600 }}>
            shivan.stitch@gmail.com
          </a>
          {chunks[1]}
        </span>
      );
    }
    if (part.includes('+91 8889220033')) {
      const chunks = part.split('+91 8889220033');
      return (
        <span key={i}>
          {chunks[0]}
          <a href="tel:+918889220033" style={{ textDecoration: 'underline', color: '#1C1917', fontWeight: 600 }}>
            +91 8889220033
          </a>
          {chunks[1]}
        </span>
      );
    }
    if (part.includes('luxe.shivanstitchandstyle.com')) {
      const chunks = part.split('luxe.shivanstitchandstyle.com');
      return (
        <span key={i}>
          {chunks[0]}
          <a href="https://luxe.shivanstitchandstyle.com" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: '#1C1917', fontWeight: 600 }}>
            luxe.shivanstitchandstyle.com
          </a>
          {chunks[1]}
        </span>
      );
    }
    return part;
  });
}

interface ParsedBlock {
  type: 'paragraph' | 'bullet' | 'numbered';
  content: string | string[] | Array<{ num: string; text: string }>;
}

function parseSectionContent(text: string): ParsedBlock[] {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const elements: ParsedBlock[] = [];
  let currentBullets: string[] = [];
  let currentNumbered: Array<{ num: string; text: string }> = [];

  const flush = () => {
    if (currentBullets.length > 0) {
      elements.push({ type: 'bullet', content: [...currentBullets] });
      currentBullets = [];
    }
    if (currentNumbered.length > 0) {
      elements.push({ type: 'numbered', content: [...currentNumbered] });
      currentNumbered = [];
    }
  };

  for (const line of lines) {
    const numMatch = line.match(/^([0-9]+)\.\s*(.*)$/);
    if (line.startsWith('- ')) {
      if (currentNumbered.length > 0) flush();
      currentBullets.push(line.replace(/^- /, ''));
    } else if (numMatch) {
      if (currentBullets.length > 0) flush();
      currentNumbered.push({ num: numMatch[1], text: numMatch[2] });
    } else {
      flush();
      elements.push({ type: 'paragraph', content: line });
    }
  }
  flush();
  return elements;
}

export default async function StaticPageProvider({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Direct render of dedicated luxury pages so both /pages/... and /... look stunning
  if (slug === 'about' || slug === 'about-us') {
    return <AboutPage />;
  }
  if (slug === 'locator' || slug === 'store-locator') {
    return <StoreLocatorPage />;
  }
  if (slug === 'contact' || slug === 'contact-us') {
    return <ContactPage />;
  }
  if (slug === 'careers' || slug === 'jobs') {
    return <CareersPage />;
  }
  if (slug === 'privacy' || slug === 'privacy-policy' || slug === 'privacy-policy-2') {
    return <PrivacyPolicyView />;
  }

  const data = contentMap[slug];
  if (!data) return notFound();

  // Robust paragraph splitting supporting actual newlines
  const sections = data.body.trim().split(/\n\s*\n/);

  return (
    <main style={{ minHeight: '85vh', padding: '64px 24px 120px 24px', background: 'var(--color-canvas)', color: 'var(--color-dark)' }}>
      <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        
        {/* Breadcrumb / Tag */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            Policies &bull; {data.category}
          </span>
        </div>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ 
            fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", 
            fontSize: 'clamp(28px, 4.5vw, 48px)', 
            fontWeight: 400, 
            letterSpacing: '0.04em', 
            textTransform: 'uppercase', 
            marginBottom: '16px',
            color: '#1C1917' 
          }}>
            {data.title}
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto' }} />
        </div>

        {/* Content Card */}
        <div style={{ 
          background: '#ffffff', 
          border: '1px solid var(--color-lines)', 
          borderRadius: '4px', 
          padding: '48px 40px', 
          boxShadow: '0 4px 24px rgba(0,0,0,0.02)' 
        }}>
          <article style={{ display: 'flex', flexDirection: 'column', gap: '28px', fontSize: '15px', lineHeight: '1.85', color: '#3A3631' }}>
            {sections.map((section, idx) => {
              // Check if block starts with a section heading e.g. **1. Section Title** or **HEADING**
              const match = section.match(/^\*\*(.*?)\*\*\s*([\s\S]*)$/);
              
              if (match) {
                const headingText = match[1];
                const restText = match[2];
                const subElements = parseSectionContent(restText);

                return (
                  <div key={idx} style={{ 
                    borderTop: idx > 0 ? '1px solid var(--color-lines)' : 'none', 
                    paddingTop: idx > 0 ? '24px' : '0' 
                  }}>
                    <h3 style={{ 
                      fontSize: '17px', 
                      fontWeight: 600, 
                      letterSpacing: '0.03em', 
                      color: '#1C1917', 
                      marginBottom: '16px',
                      textTransform: 'uppercase'
                    }}>
                      {headingText}
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {subElements.map((el, elIdx) => {
                        if (el.type === 'numbered' && Array.isArray(el.content)) {
                          return (
                            <ol key={elIdx} style={{ listStyle: 'none', paddingLeft: '0', margin: '4px 0 12px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {(el.content as Array<{ num: string; text: string }>).map((item, itemIdx) => (
                                <li key={itemIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '14px', lineHeight: '1.7', color: '#4A4641' }}>
                                  <span style={{ 
                                    minWidth: '22px', 
                                    height: '22px', 
                                    borderRadius: '50%', 
                                    background: 'var(--color-studio)', 
                                    border: '1px solid var(--color-lines)', 
                                    display: 'inline-flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    fontSize: '11px', 
                                    fontWeight: 600, 
                                    color: '#1C1917', 
                                    marginTop: '2px',
                                    flexShrink: 0
                                  }}>
                                    {item.num}
                                  </span>
                                  <span>{renderFormattedText(item.text)}</span>
                                </li>
                              ))}
                            </ol>
                          );
                        }

                        if (el.type === 'bullet' && Array.isArray(el.content)) {
                          return (
                            <ul key={elIdx} style={{ listStyle: 'none', paddingLeft: '0', margin: '4px 0 12px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {(el.content as string[]).map((item, itemIdx) => (
                                <li key={itemIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', lineHeight: '1.6', color: '#4A4641' }}>
                                  <span style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>&bull;</span>
                                  <span>{renderFormattedText(item)}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        }

                        return (
                          <p key={elIdx} style={{ margin: 0, fontSize: '14px', lineHeight: '1.7', color: '#4A4641' }}>
                            {renderFormattedText(el.content as string)}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // Normal paragraph block without heading
              const elements = parseSectionContent(section);
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {elements.map((el, elIdx) => {
                    if (el.type === 'numbered' && Array.isArray(el.content)) {
                      return (
                        <ol key={elIdx} style={{ listStyle: 'none', paddingLeft: '0', margin: '4px 0 12px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {(el.content as Array<{ num: string; text: string }>).map((item, itemIdx) => (
                            <li key={itemIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '14px', lineHeight: '1.7', color: '#4A4641' }}>
                              <span style={{ 
                                minWidth: '22px', 
                                height: '22px', 
                                borderRadius: '50%', 
                                background: 'var(--color-studio)', 
                                border: '1px solid var(--color-lines)', 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                fontSize: '11px', 
                                fontWeight: 600, 
                                color: '#1C1917', 
                                marginTop: '2px',
                                flexShrink: 0
                              }}>
                                {item.num}
                              </span>
                              <span>{renderFormattedText(item.text)}</span>
                            </li>
                          ))}
                        </ol>
                      );
                    }

                    if (el.type === 'bullet' && Array.isArray(el.content)) {
                      return (
                        <ul key={elIdx} style={{ listStyle: 'none', paddingLeft: '0', margin: '4px 0 12px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {(el.content as string[]).map((item, itemIdx) => (
                            <li key={itemIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', lineHeight: '1.6', color: '#4A4641' }}>
                              <span style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>&bull;</span>
                              <span>{renderFormattedText(item)}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }

                    return (
                      <p key={elIdx} style={{ margin: 0, fontSize: '14px', lineHeight: '1.7', color: '#4A4641' }}>
                        {renderFormattedText(el.content as string)}
                      </p>
                    );
                  })}
                </div>
              );
            })}
          </article>
        </div>

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '48px' }}>
          <Link href="/" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            &larr; Back to Boutique
          </Link>
          <span style={{ color: 'var(--color-lines)' }}>&bull;</span>
          <Link href="/contact" style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
            Contact Us
          </Link>
        </div>

      </div>
    </main>
  );
}
