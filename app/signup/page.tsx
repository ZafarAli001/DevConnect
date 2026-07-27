import type { Metadata } from 'next'
import { LoginShowcase } from '@/components/login-showcase'
import { SignupForm } from '@/components/signup-form'

export const metadata: Metadata = {
  title: 'Sign up · DevConnect',
  description: 'Join DevConnect — the network for developers.',
}

export default function SignupPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <LoginShowcase />
      <SignupForm />
    </main>
  )
}
