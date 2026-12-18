import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { site } from '@/lib/site';
import './globals.css';
const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
export const metadata: Metadata = {
  metadataBase: new URL(site.url), title: 'Lugara Tech — Tecnologia que move o seu negócio',
  description: 'Desenvolvimento de sistemas, e-commerce, integrações e produtos SaaS. Da primeira ideia à evolução da sua operação, conte com a Lugara Tech.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pt_BR', siteName: site.name, url: site.url, title: 'Lugara Tech — Tecnologia que move o seu negócio', description: 'Sistemas, e-commerce e produtos digitais. Vamos construir o próximo passo do seu negócio.', images: [{url:'/logo.png', width:800, height:168, alt:site.name}] },
  icons: { icon: '/symbol.png' },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="pt-BR" className={font.variable}><body>{children}</body></html>;
}
