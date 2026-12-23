import type { NavItem } from '~/types'

export const mainNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' }
]

// Shown at the bottom of the footer only.
export const legalNav: NavItem[] = [
  { label: 'Privacy policy', to: '/privacy' },
  { label: 'Terms and conditions', to: '/terms' }
]
