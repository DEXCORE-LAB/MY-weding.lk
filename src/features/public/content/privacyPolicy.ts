import type { LegalDocument } from '../types/legal'

// Sample text (SMW-69); only real features and the agreed product rules
export const privacyPolicy: LegalDocument = {
  title: 'Privacy Policy',
  lastUpdated: '2026-12-03',
  sections: [
    {
      id: 'about',
      title: 'About this policy',
      paragraphs: [
        'Start My Wedding is a platform for planning weddings in Sri Lanka. Couples use it to plan their wedding and book vendors. Vendors use it to show their services and manage bookings.',
        'This policy explains what information we collect, why we use it, who we share it with and the choices you have.',
      ],
    },
    {
      id: 'what-we-collect',
      title: 'What we collect',
      paragraphs: ['We collect the information you give us when you use the platform:'],
      bullets: [
        'Account details: your name, email address and password (stored in a protected, hashed form). If you choose to get your sign-up code by SMS, also your phone number. If you sign in with Google, we get your name and email address from Google.',
        'Vendor business details: business name, category, district, packages and prices.',
        'Wedding planning data: your wedding date, tasks and budget, and the requests you type into Ask AI to create your task list.',
        'Guest lists: your guests’ names and contact details, invitations, RSVP replies and table assignments.',
        'Bookings and payments: the vendors and packages you book, advance amounts and payment status. We do not receive your card details.',
        'Messages: chats between couples and vendors, and your support tickets.',
        'Contact form messages: your name, email address, subject and message.',
        'Gallery photos, forum posts, reviews and replies that you post.',
      ],
    },
    {
      id: 'guest-details',
      title: 'Your guests’ details',
      paragraphs: [
        'When you add guests, you share their details with us. Please only add people who are happy for you to do so.',
        'We use guest details only to send your invitations, collect RSVPs and help you assign tables. Guests answer through a personal RSVP link and do not need an account.',
      ],
    },
    {
      id: 'how-we-use',
      title: 'How we use your information',
      paragraphs: ['We use your information to:'],
      bullets: [
        'create and secure your account, including sign-up codes and optional two-step login by email',
        'show vendor profiles and packages in the marketplace',
        'handle booking requests, advance payments and the release of funds to vendors after the wedding',
        'let couples and vendors message each other',
        'send you notifications about your bookings, payments and messages',
        'review gallery posts before they are shown, and keep the forum safe',
        'answer your support tickets and contact form messages',
      ],
    },
    {
      id: 'sharing',
      title: 'Who we share it with',
      paragraphs: [
        'We do not sell your information. We do not show ads.',
        'We share information only where it is needed to run the platform:',
      ],
      bullets: [
        'Vendors you contact or book: they see your name, your booking details, your wedding date and your messages to them.',
        'PayHere: our payment provider processes advance payments. You enter your card details on PayHere, and we never see or store them.',
        'Email and SMS services: we use them to send sign-up codes, login codes and notifications.',
        'File storage: photos and other files are kept with our cloud storage provider.',
        'Our admins: they review gallery posts and vendor accounts, release payments to vendors and answer support tickets.',
        'Everyone: approved gallery posts, forum posts, reviews and vendor profiles are public on the site.',
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and browser storage',
      paragraphs: ['We keep this to a minimum:'],
      bullets: [
        'A secure login cookie keeps you signed in. Your browser’s scripts cannot read it.',
        'Your light or dark theme choice is saved in your browser, so the site remembers it next time.',
      ],
    },
    {
      id: 'storage-security',
      title: 'Where we store data and how we protect it',
      paragraphs: [
        'Account and planning data is stored in our databases. Photos and other files are stored in a private cloud storage bucket. They are shown through links that expire after a short time.',
        'Passwords are stored only in a hashed form. Each person can only see and change the data their role allows.',
      ],
    },
    {
      id: 'keeping-deleting',
      title: 'Keeping and deleting your data',
      paragraphs: [
        'We keep your information while your account is active, and for as long as it is needed for your bookings and payments.',
        'To ask us to delete your account or data, contact us. Vendors cannot delete their profile while they have upcoming confirmed bookings.',
      ],
    },
    {
      id: 'your-choices',
      title: 'Your choices',
      paragraphs: ['You can:'],
      bullets: [
        'update your account details in your profile',
        'turn on two-step login by email',
        'choose a light or dark theme',
        'ask us for a copy of your data, or ask us to correct or delete it',
      ],
    },
    {
      id: 'children',
      title: 'Children',
      paragraphs: ['Start My Wedding is not intended for children.'],
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      paragraphs: [
        'We may update this policy. When we do, we change the "Last updated" date at the top of this page.',
      ],
    },
    {
      id: 'contact',
      title: 'Contact us',
      paragraphs: ['Questions about this policy or your data?'],
      showContactLinks: true,
    },
  ],
}
