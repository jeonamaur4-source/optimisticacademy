'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  GraduationCap,
  BookOpen,
  Video,
  Award,
  Users,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  ArrowRight,
  Star,
  PlayCircle,
  Wifi,
  Trophy,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'

export default function Landing() {
  const setView = useAppStore((s) => s.setView)
  const [mobileMenu, setMobileMenu] = useState(false)

  const features = [
    { icon: Users, title: 'Student Management', color: 'bg-amber-500', desc: 'Complete student records, profiles, and ID cards management system' },
    { icon: Award, title: 'Certificate Generation', color: 'bg-emerald-500', desc: 'Generate and manage digital certificates for completed courses' },
    { icon: BookOpen, title: 'Online Exams', color: 'bg-rose-500', desc: 'Take exams online and get instant results with detailed feedback' },
    { icon: Video, title: 'Online Videos', color: 'bg-sky-500', desc: 'Access recorded video lectures and course materials anytime' },
    { icon: Wifi, title: 'Live Sessions', color: 'bg-violet-500', desc: 'Join live interactive classes with our expert instructors' },
    { icon: Calendar, title: 'Important Dates', color: 'bg-yellow-500', desc: 'Stay updated with exam dates, holidays, and academy events' },
  ]

  const [courses, setCourses] = useState<any[]>([])
  const [loadingCourses, setLoadingCourses] = useState(true)

  useEffect(() => {
    let isMounted = true
    fetch('/api/courses', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.courses && Array.isArray(data.courses)) {
          setCourses(data.courses)
        }
      })
      .catch((err) => console.error('Failed to load dynamic courses:', err))
      .finally(() => {
        if (isMounted) setLoadingCourses(false)
      })
    return () => {
      isMounted = false
    }
  }, [])

  function parseCourseModules(modulesStr: any): string[] {
    if (!modulesStr) return []
    if (Array.isArray(modulesStr)) {
      return modulesStr.map((m) => (typeof m === 'string' ? m : m.name || JSON.stringify(m)))
    }
    try {
      const parsed = JSON.parse(modulesStr)
      if (Array.isArray(parsed)) {
        return parsed.map((m: any) => {
          if (typeof m === 'string') return m
          if (m && typeof m === 'object' && m.name) {
            if (Array.isArray(m.subjects) && m.subjects.length > 0) {
              return `${m.name} (${m.subjects.join(', ')})`
            }
            return m.name
          }
          return String(m)
        })
      }
    } catch {
      // fallback
    }
    return [String(modulesStr)]
  }

  function formatDuration(durationDays: number): string {
    if (!durationDays) return 'N/A'
    if (durationDays % 30 === 0) {
      const months = Math.round(durationDays / 30)
      return `${months} Month${months > 1 ? 's' : ''}`
    }
    return `${durationDays} Days`
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-amber-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">The Optimistic Academy</h1>
              <p className="text-xs text-orange-600 font-medium">Dhanaula, Punjab</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">Features</a>
            <a href="#courses" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">Courses</a>
            <button
              onClick={() => setView('gallery')}
              className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors"
            >
              Gallery
            </button>
            <a href="#about" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">About</a>
            <a href="#contact" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">Contact</a>
            <button
              onClick={() => setView('verify')}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify Certificate
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setView('verify')}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hidden sm:inline-flex"
            >
              <ShieldCheck className="w-4 h-4 mr-1" />
              Verify
            </Button>
            <Button
              onClick={() => setView('login')}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-md"
            >
              Login
            </Button>
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Menu"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-orange-100 bg-white px-4 py-3 space-y-2">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block py-2 text-sm font-medium text-gray-600">Features</a>
            <a href="#courses" onClick={() => setMobileMenu(false)} className="block py-2 text-sm font-medium text-gray-600">Courses</a>
            <button
              onClick={() => { setMobileMenu(false); setView('gallery'); }}
              className="block w-full text-left py-2 text-sm font-medium text-gray-600"
            >
              Gallery
            </button>
            <a href="#about" onClick={() => setMobileMenu(false)} className="block py-2 text-sm font-medium text-gray-600">About</a>
            <a href="#contact" onClick={() => setMobileMenu(false)} className="block py-2 text-sm font-medium text-gray-600">Contact</a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-100/50 to-amber-100/30" />
        <div className="container mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-medium">
                <Star className="w-4 h-4 fill-current" />
                Premier Computer Education Institute
              </div>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Build Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600">Future</span> with Quality Computer Education
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                The Optimistic Academy Dhanaula offers professional computer courses with expert instructors,
                online classes, live sessions, and recognized certificates. Join us to build a successful career
                in technology.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={() => setView('login')}
                  className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg"
                >
                  Get Started
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <a href="#courses">
                  <Button size="lg" variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50">
                    View Courses
                  </Button>
                </a>
              </div>
              <div className="flex flex-wrap gap-6 pt-4">
                <div>
                  <div className="text-2xl font-bold text-orange-600">500+</div>
                  <div className="text-sm text-gray-500">Students Trained</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">15+</div>
                  <div className="text-sm text-gray-500">Years Experience</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">4+</div>
                  <div className="text-sm text-gray-500">Professional Courses</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white border-0 shadow-xl">
                  <CardContent className="p-6">
                    <Trophy className="w-10 h-10 mb-3" />
                    <div className="text-3xl font-bold">100%</div>
                    <div className="text-sm text-orange-50">Placement Assistance</div>
                  </CardContent>
                </Card>
                <Card className="bg-white shadow-xl border-0 mt-8">
                  <CardContent className="p-6">
                    <PlayCircle className="w-10 h-10 mb-3 text-sky-500" />
                    <div className="text-3xl font-bold text-gray-800">50+</div>
                    <div className="text-sm text-gray-500">Video Lectures</div>
                  </CardContent>
                </Card>
                <Card className="bg-white shadow-xl border-0">
                  <CardContent className="p-6">
                    <Wifi className="w-10 h-10 mb-3 text-violet-500" />
                    <div className="text-3xl font-bold text-gray-800">Live</div>
                    <div className="text-sm text-gray-500">Online Classes</div>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0 shadow-xl mt-8">
                  <CardContent className="p-6">
                    <Award className="w-10 h-10 mb-3" />
                    <div className="text-3xl font-bold">Verified</div>
                    <div className="text-sm text-emerald-50">Certificates</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
              Everything You Need to <span className="text-orange-600">Succeed</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools for effective learning and academy management
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-xl transition-shadow group">
                <CardContent className="p-6">
                  <div className={`w-14 h-14 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <f.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-16 px-4 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
              Our <span className="text-orange-600">Courses</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Professional courses designed to make you job-ready
            </p>
          </div>

          {loadingCourses ? (
            <div className="text-center py-8 text-gray-500 font-medium">Loading courses...</div>
          ) : courses.length === 0 ? (
            <div className="text-center py-8 text-gray-500 font-medium">No courses available at the moment.</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((c, i) => {
                const moduleList = parseCourseModules(c.modules)
                const durationText = typeof c.duration === 'number' ? formatDuration(c.duration) : (c.duration || '')
                const feeText = typeof c.totalFee === 'number' ? `₹${c.totalFee.toLocaleString('en-IN')}` : (c.fee || '₹0')

                return (
                  <Card key={c.id || i} className="border-0 shadow-md hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-600" />
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <h3 className="text-xl font-bold text-gray-800 pr-4">{c.courseName || c.name}</h3>
                          <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold whitespace-nowrap">
                            {durationText}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {moduleList.map((m, j) => (
                            <span key={j} className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                              {m}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                    <div className="px-6 pb-6 pt-2 border-t border-gray-100 flex items-center justify-between mt-auto">
                      <div>
                        <span className="text-xs text-gray-500">Course Fee</span>
                        <div className="text-2xl font-bold text-orange-600">{feeText}</div>
                      </div>
                      <Button
                        onClick={() => setView('login')}
                        size="sm"
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        Enroll Now
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                About <span className="text-orange-600">Our Academy</span>
              </h2>
              <p className="text-gray-600 leading-relaxed">
                The Optimistic Academy, located in Dhanaula, Punjab, has been a trusted name in computer education
                for over 15 years. We are committed to providing quality technical education that empowers students
                to build successful careers in the digital world.
              </p>
              <div className="space-y-3">
                {[
                  'Experienced and certified instructors',
                  'Modern computer lab with latest equipment',
                  'Flexible batch timings (morning, afternoon, evening)',
                  'Online and offline learning options',
                  'Industry-recognized certificates',
                  '100% placement assistance',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white border-0 shadow-lg">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-10 h-10 mx-auto mb-2" />
                  <div className="text-3xl font-bold">98%</div>
                  <div className="text-sm text-orange-50">Success Rate</div>
                </CardContent>
              </Card>
              <Card className="bg-white border-2 border-orange-100 shadow-lg mt-6">
                <CardContent className="p-6 text-center">
                  <Users className="w-10 h-10 mx-auto mb-2 text-orange-500" />
                  <div className="text-3xl font-bold text-gray-800">500+</div>
                  <div className="text-sm text-gray-500">Happy Students</div>
                </CardContent>
              </Card>
              <Card className="bg-white border-2 border-orange-100 shadow-lg">
                <CardContent className="p-6 text-center">
                  <Award className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                  <div className="text-3xl font-bold text-gray-800">450+</div>
                  <div className="text-sm text-gray-500">Certificates Issued</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0 shadow-lg mt-6">
                <CardContent className="p-6 text-center">
                  <Clock className="w-10 h-10 mx-auto mb-2" />
                  <div className="text-3xl font-bold">15+</div>
                  <div className="text-sm text-emerald-50">Years Experience</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-4 bg-gradient-to-br from-gray-800 to-gray-900 text-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Get In Touch</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Ready to start your journey? Contact us today to learn more about our courses
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm text-white">
              <CardContent className="p-6 text-center">
                <MapPin className="w-10 h-10 mx-auto mb-3 text-orange-400" />
                <h3 className="font-bold mb-2">Visit Us</h3>
                <p className="text-sm text-gray-300">
                  Near Leaf Store, Bangahar Patti Road,<br />
                  Dhanaula, Punjab 148105
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm text-white">
              <CardContent className="p-6 text-center">
                <Phone className="w-10 h-10 mx-auto mb-3 text-orange-400" />
                <h3 className="font-bold mb-2">Call Us</h3>
                <p className="text-sm text-gray-300">
                  +91 98076-08888<br />
                  +91 98553-99561
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm text-white">
              <CardContent className="p-6 text-center">
                <Mail className="w-10 h-10 mx-auto mb-3 text-orange-400" />
                <h3 className="font-bold mb-2">Email Us</h3>
                <p className="text-sm text-gray-300">
                  theoptimisticacademy@gmail.com
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => setView('login')}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg"
            >
              Login to Your Account
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setView('signup')}
              className="border-orange-300 text-orange-700 hover:bg-orange-50 shadow-sm"
            >
              Sign Up as Student
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 mt-auto">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold">The Optimistic Academy Dhanaula</span>
          </div>
          <p className="text-sm">
            &copy; {new Date().getFullYear()} The Optimistic Academy. All rights reserved.
          </p>
          <p className="text-xs mt-2 text-gray-500">
            Empowering students with quality computer education since 2020
          </p>
        </div>
      </footer>
    </div>
  )
}
