'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../lib/supabase/client'

function getSafeNextPath(raw: string | null): string {
  if (!raw) return '/dashboard'
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/dashboard'
  return raw
}

interface AuthCallbackProps {
  fallbackPath?: string;
  errorPath?: string;
}

function AuthCallbackInner({ fallbackPath = '/dashboard', errorPath = '/login' }: AuthCallbackProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])

  const [status, setStatus] = useState<'working' | 'error'>('working')
  const [message, setMessage] = useState<string>('Completing sign-in…')

  const nextPath = useMemo(() => {
    const nextParam = searchParams.get('next') || searchParams.get('redirect_to')
    return getSafeNextPath(nextParam) || fallbackPath
  }, [searchParams, fallbackPath])

  useEffect(() => {
    const run = async () => {
      const error = searchParams.get('error') || searchParams.get('error_description')
      if (error) {
        setStatus('error')
        setMessage(error)
        return
      }

      const code = searchParams.get('code')

      let resolvedNextPath = nextPath
      if (!(searchParams.get('next') || searchParams.get('redirect_to'))) {
        try {
          const stored = globalThis.sessionStorage?.getItem('mw_oauth_next')
          if (stored) {
            resolvedNextPath = getSafeNextPath(stored)
            globalThis.sessionStorage?.removeItem('mw_oauth_next')
          }
        } catch {
          // ignore storage failures
        }
      }

      try {
        // If there is no code, just continue to the destination.
        if (!code) {
          router.replace(resolvedNextPath)
          router.refresh()
          return
        }

        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
        if (exchangeError) {
          const msg = exchangeError?.message || ''
          // If the PKCE verifier is missing (often due to storage/cookie oddities),
          // but the user is already signed in, proceed normally.
          if (msg.includes('PKCE code verifier not found')) {
            const { data: sessionData } = await supabase.auth.getSession()
            if (sessionData?.session) {
              router.replace(resolvedNextPath)
              router.refresh()
              return
            }
          }

          throw exchangeError
        }

        router.replace(resolvedNextPath)
        router.refresh()
      } catch (e: any) {
        setStatus('error')
        setMessage(e?.message || 'Authentication failed')
      }
    }

    void run()
  }, [nextPath, router, searchParams, supabase, fallbackPath])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full space-y-4 rounded-lg border border-border bg-white p-6">
        <h1 className="text-xl font-semibold text-foreground">Auth Callback</h1>
        <p className="text-sm text-muted-foreground">{message}</p>

        {status === 'error' && (
          <div className="text-sm">
            <Link className="underline" href={errorPath}>
              Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AuthCallback({ fallbackPath, errorPath }: AuthCallbackProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <div className="max-w-md w-full space-y-4 rounded-lg border border-border bg-white p-6">
            <h1 className="text-xl font-semibold text-foreground">Auth Callback</h1>
            <p className="text-sm text-muted-foreground">Completing sign-in…</p>
          </div>
        </div>
      }
    >
      <AuthCallbackInner fallbackPath={fallbackPath} errorPath={errorPath} />
    </Suspense>
  )
}