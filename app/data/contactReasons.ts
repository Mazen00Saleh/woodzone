// "What brings you here?" choices on the contact form. Choosing "offering" sends the message to the
// dashboard's Filtered tab (no notification email), so sales pitches don't mix with real enquiries.
export const contactReasons = [
  { value: 'project', label: 'I have a woodwork project' },
  { value: 'offering', label: 'I’m offering a service or partnership' },
  { value: 'other', label: 'Something else' }
] as const

export type ContactReason = (typeof contactReasons)[number]['value']
export const reasonLabel = (value: string) => contactReasons.find((r) => r.value === value)?.label ?? value
