import type { Metadata } from 'next'
import { ClerkProvider, GoogleOneTap } from '@clerk/nextjs'
import { Caveat, Fraunces, Nunito_Sans } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { AuthHeader } from '@/components/auth-header'
import { ThemeProvider } from '@/components/theme-provider'

const bodyFont = Nunito_Sans({
  variable: '--font-body',
  subsets: ['latin'],
})

const headingFont = Fraunces({
  variable: '--font-display',
  subsets: ['latin'],
})

const handFont = Caveat({
  variable: '--font-script',
  subsets: ['latin'],
})

const clerkAppearance = {
  variables: {
    colorPrimary: 'var(--primary)',
    colorPrimaryForeground: 'var(--primary-foreground)',
    colorBackground: 'var(--card)',
    colorForeground: 'var(--foreground)',
    colorMutedForeground: 'var(--muted-foreground)',
    colorInput: 'var(--card)',
    colorInputForeground: 'var(--foreground)',
    colorNeutral: 'var(--foreground)',
    colorDanger: 'var(--destructive)',
    colorRing: 'var(--ring)',
    fontFamily: 'var(--font-body)',
    borderRadius: 'var(--radius)',
  },
}

export const metadata: Metadata = {
  title: 'SharedJournal',
  description: 'Private and shared journals in one place.',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider afterSignOutUrl="/auth/sign-out" appearance={clerkAppearance}>
      <html
        lang="en"
        className={`${bodyFont.variable} ${headingFont.variable} ${handFont.variable}`}
        suppressHydrationWarning
      >
        <body className="antialiased" suppressHydrationWarning>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AuthHeader />
            <GoogleOneTap
              signInForceRedirectUrl="/auth/transition"
              signUpForceRedirectUrl="/auth/transition"
            />
            {children}
          </ThemeProvider>
          <SpeedInsights />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  )
}
