import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/lib/store';
import { Sidebar } from '@/components/Sidebar';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Upwork AI Monitor',
  description: 'Real-time Upwork job monitoring and AI proposal intelligence dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans antialiased" suppressHydrationWarning>
        <AppProvider>
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-zinc-950">
            {children}
          </main>
        </AppProvider>
      </body>
    </html>
  );
}
