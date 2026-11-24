'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { GraduationCap, ArrowLeft, Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

const MAX_PHOTO_SIZE = 2 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function Signup() {
  const setView = useAppStore((s) => s.setView)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT')
  const [fatherName, setFatherName] = useState('')
  const [mobile, setMobile] = useState('')
  const [aadhaar, setAadhaar] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Name is required'); return }
    if (!email.trim()) { setError('Email is required'); return }
    if (password.length < 4) { setError('Password must be at least 4 characters'); return }
    if (role === 'STUDENT' && aadhaar.trim() && !/^\d{12}$/.test(aadhaar.trim())) {
      setError('Aadhaar number must be 12 digits')
      return
    }

    setLoading(true)
    try {
      const image = photo
        ? await new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read photo'))
            reader.onerror = () => reject(new Error('Could not read photo'))
            reader.readAsDataURL(photo)
          })
        : ''
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          mobile,
          fatherName,
          aadhaar: role === 'STUDENT' ? aadhaar.trim() : '',
          image: role === 'STUDENT' ? image : '',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Signup failed')
        return
      }
      toast.success(data.message || 'Account created! Please login.')
      setView('login')
    } catch {
      setError('Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoChange = (file?: File) => {
    setError('')
    if (!file) {
      setPhoto(null)
      return
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhoto(null)
      setError('Photo must be a JPG, PNG, or WebP image')
      return
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setPhoto(null)
      setError('Photo must be 2 MB or smaller')
      return
    }
    setPhoto(file)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-amber-50 to-white">
      <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setView('landing')}
            className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Home</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-800 hidden sm:block">The Optimistic Academy</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">Create Account</CardTitle>
            <p className="text-sm text-gray-500 mt-1">Sign up as a Student or Teacher</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">I am a:</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('STUDENT')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      role === 'STUDENT'
                        ? 'border-orange-500 bg-orange-50 shadow-md'
                        : 'border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">🎓</div>
                    <div className="text-sm font-bold text-gray-800">Student</div>
                    <div className="text-xs text-gray-500">Take courses & exams</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('TEACHER')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      role === 'TEACHER'
                        ? 'border-emerald-500 bg-emerald-50 shadow-md'
                        : 'border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">👨‍🏫</div>
                    <div className="text-sm font-bold text-gray-800">Teacher</div>
                    <div className="text-xs text-gray-500">Manage students & classes</div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Full Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              {role === 'STUDENT' && (
                <>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Father&apos;s Name</Label>
                    <Input
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="Enter father's name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Mobile Number</Label>
                    <Input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Enter your mobile number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aadhaar" className="text-gray-700 font-medium">Aadhaar Number (Optional)</Label>
                    <Input
                      id="aadhaar"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={12}
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      placeholder="Enter 12-digit Aadhaar number"
                    />
                    <p className="text-xs text-gray-500">You can leave this blank if you don&apos;t want to provide it.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="student-photo" className="text-gray-700 font-medium">Student Photo (Optional)</Label>
                    <Input
                      id="student-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                    />
                    <p className="text-xs text-gray-500">JPG, PNG, or WebP; maximum 2 MB. Optional.</p>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min 4 chars)"
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-md h-11"
              >
                {loading ? 'Creating account...' : `Sign Up as ${role === 'TEACHER' ? 'Teacher' : 'Student'}`}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{' '}
                <button
                  onClick={() => setView('login')}
                  className="text-orange-600 hover:underline font-medium"
                >
                  Login
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
