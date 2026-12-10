import { ChevronDown } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { HtmlContent } from '@/components/ui/html-content';

import type { FaqItem } from './types';

/** Akordeon FAQ berbasis <details> (aksesibel, bisa dibuka dengan keyboard tanpa skrip tambahan). */
export function FaqAccordion({ faqs, showCategory = false }: { faqs: FaqItem[]; showCategory?: boolean }) {
    return (
        <div className="card divide-y divide-line">
            {faqs.map((faq) => (
                <details key={faq.id} id={`faq-${faq.id}`} className="faq-item group px-5 py-1 sm:px-6">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold text-fg hover:text-primary [&::-webkit-details-marker]:hidden">
                        <span className="flex flex-col gap-1.5">
                            {showCategory && (
                                <Badge tone="neutral" className="self-start">
                                    {faq.categoryLabel}
                                </Badge>
                            )}
                            {faq.question}
                        </span>
                        <ChevronDown className="size-4 shrink-0 text-subtle transition-transform duration-300 group-open:rotate-180" aria-hidden />
                    </summary>
                    <HtmlContent html={faq.answer} className="pb-4 text-sm text-muted" />
                </details>
            ))}
        </div>
    );
}
