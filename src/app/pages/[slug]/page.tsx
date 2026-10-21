import { notFound } from 'next/navigation';

const contentMap: Record<string, { title: string, body: string }> = {
  'terms': {
    title: 'Terms of Service',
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
    body: `
At Shivaan Studio, accessible from shivaanstudio.in, one of our main priorities is the privacy of our visitors.

**Information We Collect**
We seamlessly encrypt and store your name, email, and shipping destinations in our Secure Vault Array. Payment instrumentation is handled purely through our Razorpay checkout tunnel; we never physically store your credit card information natively.

**How We Use Your Information**
The data we collect is utilized strictly to fulfill your orders, process bespoke tailoring requirements, and communicate exclusive capsule releases.

**Data Security**
We employ stringent cryptographic hashing and SSL protocols alongside our Convex Database mapping to ensure all metrics and datasets belonging to you are impervious to external breach. 
    `
  },
  'shipping': {
    title: 'Shipping Policy',
    body: `
**Processing Capabilities**
All orders placed on Shivaan Studio are meticulously processed within a 7-day lead time due to the bespoke and high-couture nature of our garments. We operate Monday through Friday, excluding public holidays.

**Transit Timelines**
Standard Pan-India logistics generally take 3 to 5 business days after leaving our atelier. Next-day air capabilities are available on specialized requests targeting tier-1 metro cities.

**Tracking Matrices**
You will receive a real-time airway bill cryptographic hash via email and SMS the moment your parcel is manifested.
    `
  },
  'returns': {
    title: 'Returns & Refund',
    body: `
**Return Eligibility**
Given the bespoke, tailored dimension of our craft, Returns are ONLY accepted if there is a fundamental structural manufacturing defect in the garment out of the box, or if the incorrect size was shipped by us. Standard buyer-remorse returns are not structurally supported due to sanitary and inventory mapping constraints.

**Timeframe**
Clients must notify us within 48 hours of delivery signature reception to initiate a return diagnostic. 

**Refund Trajectory**
Approved defects will be processed immediately upon safe reception of the returned asset. Capital will bounce back via the Razorpay gateway natively to the originating card within 5 to 7 business days.
    `
  },
  'about': {
    title: 'About Us',
    body: `
SHIVAN is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication. Built on the philosophy of “Stitch & Style”, SHIVAN is dedicated to crafting garments that reflect elegance, individuality, and refined craftsmanship.

Founded with a vision to redefine men’s ethnic and occasion wear, SHIVAN specializes in bespoke tailoring and ready-to-wear collections that cater to modern men who appreciate detail, quality, and style.

At SHIVAN, we believe that clothing is more than just fashion—it is an expression of identity. Every piece we create tells a story of craftsmanship, culture, and confidence.

**Our Vision**

To become a leading name in luxury menswear by delivering exceptional craftsmanship, innovative designs, and a personalized styling experience.

Our collections reflect the dynamic and diverse needs of today’s man. Whether you’re looking for workwear that transitions easily to after-hours, or casual weekend attire that’s both stylish and comfortable, SHIVAN has you covered. We also offer a wide selection of accessories, from belts and bags to hats and scarves, ensuring that every aspect of your outfit speaks to your personality.

Welcome to SHIVAN—where style meets purpose, and every man can express his individuality.
    `
  },
  'about-us': {
    title: 'About Us',
    body: `
SHIVAN is a premium menswear brand that blends timeless Indian heritage with contemporary sophistication. Built on the philosophy of “Stitch & Style”, SHIVAN is dedicated to crafting garments that reflect elegance, individuality, and refined craftsmanship.

Founded with a vision to redefine men’s ethnic and occasion wear, SHIVAN specializes in bespoke tailoring and ready-to-wear collections that cater to modern men who appreciate detail, quality, and style.

At SHIVAN, we believe that clothing is more than just fashion—it is an expression of identity. Every piece we create tells a story of craftsmanship, culture, and confidence.

**Our Vision**

To become a leading name in luxury menswear by delivering exceptional craftsmanship, innovative designs, and a personalized styling experience.

Our collections reflect the dynamic and diverse needs of today’s man. Whether you’re looking for workwear that transitions easily to after-hours, or casual weekend attire that’s both stylish and comfortable, SHIVAN has you covered. We also offer a wide selection of accessories, from belts and bags to hats and scarves, ensuring that every aspect of your outfit speaks to your personality.

Welcome to SHIVAN—where style meets purpose, and every man can express his individuality.
    `
  },
  'locator': {
    title: 'Store Locator',
    body: `
**Flagship Central**
We currently operate via an exclusive digital storefront, meticulously catering to a massive Pan-India audience.

**Physical Showrooms**
Select boutique showcases and trunk shows are routinely deployed across major metro hubs. Subscribe to our newsletter to receive encrypted coordinate drops for our next pop-up sequence near you. 
    `
  },
  'contact': {
    title: 'Contact',
    body: `
**Connect with our Studio**

For order assistance, bespoke styling appointments, and wholesale diagnostics, our operative network is always actively monitoring.

**Email:** root@shivaan.in
**Phone / Vault SMS:** +91 94243 95611
**Registered HQ:** 
H no. 56/57 Vatsala Hills Gate No.1
Sainik Society, Shakti Nagar
Jabalpur, Madhya Pradesh 482001
India
    `
  },
  'careers': {
    title: 'Careers',
    body: `
**Join the Architecture**
Are you fixated on high-fashion, structural design, and digital ecommerce engineering? Shivaan Studio strictly operates as a high-velocity, intense design matrix.

**Current Openings**
- Senior Pattern Master
- React/Next.js Interface Developer
- Social Aesthetic Synthesizer (Creative Direction)

Send your portfolio link and a raw textual manifest detailing exactly why you belong here to **careers@shivaan.in**. 
    `
  }
};

export function generateStaticParams() {
  return Object.keys(contentMap).map((slug) => ({
    slug,
  }));
}

export default async function StaticPageProvider({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = contentMap[slug];

  if (!data) return notFound();

  // Convert double line breaks to paragraphs
  const renderedText = data.body.trim().split('\\n\\n').map((paragraph, index) => {
     // Bold markdown parsing natively
     const parsed = paragraph.replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>');
     return <p key={index} dangerouslySetInnerHTML={{ __html: parsed }} style={{ marginBottom: '24px', lineHeight: '1.8' }} />;
  });

  return (
    <main style={{ minHeight: '80vh', padding: '64px 5vw', display: 'flex', justifyContent: 'center', background: 'var(--color-canvas)' }}>
      <div style={{ maxWidth: '800px', width: '100%', marginTop: '32px' }}>
        <h1 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: '400', letterSpacing: '0.05em', marginBottom: '48px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '16px' }}>
          {data.title}
        </h1>
        <article style={{ fontSize: '15px', color: 'var(--color-dark)' }}>
          {renderedText}
        </article>
      </div>
    </main>
  );
}
