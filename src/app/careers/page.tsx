"use client";

import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface JobRole {
  id: string;
  title: string;
  department: 'craft' | 'design' | 'tech' | 'concierge';
  deptLabel: string;
  location: string;
  type: string;
  summary: string;
  requirements: string[];
}

const ROLES: JobRole[] = [
  {
    id: 'master-tailor',
    title: 'Senior Master Tailor / Pattern Cutter',
    department: 'craft',
    deptLabel: 'Atelier & Craft',
    location: 'Jabalpur Flagship Atelier',
    type: 'Full-Time',
    summary: 'Lead our master pattern engineering team in constructing architectural bandhgalas, achkans, structured jackets, and modern occasion trousers.',
    requirements: [
      '7+ years experience in luxury bespoke tailoring or high-end ethnic menswear.',
      'Deep mastery of 3D draping, posture compensation, and hand-cut canvas interlinings.',
      'Uncompromising commitment to structural symmetry and refined finishing.',
    ],
  },
  {
    id: 'textile-specialist',
    title: 'Textile & Embroidery Specialist',
    department: 'craft',
    deptLabel: 'Atelier & Craft',
    location: 'Delhi / Jabalpur Atelier',
    type: 'Full-Time',
    summary: 'Develop custom raw silks, worsted wool blends, and subtle hand-embroidery motifs bridging historical Indian techniques with clean, modern minimalism.',
    requirements: [
      'In-depth knowledge of artisanal handloom clusters, threadwork, and metal wire detailing.',
      'Ability to translate abstract design concepts into tactile swatches and production runs.',
      'Strong eye for color harmony, thread counts, and fabric drape.',
    ],
  },
  {
    id: 'associate-designer',
    title: 'Menswear Associate Designer',
    department: 'design',
    deptLabel: 'Design & Creative',
    location: 'New Delhi / Hybrid',
    type: 'Full-Time',
    summary: 'Collaborate directly with the Creative Director to design seasonal capsules, wedding ensembles, and ready-to-wear pieces for the contemporary Indian man.',
    requirements: [
      'Degree in Fashion Design from a recognized institution (NIFT, Pearl, Central Saint Martins, or equivalent).',
      'Proficiency in Adobe Creative Suite, tech pack creation, and garment prototyping.',
      'Strong portfolio in menswear or structured silhouettes.',
    ],
  },
  {
    id: 'visual-stylist',
    title: 'Visual Stylist & Campaign Director',
    department: 'design',
    deptLabel: 'Design & Creative',
    location: 'Mumbai / Delhi',
    type: 'Full-Time / Project',
    summary: 'Own the visual soul of Shivaan Studio across campaign lookbooks, editorial shoots, social narratives, and high-fashion digital storytelling.',
    requirements: [
      '3+ years styling high-fashion editorials, celebrity menswear, or luxury brand campaigns.',
      'Exceptional creative direction portfolio demonstrating distinctive aesthetics.',
      'Strong network of fashion photographers, models, and production teams.',
    ],
  },
  {
    id: 'fullstack-engineer',
    title: 'Full-Stack Web Engineer (Next.js & Cloud)',
    department: 'tech',
    deptLabel: 'Digital & Tech',
    location: 'Remote / Jabalpur HQ',
    type: 'Full-Time',
    summary: 'Architect our digital storefront experience, real-time bespoke measurement pipelines, and high-speed global ecommerce infrastructure.',
    requirements: [
      'Strong proficiency in Next.js (App Router), TypeScript, React, and modern CSS.',
      'Experience with real-time cloud databases (Convex, Firebase, or similar) and edge media caching.',
      'Obsessive attention to micro-animations, typography rendering, and sub-second page performance.',
    ],
  },
  {
    id: 'client-concierge',
    title: 'VIP Client Concierge & Personal Stylist',
    department: 'concierge',
    deptLabel: 'Concierge & Styling',
    location: 'Delhi / Mumbai / Remote',
    type: 'Full-Time',
    summary: 'Provide white-glove styling, private fitting appointments, and wardrobe consultation for discerning wedding grooms and private clients.',
    requirements: [
      'Demonstrated experience in luxury retail, bespoke fashion advisory, or private hospitality.',
      'Sophisticated communication, discreet demeanor, and meticulous client record management.',
      'Passion for guiding clients through fabric selections, fit options, and bespoke personalization.',
    ],
  },
];

