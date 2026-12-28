'use client'

import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'

export function AuthHeader() {
  const pathname = usePathname()

  if (pathname === '/auth/transition' || pathname === '/auth/sign-out') {
    return null
  }

  return (
    <header className="flex items-center justify-end gap-3 border-b border-dashed p-4">
      <ThemeToggle />
      <Show when="signed-out">
        <SignInButton mode="modal" forceRedirectUrl="/auth/transition">
          <Button variant="outline" className="rounded-full">
            Sign In
          </Button>
        </SignInButton>
        <SignUpButton mode="modal" forceRedirectUrl="/auth/transition">
          <Button className="rounded-full">Sign Up</Button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'w-10 h-10',
            },
          }}
        />
      </Show>
    </header>
  )
}
