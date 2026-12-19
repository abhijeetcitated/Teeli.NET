import type { FAQItem } from '@/lib/blog';
import { renderInline } from './PostBody';

// Post FAQ as native <details> (same pattern as the homepage). Questions and answers are in the server HTML;
// no FAQPage structured data is emitted.
export default function PostFAQ({ faq }: { faq?: FAQItem[] }) {
  if (!faq || faq.length === 0) return null;

  return (
    <section aria-labelledby="faq" className="mt-12">
      <h2 id="faq" className="scroll-mt-20 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
        Questions
      </h2>
      <div className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
        {faq.map((item) => (
          <details key={item.question} className="py-4">
            <summary className="cursor-pointer text-base font-semibold text-zinc-900 transition-colors duration-150 hover:text-orange-700 sm:text-lg">
              {item.question}
            </summary>
            <p className="mt-2 text-base leading-[1.7] text-zinc-700">{renderInline(item.answer)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
