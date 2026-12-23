<script setup lang="ts">
const { data: company } = await useCompany()

const sections = [
  { id: 'about', title: 'About these terms' },
  { id: 'information', title: 'Information on this site' },
  { id: 'quotations', title: 'Enquiries and quotations' },
  { id: 'fair-use', title: 'Using the site fairly' },
  { id: 'content', title: 'Photos, videos and text' },
  { id: 'other-sites', title: 'Links to other sites' },
  { id: 'liability', title: 'Our responsibility' },
  { id: 'privacy', title: 'Your privacy' },
  { id: 'law', title: 'Governing law' },
  { id: 'changes', title: 'Changes to these terms' },
  { id: 'contact', title: 'Contact us' }
]

usePageSeo({
  title: 'Terms and conditions | Wood Zone',
  description: 'The terms for using the Wood Zone website, including how enquiries, quotations and project photos are treated.',
  path: '/terms'
})
</script>

<template>
  <LegalPage
    title="Terms and conditions"
    intro="The terms that apply when you use this website."
    updated="24 December 2026"
    :sections="sections"
  >
    <template #about>
      <p>
        This website is run by Wood Zone, part of {{ company?.group }}. By using it, you accept these terms. If you don’t agree with
        them, please don’t use the site.
      </p>
      <p>These terms cover the website only. Woodwork we design, make or install for you is covered by the separate agreement we sign with you.</p>
    </template>

    <template #information>
      <p>
        We describe our services and past projects as accurately as we can, but the site is a general introduction. It isn’t technical
        advice for your building.
      </p>
      <p>
        Wood is a natural material, and screens show colours differently. Grain, colour and finish in your project may not match a photo
        exactly. Please rely on the samples, drawings and specifications agreed for your project.
      </p>
    </template>

    <template #quotations>
      <p>
        Nothing on this site is an offer or a fixed price. Sending us an enquiry doesn’t commit you to anything, and it doesn’t commit us
        to take on the work.
      </p>
      <p>A project starts only when you and Wood Zone have agreed its scope, price and schedule in writing.</p>
    </template>

    <template #fair-use>
      <p>Please don’t:</p>
      <ul>
        <li>send false, unlawful or offensive messages, or bulk advertising, through the contact form</li>
        <li>pretend to be someone else</li>
        <li>try to get into the private parts of the site, or disrupt or overload it</li>
        <li>copy the site’s content in bulk with automated tools</li>
      </ul>
      <p>We may block anyone who does.</p>
    </template>

    <template #content>
      <p>
        The photos, videos, text, designs and logos on this site belong to Wood Zone, AL Hammam Group or their respective owners.
        You’re welcome to view them, share links to our pages, and save or print a page to plan your own project.
      </p>
      <p>For any other use, including advertising or presenting the work as your own, please get our written permission first.</p>
    </template>

    <template #other-sites>
      <p>
        Some links and features, such as the map, come from other companies. We don’t control their sites, and their own terms and privacy
        policies apply when you use them.
      </p>
    </template>

    <template #liability>
      <p>
        We work to keep the site available and correct, but we can’t promise that it will never be interrupted or contain a mistake. We may
        change or remove pages at any time.
      </p>
      <p>
        As far as the law allows, we aren’t responsible for losses caused by relying only on this website, or by the site being unavailable.
        Nothing in these terms limits a responsibility that the law doesn’t allow us to limit, or our obligations under a signed project agreement.
      </p>
    </template>

    <template #privacy>
      <p>Our <NuxtLink to="/privacy">privacy policy</NuxtLink> explains what we collect when you visit the site or contact us, and what you can ask us to do with it.</p>
    </template>

    <template #law>
      <p>These terms follow the laws of the Hashemite Kingdom of Jordan. The courts of Amman will hear any dispute that we can’t settle together.</p>
    </template>

    <template #changes>
      <p>We may update these terms. The date at the top shows the latest version, which applies from the day it is published.</p>
    </template>

    <template #contact>
      <p>
        Email <a :href="`mailto:${company?.email}`">{{ company?.email }}</a>, call <a :href="`tel:${company?.phone}`">{{ company?.phone }}</a>
        or use the <NuxtLink to="/contact">contact page</NuxtLink>. Our address is {{ company?.address }}.
      </p>
    </template>
  </LegalPage>
</template>
