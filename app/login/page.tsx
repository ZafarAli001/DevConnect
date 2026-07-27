import type { Metadata } from 'next'
import { LoginShowcase } from '@/components/login-showcase'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Sign in · DevConnect',
  description: 'Welcome back to DevConnect — the network for developers.',
}

export default function LoginPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <LoginShowcase />
      <LoginForm />
    </main>
  )
}
