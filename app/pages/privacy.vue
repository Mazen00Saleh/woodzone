<script setup lang="ts">
// This page describes what the site really does. Update it (and the date) whenever that changes: a new form field,
// a new outside service (see server/plugins/csp.ts), or a different place where enquiries are stored.
const { data: company } = await useCompany()

const sections = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'what-we-collect', title: 'What we collect' },
  { id: 'why', title: 'Why we use it' },
  { id: 'how-long', title: 'How long we keep it' },
  { id: 'who-else', title: 'Who else handles it' },
  { id: 'abroad', title: 'Where it is stored' },
  { id: 'cookies', title: 'Cookies' },
  { id: 'security', title: 'How we protect it' },
  { id: 'your-rights', title: 'Your rights' },
  { id: 'children', title: 'Children' },
  { id: 'changes', title: 'Changes to this policy' }
]

usePageSeo({
  title: 'Privacy policy | Wood Zone',
  description: 'What personal information the Wood Zone website collects, why, how long it is kept, and how to have it corrected or deleted.',
  path: '/privacy'
})
</script>

<template>
  <LegalPage
    title="Privacy policy"
    intro="What this website collects about you, why, and how to have it corrected or deleted."
    updated="24 December 2026"
    :sections="sections"
  >
    <template #who-we-are>
      <p>
        This website is run by Wood Zone, part of {{ company?.group }}. We decide how the personal information described here is
        used, and we are responsible for it.
      </p>
      <p>
        For anything about your information, email <a :href="`mailto:${company?.email}`">{{ company?.email }}</a> or call
        <a :href="`tel:${company?.phone}`">{{ company?.phone }}</a>. Our address is {{ company?.address }}.
      </p>
    </template>

    <template #what-we-collect>
      <p>You can browse the whole site without giving us your name or contact details.</p>
      <p><strong>When you send the contact form</strong>, we save:</p>
      <ul>
        <li>your name and email address, and your phone number if you give it</li>
        <li>your reason for writing, the service you choose and your message</li>
        <li>the date and time you sent it</li>
        <li>a scrambled code made from your internet (IP) address, which lets us limit repeated messages. We do not save the address itself with your message</li>
        <li>a spam score, worked out automatically from what you wrote</li>
      </ul>
      <p>Please don’t put sensitive information, such as ID or bank details, in your message.</p>
      <p><strong>When you call or email us</strong>, we receive your number or address and whatever you tell us.</p>
      <p>
        <strong>When you visit any page</strong>, the companies that deliver the site receive technical details that every browser
        sends, such as your IP address and browser type. We also see visit statistics, such as which pages are viewed and how
        quickly they load. We don’t use them to identify you.
      </p>
    </template>

    <template #why>
      <ul>
        <li>To answer your enquiry, prepare a quotation and discuss your project. We do this with your consent, which you give when you send us the form.</li>
        <li>To keep the site safe and block spam and automated messages.</li>
        <li>To see how the site is used and make it better.</li>
      </ul>
      <p>
        The spam score only sorts messages. Ones that look like advertising go to a separate list, which our team can still read.
        Nothing else about you is decided automatically.
      </p>
      <p>We don’t sell your information, show you advertising or add you to a mailing list.</p>
    </template>

    <template #how-long>
      <p>
        We keep contact form messages for up to 12 months after our last contact with you, then delete them. If your enquiry becomes
        a project, we keep what we need for the work, its warranty and our legal and accounting records.
      </p>
      <p>You can ask us to delete your message sooner.</p>
    </template>

    <template #who-else>
      <p>Your enquiry is read by the people at Wood Zone and AL Hammam Group who deal with it. These companies provide the services the site runs on:</p>
      <ul>
        <li>
          <strong>Supabase</strong> stores contact form messages in its database, and stores and delivers our project photos and videos. Your
          browser connects to Supabase to load them, so Supabase receives your IP address.
          <a href="https://supabase.com/privacy" target="_blank" rel="noopener">Supabase privacy policy</a>
        </li>
        <li>
          <strong>Cloudflare</strong> delivers the site and measures visits. Its Turnstile check, on the contact page, looks at
          technical signals such as your IP address and browser to tell people from bots.
          <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare privacy policy</a> and
          <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener">Turnstile details</a>
        </li>
        <li>
          <strong>Google</strong> provides the site’s fonts and the map on the contact page. Your browser connects to Google to load them, so
          Google receives your IP address.
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google privacy policy</a>
        </li>
      </ul>
      <p>We share your information with anyone else only if you agree or the law requires it.</p>
    </template>

    <template #abroad>
      <p>
        Contact form messages are stored in Frankfurt, Germany. Supabase, Cloudflare and Google run networks in many countries, so the technical
        details they receive may also be handled outside Jordan. By sending the form, you agree to your message being stored outside
        Jordan in this way. If you would rather not, call us instead.
      </p>
    </template>

    <template #cookies>
      <p>We don’t set advertising or tracking cookies. The only cookies of our own keep our staff signed in to the site’s private dashboard.</p>
      <p>
        Cloudflare may set a cookie that is needed for security, and Google may set its own cookies when the map on the contact page
        loads. You can block or delete cookies in your browser, and the rest of the site will still work.
      </p>
    </template>

    <template #security>
      <p>
        The site only works over an encrypted connection. Contact form messages can be opened only by staff with a dashboard account,
        and they are never shown publicly. No system is perfectly secure, but if a serious breach affected your information, we would
        tell you and the authorities as the law requires.
      </p>
    </template>

    <template #your-rights>
      <p>Under Jordan’s Personal Data Protection Law No. 24 of 2023, you can ask us to:</p>
      <ul>
        <li>show you the information we hold about you and give you a copy</li>
        <li>correct, update or add to it</li>
        <li>delete or hide it</li>
        <li>limit what we use it for, or stop a use you object to</li>
        <li>pass a copy to another organisation</li>
      </ul>
      <p>You can also withdraw your consent at any time. We will then stop using your message and delete it, unless the law requires us to keep it.</p>
      <p>
        Email <a :href="`mailto:${company?.email}`">{{ company?.email }}</a> to make a request or a complaint. It’s free. We may ask you to
        confirm who you are first. If you’re not satisfied with our answer, you can complain to the personal data protection unit at Jordan’s
        Ministry of Digital Economy and Entrepreneurship.
      </p>
    </template>

    <template #children>
      <p>
        This site is meant for adults planning building work. If you’re under 18, please ask a parent or guardian to contact us for you.
        If a child has sent us their details, tell us and we will delete them.
      </p>
    </template>

    <template #changes>
      <p>
        If we change how we use your information, we will update this page and the date at the top. We will ask for your consent again
        before using information you have already sent us in a new way.
      </p>
    </template>
  </LegalPage>
</template>
