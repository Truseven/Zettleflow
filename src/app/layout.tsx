
import type {Metadata} from 'next';
import { Geist, Geist_Mono } from 'next/font/google'; // Corrected: these are local font objects
import './globals.css';

const geistSans = Geist({ // Correct usage for next/font/local
  variable: '--font-geist-sans',
  subsets: ['latin'], // if applicable, usually for google fonts
  // weight: ['400', '500', '700'] // if specific weights needed
});

const geistMono = Geist_Mono({ // Correct usage for next/font/local
  variable: '--font-geist-mono',
  subsets: ['latin'], // if applicable
  // weight: ['400'] // if specific weights needed
});

export const metadata: Metadata = {
  title: 'ZettelFlow',
  description: 'Organize your thoughts with ZettelFlow, a Zettelkasten-based note-taking app.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning> {/* suppressHydrationWarning if theme persistence causes issues */}
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
