import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { ChevronDownIcon } from 'lucide-react'

import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import type { JournalCollaborator } from '@/data/journals'
import { getToneClassName } from '@/lib/scrapbook-tone'
import { cn } from '@/lib/utils'

type CollaboratorsAccordionProps = {
  collaborators: JournalCollaborator[]
  maxVisible?: number
}

export function CollaboratorsAccordion({ collaborators, maxVisible }: CollaboratorsAccordionProps) {
  const visibleCollaborators =
    typeof maxVisible === 'number' ? collaborators.slice(0, maxVisible) : collaborators
  const hiddenCount = collaborators.length - visibleCollaborators.length

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="collaborators" className="border-none">
        <AccordionPrimitive.Header className="flex">
          <AccordionPrimitive.Trigger
            data-slot="accordion-trigger"
            className="text-muted-foreground rounded-sm py-1 text-sm font-semibold hover:underline disabled:pointer-events-none disabled:opacity-50 !inline-flex !w-auto !flex-none !justify-start !gap-1 pr-0 [&[data-state=open]>svg]:rotate-180"
          >
            Collaborators ({collaborators.length})
            <ChevronDownIcon
              className="pointer-events-none size-4 shrink-0 transition-transform duration-200"
              aria-hidden="true"
            />
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
        <AccordionContent>
          {visibleCollaborators.length > 0 ? (
            <ul className="text-muted-foreground space-y-1 text-sm">
              {visibleCollaborators.map((collaborator) => (
                <li
                  key={collaborator.id}
                  className={cn(getToneClassName(collaborator.id), 'flex items-center gap-2')}
                >
                  <span className="size-2.5 rounded-full bg-[var(--tone)]" aria-hidden="true" />
                  {collaborator.displayName || 'Unnamed user'}
                </li>
              ))}
              {hiddenCount > 0 ? <li>+{hiddenCount} more</li> : null}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">Not shared with anyone yet.</p>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
