export interface NavItem {
  label: string
  to: string
}

export interface CompanyInfo {
  name: string
  tagline: string
  summary: string[]
  commitment: string
  groupProfile: string
  group: string
  phone: string
  email: string
  website: string
  /** Street-style address and its Google Plus Code. */
  address: string
  plusCode: string
  mapsLink: string
  mapsEmbed: string
}

export interface Service {
  slug: string
  title: string
  summary: string
  /** Local image path under /public, if the profile provides a relevant photo. */
  image?: string
}

export interface ContactPayload {
  name: string
  email: string
  phone: string
  service: string
  reason: string
  message: string
}
