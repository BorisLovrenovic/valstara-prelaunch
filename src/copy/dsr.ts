export const dsrCopy = {
  title: 'Your data',
  description: 'Request a copy of your data or erase your waitlist record.',
  export: {
    heading: 'Download your data',
    body: 'Confirm to download the data held about your waitlist record.',
    button: 'Download my data',
    subject: 'Your Valstara data download link',
    preheader: 'Confirm your request to download your data.',
    // The email's heading and first line (founder decision 2026-12-12).
    emailHeading: 'Download your data',
    emailLine: 'You asked for a copy of the data Valstara holds about you.',
  },
  delete: {
    heading: 'Erase your data',
    body: 'Confirm to stop processing your waitlist record and request erasure. The privacy notice explains the retained award records, backups and delivery logs.',
    button: 'Request erasure',
    subject: 'Confirm your Valstara erasure request',
    preheader: 'Confirm your request to erase your waitlist record.',
    emailHeading: 'Confirm your erasure request',
    emailLine: 'You asked us to erase your Valstara waitlist record.',
  },
  emailBody:
    'Use the button below to continue. The link works for 24 hours. If you didn’t ask for this, you can ignore this email and nothing will change.',
  accepted:
    'If this address has a waitlist record, we will email a confirmation link.',
  pending:
    'If your erasure request was confirmed, processing has stopped and deletion is in progress.',
  exportUsed:
    'This link has already been used. Request another link if you need a new copy.',
  invalid:
    'This link is not available. Request another link using your email address.',
  unavailable:
    'We cannot complete this request right now. Please try again shortly.',
  rateLimited: 'Too many attempts. Please try again in 15 minutes.',
  challengeFailed: 'That did not go through. Please try again.',
  request: 'Email me a confirmation link',
  email: 'Email address',
  noJavaScript: 'Enable JavaScript to request a confirmation link.',
  privacy: 'Read the privacy notice',
} as const;
