import Navbar     from '@/components/layout/Navbar';
import Footer     from '@/components/layout/Footer';
import Hero       from '@/components/sections/Hero';
import About      from '@/components/sections/About';
import Experience from '@/components/sections/Experience';
import Skills     from '@/components/sections/Skills';
import Projects   from '@/components/sections/Projects';
import Resume     from '@/components/sections/Resume';
import FAQ        from '@/components/sections/FAQ';
import Contact    from '@/components/sections/Contact';
import { site, absolute } from '@/data/site';
import { experiences } from '@/data/experience';
import { faqs } from '@/data/faq';
import { TITLE, DESCRIPTION } from './layout';

const currentRole = experiences.find((e) => e.current);

/**
 * A connected @graph rather than a bare Person: search engines resolve the
 * @id references into one entity, which is what earns the knowledge-panel /
 * rich-result treatment. A lone Person node has far weaker signal.
 *
 * Scoped to the homepage only (not the root layout) — the FAQPage and
 * ProfilePage nodes describe content that only exists on this page, and
 * Google's structured-data policy requires markup to match what the page
 * actually shows. Putting it in the layout would stamp every /blog route
 * with a FAQ it doesn't have.
 */
function buildJsonLd() {
  const personId = absolute('/#person');
  const websiteId = absolute('/#website');
  const employerId = `${site.employer.url}#organization`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: site.name,
        givenName: 'Milan',
        familyName: 'Bomjan Tamang',
        jobTitle: currentRole?.role ?? site.role,
        description: DESCRIPTION,
        url: site.url,
        image: {
          '@type': 'ImageObject',
          '@id': absolute('/#profile-photo'),
          url: absolute('/profile.jpg'),
          width: 400,
          height: 490,
          caption: site.name,
        },
        email: `mailto:${site.email}`,
        telephone: site.phoneE164,
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.base.city,
          addressCountry: site.base.countryCode,
        },
        homeLocation: {
          '@type': 'Place',
          name: `${site.base.city}, ${site.base.country}`,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: site.base.latitude,
            longitude: site.base.longitude,
          },
        },
        worksFor: { '@id': employerId },
        hasOccupation: {
          '@type': 'Occupation',
          name: site.role,
          occupationalCategory: '15-1253.00', // O*NET: Software QA Analysts and Testers
          skills: site.expertise.join(', '),
          occupationLocation: {
            '@type': 'City',
            name: `${site.employer.city}, ${site.employer.region}`,
          },
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: site.education.school,
          url: site.education.url,
        },
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'certificate',
          name: 'Certified Ethical Hacker (CEH) v10',
        },
        knowsAbout: site.expertise,
        knowsLanguage: [
          { '@type': 'Language', name: 'English' },
          { '@type': 'Language', name: 'Nepali' },
        ],
        sameAs: [site.socials.github, site.socials.linkedin, site.socials.facebook, site.socials.instagram],
      },
      {
        '@type': 'Organization',
        '@id': employerId,
        name: site.employer.name,
        url: site.employer.url,
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.employer.city,
          addressRegion: site.employer.regionCode,
          addressCountry: site.employer.countryCode,
        },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: site.url,
        name: `${site.name} — ${site.roleLong}`,
        description: DESCRIPTION,
        inLanguage: 'en',
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': absolute('/#webpage'),
        url: site.url,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
        mainEntity: { '@id': personId },
        primaryImageOfPage: { '@id': absolute('/#profile-photo') },
        inLanguage: 'en',
      },
      {
        // Mirrors the visible FAQ section (components/sections/FAQ.jsx) —
        // eligible for Google's FAQ rich result / "People also ask", and
        // read directly by AI answer engines (ChatGPT, Perplexity, AI
        // Overviews).
        '@type': 'FAQPage',
        '@id': absolute('/#faq'),
        url: absolute('/#faq'),
        inLanguage: 'en',
        isPartOf: { '@id': websiteId },
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Structured data must ship in the HTML for crawlers that do not
        // execute JS, so it is inlined rather than loaded via next/script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd()) }}
      />

      <a href="#main" className="skip-link">Skip to content</a>

      {/* <nav> and <footer> are siblings of <main>, not children of it —
          landmark nesting matters to both screen readers and crawlers. */}
      <Navbar />

      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Resume />
        <FAQ />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
