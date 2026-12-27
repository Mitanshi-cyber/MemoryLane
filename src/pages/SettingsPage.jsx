import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Palette, User, LogOut } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { FieldLabel, Input } from '../components/ui/Input'
import { useMemories } from '../hooks/useMemories'
import { authClient } from '../services/authClient'

export default function SettingsPage() {
  const { user, updateUser, isRemote } = useMemories()
  const navigate = useNavigate()
  const [name, setName] = useState(user.name)
  const [fullName, setFullName] = useState(user.fullName)
  const [email, setEmail] = useState(user.email)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [accountError, setAccountError] = useState('')

  const handleSave = async (event) => {
    event.preventDefault()
    if (!name.trim()) return
    setAccountError('')
    await updateUser({
      name: name.trim(),
      fullName: fullName.trim() || name.trim(),
      email: email.trim() || user.email,
      initials: name.trim().slice(0, 2).toUpperCase(),
    })
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setAccountError('')
    try {
      const result = await authClient.signOut()
      if (result.error) {
        setAccountError(result.error.message || 'Could not sign out. Please try again.')
        return
      }
      navigate('/', { replace: true })
    } catch (error) {
      setAccountError(error.message || 'Could not sign out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage your personal MemoryLane account."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender-soft text-violet-brand">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">Profile details</h2>
              <p className="text-xs text-ink-muted">
                Changes update your account profile and greeting.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="settings-name">First name (greeting)</FieldLabel>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="settings-fullname">Full name</FieldLabel>
                <Input
                  id="settings-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="settings-email">Email</FieldLabel>
              <Input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={isRemote}
              />
              {isRemote && (
              <p className="mt-1.5 text-xs text-ink-soft">
                Email is managed by your sign-in provider.
              </p>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit">Save profile</Button>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-ink">
              <Shield className="h-4.5 w-4.5 text-violet-brand" />
              {isRemote ? 'Private account' : 'Local preview'}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              {isRemote
              ? 'Your memories and media are loaded from your signed-in account. Other accounts cannot access them.'
              : 'This preview stores its data in this browser and is separate from signed-in accounts.'}
            </p>
            {isRemote && (
              <Button
              variant="secondary"
              className="mt-4"
              onClick={handleSignOut}
              disabled={isSigningOut}
              >
              <LogOut className="h-4 w-4" />
              {isSigningOut ? 'Signing out...' : 'Sign out'}
              </Button>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-ink">
              <Palette className="h-4.5 w-4.5 text-[#c15d3e]" />
              Warm paper aesthetic
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              MemoryLane uses soft cream surfaces, lavender accents, and rounded
              editorial typography crafted for calm reflection.
            </p>
          </Card>
        </div>
      </div>
      {accountError && (
        <p
          role="alert"
          className="mt-5 rounded-2xl bg-[#fdeae8] px-4 py-3 text-sm font-medium text-[#a3332d]"
        >
          {accountError}
        </p>
      )}
    </AppLayout>
  )
}
