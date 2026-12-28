'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { LoaderCircleIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageFlairShell } from '@/components/page-flair-shell'

export default function AuthTransitionPage() {
  const router = useRouter()
  const { isLoaded, isSignedIn } = useAuth()

  useEffect(() => {
    if (!isLoaded) {
      return
    }

    if (isSignedIn) {
      router.replace('/dashboard')
      return
    }

    router.replace('/')
  }, [isLoaded, isSignedIn, router])

  return (
    <PageFlairShell contentClassName="flex min-h-screen max-w-4xl items-center justify-center py-8">
      <Card className="tape w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl">Signing you in</CardTitle>
          <CardDescription>Preparing your journal dashboard...</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center pb-8">
          <LoaderCircleIcon
            className="text-primary h-8 w-8 motion-safe:animate-spin"
            aria-hidden="true"
          />
          <span className="sr-only">Completing sign-in and redirecting to dashboard</span>
        </CardContent>
      </Card>
    </PageFlairShell>
  )
}
