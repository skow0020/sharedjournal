'use client'

import { SignInButton, SignUpButton } from '@clerk/nextjs'

import { Button } from '@/components/ui/button'

export function LandingHeroCta() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <SignUpButton mode="modal" forceRedirectUrl="/auth/transition">
        <Button className="h-12 rounded-full px-7 text-base">Get started free</Button>
      </SignUpButton>
      <SignInButton mode="modal" forceRedirectUrl="/auth/transition">
        <Button variant="outline" className="h-12 rounded-full px-7 text-base">
          Sign in
        </Button>
      </SignInButton>
    </div>
  )
}
