import { Section } from '@/components/ui/Section';
import { ContactBlock } from './ContactSection';

/** The home page Contact section: bg-1, with the enquiry form and direct contact rows. */
export function ContactSectionWrap() {
  return (
    <Section id="contact" tone="alt" snap aria-labelledby="contact-title">
      <ContactBlock level={2} />
    </Section>
  );
}
