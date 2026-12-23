import { company } from '~/data/company'
import { services } from '~/data/services'

type PageSeo = {
  title: string
  description: string
  /** The page's one official address, e.g. /about. Search engines file variants (/About, /about/, ?utm=…) under it. */
  path: string
  /** Full address of a picture for link previews. Defaults to the Wood Zone picture. */
  image?: string
  /** schema.org facts about the page, for search engines. */
  schema?: Record<string, unknown>[]
}

/** Address of a page on the live site, used wherever a full link is required. */
export const useSiteUrl = () => {
  const site = (useRuntimeConfig().public.siteUrl || useRequestURL().origin).replace(/\/+$/, '')
  return (path: string) => site + path
}

/** Title, description, official address, link preview and structured data for a public page. */
export const usePageSeo = (page: MaybeRefOrGetter<PageSeo>) => {
  const siteUrl = useSiteUrl()
  const seo = computed(() => toValue(page))
  const image = computed(() => seo.value.image ?? siteUrl('/images/share.jpg'))

  useSeoMeta({
    title: () => seo.value.title,
    description: () => seo.value.description,
    ogTitle: () => seo.value.title,
    ogDescription: () => seo.value.description,
    ogUrl: () => siteUrl(seo.value.path),
    ogImage: () => image.value,
    ogImageAlt: 'Wood Zone',
    twitterCard: 'summary_large_image'
  })
  useHead({
    link: [{ rel: 'canonical', href: () => siteUrl(seo.value.path) }],
    script: () =>
      seo.value.schema?.length
        ? [
            {
              key: 'schema',
              type: 'application/ld+json',
              // "<" is escaped so text typed in the dashboard can never close the script tag.
              innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.value.schema }).replace(/</g, '\\u003c')
            }
          ]
        : []
  })
}

/** The company as a local business, plus the site's name. Facts come from the company data only. */
export const useBusinessSchema = () => {
  const siteUrl = useSiteUrl()
  return [
    {
      '@type': 'HomeAndConstructionBusiness',
      '@id': siteUrl('/#business'),
      name: company.name,
      description: company.summary[0],
      url: siteUrl('/'),
      logo: siteUrl('/images/logo/logo-dark.png'),
      image: siteUrl('/images/share.jpg'),
      telephone: company.phone,
      email: company.email,
      address: { '@type': 'PostalAddress', streetAddress: '8th Circle', addressLocality: 'Amman', addressCountry: 'JO' },
      geo: { '@type': 'GeoCoordinates', latitude: 31.964712, longitude: 35.843891 },
      hasMap: company.mapsLink,
      parentOrganization: { '@type': 'Organization', name: 'AL Hammam Group' },
      makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.summary } }))
    },
    { '@type': 'WebSite', '@id': siteUrl('/#website'), name: company.name, url: siteUrl('/'), publisher: { '@id': siteUrl('/#business') } }
  ]
}
