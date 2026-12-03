import type { LegalDocument } from '../types/legal'

// Sample text (SMW-69); only real features and the agreed product rules
export const termsOfUse: LegalDocument = {
  title: 'Terms of Use',
  lastUpdated: '2026-12-03',
  sections: [
    {
      id: 'about',
      title: 'About these terms',
      paragraphs: [
        'Start My Wedding is a platform for planning weddings in Sri Lanka. Couples use it to plan their wedding and book vendors. Vendors use it to show their services and manage bookings.',
        'These terms explain the rules for using the platform. By creating an account or using the site, you agree to them.',
      ],
    },
    {
      id: 'who-can-use',
      title: 'Who can use Start My Wedding',
      paragraphs: [
        'Anyone can browse the vendor marketplace, the gallery and the forum without an account. To do more, you need an account with one of these roles:',
      ],
      bullets: [
        'Couple: plans the wedding, books vendors, manages guests and posts in the gallery and forum.',
        'Vendor: a wedding business that lists its services and packages and handles bookings. Wedding astrologers join as vendors.',
        'Admin: our own team. Admin accounts are created by us only; nobody can sign up as an admin.',
      ],
    },
    {
      id: 'accounts',
      title: 'Your account',
      paragraphs: [
        'Everyone signs in on the same login page. Couples can also sign in with Google. Vendors sign in with their email and password.',
        'When you sign up, we send a code by email or SMS to confirm your account. You can also turn on two-step login, which sends a code to your email each time you sign in.',
        'Please give accurate details and keep your password safe. You are responsible for what happens in your account.',
      ],
    },
    {
      id: 'vendors',
      title: 'Vendor profiles and packages',
      paragraphs: [
        'Vendors must describe their business, services and prices honestly. Our admins review vendor accounts. These rules apply to vendor profiles and packages:',
      ],
      bullets: [
        'A vendor chooses a category when signing up and cannot change it later.',
        'The location is shown as a district.',
        'The Free plan allows 3 public packages. The paid Pro plan allows 6 packages and adds promotion.',
        'Vendors can send a couple a private custom package. It is not shown publicly and does not count towards the limit.',
        'Each package can be edited only 2 times per calendar month. Publishing, unpublishing and editing private packages do not count.',
        'Once a package has a confirmed booking, it is locked. It cannot be edited or deleted, only unpublished and published again.',
        'Deleted packages are removed from the site but kept in our records.',
        'A vendor cannot delete their profile while they have upcoming confirmed bookings.',
      ],
    },
    {
      id: 'bookings-payments',
      title: 'Bookings and advance payments',
      paragraphs: ['Bookings work like this:'],
      bullets: [
        'A couple sends a booking request for a package. The vendor accepts it first.',
        'The couple then pays an advance through the platform. The vendor sets the advance at 10–20% of the package price.',
        'The advance can only be paid between 30 and 14 days before the wedding.',
        'The first couple to pay the advance confirms the date with that vendor. Unpaid bookings do not hold the date.',
        'Unpaid bookings expire 14 days before the wedding.',
        'Payments are processed by PayHere. We do not see or store your card details.',
        'We hold the advance and an admin releases it to the vendor after the wedding.',
      ],
    },
    {
      id: 'gallery-forum',
      title: 'Gallery, forum and reviews',
      paragraphs: [
        'You are responsible for what you post. Only post photos and text that you have the right to share.',
      ],
      bullets: [
        'Gallery: couples with at least one booking (paid or not) can share one post about their wedding. Every new post and every edit is checked by an admin first, and only approved posts are shown. Vendors cannot post in the gallery.',
        'Tagging: a couple can only tag vendors they have a confirmed booking with.',
        'Reviews: reviews live in the forum’s "Vendor reviews" category and also appear on the vendor’s public profile. Only couples who paid an advance to a vendor through the platform can review that vendor. Vendors can reply.',
        'Forum: posts must follow the acceptable use rules below. Our admins can remove posts that break them.',
      ],
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable use',
      paragraphs: ['When you use Start My Wedding, do not:'],
      bullets: [
        'give false information or pretend to be someone else',
        'post fake or misleading reviews',
        'harass, threaten or insult other people',
        'post advertising or spam',
        'share other people’s personal details without their permission',
        'try to access other people’s accounts or data, or to break the site’s security',
      ],
    },
    {
      id: 'vendor-services',
      title: 'Vendors’ services',
      paragraphs: [
        'Vendors are separate businesses. They provide their own services, and the vendor is responsible for the service they deliver.',
        'Start My Wedding helps couples find and book vendors, but we do not promise the quality of any vendor’s service.',
      ],
    },
    {
      id: 'ask-ai',
      title: 'Ask AI',
      paragraphs: [
        'Couples can use Ask AI to create a wedding task list. It only creates the task list; you choose your vendors yourself.',
        'AI suggestions can be wrong or incomplete, so please check them before you rely on them.',
      ],
    },
    {
      id: 'support',
      title: 'Support',
      paragraphs: [
        'Couples and vendors can open a support ticket from the Support page in their dashboard. Visitors can use the contact form.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes to these terms',
      paragraphs: [
        'We may update these terms. When we do, we change the "Last updated" date at the top of this page.',
      ],
    },
    {
      id: 'contact',
      title: 'Contact us',
      paragraphs: ['Questions about these terms?'],
      showContactLinks: true,
    },
  ],
}
