// Central sign-in / admin check for the dashboard. The database enforces access (RLS + is_admin());
// this only decides what the dashboard UI shows and where to redirect.
export type AdminStatus = 'signed-out' | 'not-admin' | 'admin'

export const useAdminAuth = () => {
  const client = useSupabaseClient()
  // Remembers which user id was confirmed as admin, so navigation doesn't re-query every time.
  const verifiedAdminId = useState<string | null>('admin:verified-id', () => null)

  async function currentAdminStatus(): Promise<AdminStatus> {
    const { data, error } = await client.auth.getClaims()
    const userId = data?.claims?.sub
    if (error || !userId) {
      verifiedAdminId.value = null
      return 'signed-out'
    }
    if (verifiedAdminId.value === userId) return 'admin'

    const { data: isAdmin, error: rpcError } = await client.rpc('is_admin')
    if (rpcError) throw rpcError
    if (isAdmin) {
      verifiedAdminId.value = userId
      return 'admin'
    }
    return 'not-admin'
  }

  async function signIn(email: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      if (error.status === 429) return { ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' }
      if (error.code === 'invalid_credentials' || error.status === 400) return { ok: false, message: 'Incorrect email or password.' }
      return { ok: false, message: 'Could not sign in right now. Please try again.' }
    }
    const status = await currentAdminStatus().catch(() => 'signed-out' as const)
    if (status !== 'admin') {
      await signOut()
      return { ok: false, message: 'This account does not have access to the dashboard.' }
    }
    return { ok: true }
  }

  async function signOut() {
    verifiedAdminId.value = null
    await client.auth.signOut()
  }

  return { currentAdminStatus, signIn, signOut }
}

/** Only allow redirects back into the dashboard (prevents open redirects via ?redirect=). */
export const safeAdminRedirect = (value: unknown) =>
  typeof value === 'string' && /^\/admin(\/[\w\-/?=&%.]*)?$/.test(value) && !value.startsWith('/admin/login') ? value : '/admin'