export default function CareersPage() {
  const [selectedDept, setSelectedDept] = useState<'all' | 'craft' | 'design' | 'tech' | 'concierge'>('all');
  const [expandedRole, setExpandedRole] = useState<string | null>(ROLES[0].id);

  const filteredRoles = selectedDept === 'all' 
    ? ROLES 
    : ROLES.filter((r) => r.department === selectedDept);

  const copyEmail = () => {
    navigator.clipboard.writeText("shivan.stitch@gmail.com");
    toast.success("shivan.stitch@gmail.com copied to clipboard!");
  };

  return (
    <main style={{ minHeight: '85vh', background: 'var(--color-canvas)', padding: '64px 24px 120px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Breadcrumb Header */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            The Brand &bull; Careers &amp; Atelier Culture
          </span>
        </div>

        {/* Hero Title */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h1 style={{ fontFamily: "'Bodoni Moda', 'Instrument Serif', Georgia, serif", fontSize: 'clamp(36px, 5.5vw, 64px)', fontWeight: 400, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '16px', color: '#1C1917' }}>
            Careers at Shivaan
          </h1>
          <div style={{ width: '40px', height: '2px', background: '#1C1917', margin: '0 auto 20px auto' }} />
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto', lineHeight: '1.75' }}>
            We are building a house of contemporary Indian menswear rooted in the philosophy of &ldquo;Stitch &amp; Style&rdquo;. Join an intense collective of master tailors, visionary designers, and technical craftspeople.
          </p>
        </div>

        {/* Studio Culture Values Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '72px' }}>
          <div style={{ background: '#ffffff', padding: '36px 30px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              Pillar 01
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '12px' }}>
              Mastery of the Cut
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
              We do not cut corners. Every shoulder pad, roll line, and buttonhole is treated with sculptural discipline and obsessive care.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '36px 30px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              Pillar 02
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '12px' }}>
              Heritage x Modernity
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
              We revere historic Indian textiles while re-engineering them for the dynamic, global lifestyle of the 21st-century gentleman.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '36px 30px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '12px' }}>
              Pillar 03
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '12px' }}>
              Autonomy &amp; Impact
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--color-text-secondary)', margin: 0 }}>
              We are a focused, agile atelier. Every artisan, designer, and engineer has a direct, visible influence on the garments we release.
            </p>
          </div>
        </div>

        {/* Section Heading: Open Roles */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', marginBottom: '32px' }}>
          <div>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
              Opportunities
            </span>
            <h2 style={{ fontSize: '28px', fontWeight: 400, letterSpacing: '0.06em', textTransform: 'uppercase', margin: 0 }}>
              Open Positions ({filteredRoles.length})
            </h2>
          </div>

          {/* Department Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Roles' },
              { id: 'craft', label: 'Craft & Atelier' },
              { id: 'design', label: 'Design' },
              { id: 'tech', label: 'Engineering' },
              { id: 'concierge', label: 'Concierge' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedDept(tab.id as any)}
                style={{
                  background: selectedDept === tab.id ? 'var(--color-dark)' : '#ffffff',
                  color: selectedDept === tab.id ? '#ffffff' : 'var(--color-dark)',
                  border: '1px solid var(--color-lines)',
                  padding: '8px 16px',
                  fontSize: '11px',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Roles List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '64px' }}>
          {filteredRoles.map((role) => {
            const isExpanded = expandedRole === role.id;
            return (
              <div
                key={role.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--color-lines)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                {/* Role Header Bar */}
                <div
                  onClick={() => setExpandedRole(isExpanded ? null : role.id)}
                  style={{
                    padding: '24px 32px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    cursor: 'pointer',
                    background: isExpanded ? 'var(--color-studio)' : '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', background: '#ffffff', border: '1px solid var(--color-lines)', padding: '3px 10px', borderRadius: '12px' }}>
                        {role.deptLabel}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        {role.location} &bull; {role.type}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.03em', margin: 0, color: 'var(--color-dark)' }}>
                      {role.title}
                    </h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-dark)', fontWeight: 500 }}>
                      {isExpanded ? 'Hide Details &minus;' : 'View Details +'}
                    </span>
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div style={{ padding: '32px', borderTop: '1px solid var(--color-lines)', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <p style={{ fontSize: '14px', lineHeight: '1.75', color: 'var(--color-dark)', margin: 0 }}>
                      {role.summary}
                    </p>

                    <div>
                      <h4 style={{ fontSize: '12px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '12px' }}>
                        What We Are Looking For
                      </h4>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {role.requirements.map((req, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', lineHeight: '1.6', color: 'var(--color-dark)' }}>
                            <span style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>&bull;</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--color-lines)' }}>
                      <a
                        href={`mailto:shivan.stitch@gmail.com?subject=${encodeURIComponent(`Application for ${role.title} - [Your Name]`)}`}
                        className="btn-primary"
                        style={{ padding: '14px 28px', fontSize: '11px', letterSpacing: '0.12em', textDecoration: 'none' }}
                      >
                        APPLY FOR THIS ROLE
                      </a>
                      <button
                        onClick={copyEmail}
                        style={{
                          padding: '14px 22px',
                          fontSize: '11px',
                          letterSpacing: '0.12em',
                          border: '1px solid var(--color-lines)',
                          background: 'transparent',
                          color: 'var(--color-dark)',
                          textTransform: 'uppercase',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        COPY EMAIL
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* General Application & Portfolio Submission */}
        <div style={{ background: 'var(--color-studio)', padding: '48px 40px', borderRadius: '4px', border: '1px solid var(--color-lines)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '36px', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '8px' }}>
              Spontaneous Applications
            </span>
            <h3 style={{ fontSize: '22px', fontWeight: 500, letterSpacing: '0.04em', marginBottom: '12px' }}>
              Don&rsquo;t See Your Exact Role?
            </h3>
            <p style={{ fontSize: '14px', lineHeight: '1.75', color: 'var(--color-dark)', margin: 0 }}>
              We are constantly scouting rare tailoring talent, craftspeople, and innovators. If you believe your craft aligns with our pursuit of refined menswear, send us your portfolio and a note about your design philosophy.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '4px', border: '1px solid var(--color-lines)' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
                Direct Recruitment Dispatch
              </span>
              <a href="mailto:shivan.stitch@gmail.com" style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-dark)', textDecoration: 'none' }}>
                shivan.stitch@gmail.com
              </a>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <a
                href="mailto:shivan.stitch@gmail.com?subject=Spontaneous%20Application%20at%20SHIVAN"
                className="btn-primary"
                style={{ flex: 1, padding: '14px 20px', textAlign: 'center', fontSize: '11px', letterSpacing: '0.12em', textDecoration: 'none' }}
              >
                EMAIL US DIRECTLY
              </a>
              <button
                onClick={copyEmail}
                style={{
                  padding: '14px 20px',
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  border: '1px solid var(--color-dark)',
                  background: 'transparent',
                  color: 'var(--color-dark)',
                  textTransform: 'uppercase',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                COPY EMAIL
              </button>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
