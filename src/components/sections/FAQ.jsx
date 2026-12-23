'use client';

import { Plus } from 'lucide-react';
import SectionTitle from '@/components/ui/SectionTitle';
import { RevealGroup, RevealItem, revealItem } from '@/components/motion/Reveal';
import { faqs } from '@/data/faq';

export default function FAQ() {
  return (
    <section id="faq">
      <SectionTitle num="05" title="FAQ" />

      <RevealGroup as="div" className="faq-list" stagger={0.06}>
        {faqs.map((item) => (
          <RevealItem key={item.question} variants={revealItem} className="faq-item">
            <details>
              <summary>
                <span>{item.question}</span>
                <Plus className="faq-icon" size={18} strokeWidth={2} aria-hidden="true" />
              </summary>
              <p>{item.answer}</p>
            </details>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
