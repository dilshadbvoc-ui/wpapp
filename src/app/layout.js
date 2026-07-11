import './globals.css';

export const metadata = {
  title: 'Student Registration - World Passport',
  description: 'Apply for academic programs via World Passport Student Registration Portal',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,        // Allow user zoom for accessibility
  viewportFit: 'cover',   // Respect notch safe-areas on iOS
  themeColor: '#102a43',  // Browser chrome colour on mobile
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="HandheldFriendly" content="True" />
        <meta name="MobileOptimized" content="320" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
