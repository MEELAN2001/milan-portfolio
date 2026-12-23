import { site } from './site';

/**
 * Phrased the way people (and AI answer engines — ChatGPT, Perplexity,
 * Google AI Overviews) actually ask. Answers mirror the facts already
 * stated in site.js/experience.js so nothing here can drift from the rest
 * of the page. Also feeds the FAQPage JSON-LD in layout.js.
 */
export const faqs = [
  {
    question: `Who is ${site.name}?`,
    answer: `${site.name} is a ${site.role} based in ${site.base.city}, ${site.base.country}. He currently works remotely for ${site.employer.name} in ${site.employer.city}, ${site.employer.region}, building test automation with Playwright, API testing, and performance testing with K6 and JMeter.`,
  },
  {
    question: `Is ${site.shortName} available for freelance or contract QA automation work?`,
    answer: `Yes. Alongside his full-time role, Milan is open to remote QA automation, SDET, and freelance testing engagements, typically committing around 4-5 hours a day to side work. The fastest way to reach him is ${site.email}.`,
  },
  {
    question: `Where is ${site.shortName} located, and does he work with US-based teams?`,
    answer: `Milan is based in ${site.base.city}, ${site.base.country}, and works remotely with a distributed US team, overlapping with US hours for his current role at ${site.employer.name} (${site.employer.city}, ${site.employer.region}).`,
  },
  {
    question: 'What test automation tools and frameworks does Milan use?',
    answer: 'His core stack is Playwright and Cypress with JavaScript, built around the Page Object Model for scalable, maintainable test architecture. He also automates API testing with Postman and performance/load testing with K6 and JMeter.',
  },
  {
    question: 'Does Milan integrate test automation into CI/CD pipelines?',
    answer: 'Yes — he builds and maintains automated regression suites inside CI/CD workflows (GitHub Actions, Jenkins) so failures surface on every pull request instead of during release.',
  },
  {
    question: 'Does Milan have a background in security or penetration testing?',
    answer: 'Yes. Before moving into QA automation, Milan completed an Ethical Hacking internship covering web and application penetration testing, SQL injection, and OWASP Top 10 testing with Burp Suite, Nmap, and Kali Linux. He brings that security-first lens to test design today.',
  },
  {
    question: `What is ${site.shortName}'s educational background?`,
    answer: `Milan is completing a B.Sc. in Computer Science and Information Technology at ${site.education.school} in ${site.base.city}, ${site.base.country}.`,
  },
  {
    question: `How can I contact ${site.shortName} or view his resume?`,
    answer: `Email ${site.email} or call ${site.phone}. His resume is downloadable from this site, and his code is on GitHub at ${site.socials.github}.`,
  },
];
