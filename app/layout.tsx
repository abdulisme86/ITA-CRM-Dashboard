import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'ITA CRM Dashboard — PT Inovasi Teknik Asia',
  description: 'Executive CRM Sales Performance Dashboard for PT Inovasi Teknik Asia — WIN · BUILD · SCALE',
  openGraph: {
    title: 'ITA CRM Dashboard — PT Inovasi Teknik Asia',
    description: 'Executive CRM Sales Performance Dashboard for PT Inovasi Teknik Asia — WIN · BUILD · SCALE',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ITA CRM Dashboard — PT Inovasi Teknik Asia',
    description: 'Executive CRM Sales Performance Dashboard for PT Inovasi Teknik Asia — WIN · BUILD · SCALE',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
