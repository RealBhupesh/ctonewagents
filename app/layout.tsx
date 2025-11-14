import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { MotionProvider } from '@/components/motion-provider';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Binix | Innovative IT Services & Digital Transformation',
  description:
    'Binix delivers innovative IT services, digital transformation, and creative technology solutions for forward-thinking brands.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${manrope.variable} font-sans bg-bg text-foreground`}> 
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <MotionProvider>
            <div className="relative">
              <Navbar />
              <main className="pt-6">{children}</main>
              <Footer />
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
