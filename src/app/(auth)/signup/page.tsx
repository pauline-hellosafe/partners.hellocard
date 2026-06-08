'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function SignupPage() {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      window.location.href = '/onboarding'
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-[#f8f8fb] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">H</span>
            </div>
            <span className="font-semibold text-gray-900">HelloCard Partners</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">Free to start, no credit card required</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Company name" type="text" placeholder="Hertz, Nomadic Matt, etc." required />
            <Input label="Work email" type="email" placeholder="you@company.com" required />
            <Input
              label="Website"
              type="url"
              placeholder="https://yoursite.com"
              hint="This will be your first authorized domain"
              required
            />
            <Input label="Password" type="password" placeholder="At least 8 characters" required />
            <Button type="submit" loading={loading} className="w-full mt-1">
              Create account
            </Button>
            <p className="text-xs text-center text-gray-400">
              By signing up you agree to our{' '}
              <Link href="/terms" className="underline">Terms</Link>
              {' '}and{' '}
              <Link href="/privacy" className="underline">Privacy Policy</Link>
            </p>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
