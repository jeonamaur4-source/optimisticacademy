'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  Calendar,
  Award,
  FileText,
  Video,
  Wifi,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  BookOpen,
  ChevronLeft,
  ClipboardCheck,
  Receipt,
  PenSquare,
  Sparkles,
  Send,
} from 'lucide-react'
import { toast } from 'sonner'
import type { View } from '@/lib/types'

type NavItem = {
  label: string
  icon: any
  view: View
  color: string
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, view, setView, logout, sidebarOpen, setSidebarOpen } = useAppStore()
  const [loggingOut, setLoggingOut] = useState(false)

  // Load AdsTerra Social Bar globally on mount
  useEffect(() => {
    const existing = document.querySelector('script[src*="pl30744298"]')
    if (!existing) {
      const script = document.createElement('script')
      script.src = 'https://pl30744298.effectivecpmnetwork.com/62/35/98/623598a2250674945d100ce78a24c25a.js'
      document.body.appendChild(script)
    }
  }, [])

  const isAdmin = user?.role === 'ADMIN'

  const adminNav: NavItem[] = [
    { label: 'Dashboard', icon: LayoutDashboard, view: 'admin-dashboard', color: 'text-orange-500' },
    { label: 'Students', icon: Users, view: 'admin-students', color: 'text-amber-500' },
    { label: 'Courses', icon: BookOpen, view: 'admin-courses', color: 'text-orange-500' },
    { label: 'Exams', icon: FileText, view: 'admin-exams', color: 'text-rose-500' },
    { label: 'Certificates', icon: Award, view: 'admin-certificates', color: 'text-emerald-500' },
    { label: 'Important Dates', icon: Calendar, view: 'admin-dates', color: 'text-yellow-500' },
    { label: 'Videos', icon: Video, view: 'admin-videos', color: 'text-sky-500' },
    { label: 'Live Sessions', icon: Wifi, view: 'admin-live', color: 'text-violet-500' },
    { label: 'Attendance', icon: ClipboardCheck, view: 'admin-attendance', color: 'text-teal-500' },
    { label: 'Fee Receipts', icon: Receipt, view: 'admin-fee-receipts', color: 'text-pink-500' },
  ]

  const studentNav: NavItem[] = [
    { label: 'Dashboard', icon: LayoutDashboard, view: 'student-dashboard', color: 'text-orange-500' },
    { label: 'My Profile', icon: UserIcon, view: 'student-profile', color: 'text-amber-500' },
    { label: 'My Courses', icon: BookOpen, view: 'student-courses', color: 'text-sky-500' },
    { label: 'Exam Results', icon: FileText, view: 'student-exams', color: 'text-rose-500' },
    { label: 'Practice Test', icon: PenSquare, view: 'student-practice', color: 'text-purple-500' },
    { label: 'Videos', icon: Video, view: 'student-videos', color: 'text-sky-500' },
    { label: 'Live Sessions', icon: Wifi, view: 'student-live', color: 'text-violet-500' },
    { label: 'Fee Receipts', icon: Receipt, view: 'student-fee-receipts', color: 'text-pink-500' },
  ]

  const nav = isAdmin ? adminNav : studentNav

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await api.logout()
    } catch (e) {
      // ignore
    }
    logout()
    setView('landing')
    toast.success('Logged out successfully')
    setLoggingOut(false)
  }

  const handleNavClick = (v: View) => {
    setView(v)
    setSidebarOpen(false)
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Bar */}
      <header className="bg-gradient-to-r from-gray-800 to-gray-900 text-white sticky top-0 z-40 shadow-md">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-md"
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-sm sm:text-base hidden sm:block">The Optimistic Academy</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium leading-tight">{user?.name}</div>
              <div className="text-xs text-gray-400">
                {isAdmin ? 'Administrator' : 'Student'}
              </div>
            </div>
            <Avatar className="w-9 h-9 border-2 border-orange-500">
              <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-600 text-white text-sm font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleLogout}
              disabled={loggingOut}
              className="text-white hover:bg-white/10 hover:text-white"
            >
              <LogOut className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">{loggingOut ? '...' : 'Logout'}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex w-60 bg-[#2c2c2c] text-gray-200 flex-col fixed inset-y-0 top-14 pt-2 pb-4 z-30">
          <nav className="flex-1 px-2 space-y-1 overflow-y-auto custom-scroll">
            {nav.map((item) => {
              const active = view === item.view
              return (
                <button
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${active ? 'text-white' : item.color}`} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
          {/* Adsterra Native Banner under Navigation Pane */}
          <div className="px-3 py-2 border-t border-white/10">
            <AdsterraBanner />
          </div>
          <div className="px-3 py-2 border-t border-white/10">
            <div className="px-2 py-2 rounded-md bg-gradient-to-br from-orange-500 to-amber-600 text-white">
              <div className="text-xs font-medium opacity-90">The Optimistic Academy</div>
              <div className="text-xs opacity-75 mt-0.5">Dhanaula, Punjab</div>
            </div>
          </div>
        </aside>

        {/* Sidebar - Mobile */}
        {sidebarOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 bg-black/50 z-40 top-14"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="lg:hidden fixed inset-y-0 top-14 left-0 w-64 bg-[#2c2c2c] text-gray-200 z-50 flex flex-col pb-4">
              <nav className="flex-1 px-2 space-y-1 overflow-y-auto custom-scroll pt-2">
                {nav.map((item) => {
                  const active = view === item.view
                  return (
                    <button
                      key={item.view}
                      onClick={() => handleNavClick(item.view)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                        active
                          ? 'bg-orange-500 text-white shadow-md'
                          : 'text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <item.icon className={`w-5 h-5 ${active ? 'text-white' : item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </nav>
              {/* Adsterra Native Banner under Mobile Sidebar Navigation */}
              <div className="px-3 py-2 border-t border-white/10">
                <AdsterraBanner />
              </div>
            </aside>
          </>
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-60 p-4 sm:p-6 min-w-0 flex flex-col justify-between min-h-[calc(100vh-3.5rem)]">
          <div className="max-w-7xl mx-auto w-full flex-1">
            {children}
          </div>
          {/* Adsterra Native Banner in Page Footer */}
          <footer className="mt-8 border-t border-gray-200 pt-4 text-center">
            <AdsterraBanner />
            <p className="text-xs text-gray-400 mt-2">&copy; {new Date().getFullYear()} The Optimistic Academy. All rights reserved.</p>
          </footer>
        </main>
        {user?.role === 'STUDENT' && <AIAssistant />}
      </div>
    </div>
  )
}

// AdsTerra Native Banner component helper using useRef to prevent script loading race conditions
function AdsterraBanner() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current && !ref.current.hasAttribute('data-ad-loaded')) {
      ref.current.setAttribute('data-ad-loaded', 'true')
      const script = document.createElement('script')
      script.async = true
      script.setAttribute('data-cfasync', 'false')
      script.src = 'https://pl30744363.effectivecpmnetwork.com/c8abea37315031dc44f21e27c3d89159/invoke.js'
      ref.current.appendChild(script)
    }
  }, [])

  return (
    <div className="w-full mt-2 flex justify-center min-h-[50px]">
      <div
        ref={ref}
        id="container-c8abea37315031dc44f21e27c3d89159"
        className="w-full bg-transparent"
      ></div>
    </div>
  )
}

function getAIResponse(query: string, lang: 'en' | 'hi' | 'pb'): string {
  const q = query.toLowerCase()

  // 1. Exam results / marksheet / certificate
  if (q.includes('result') || q.includes('marksheet') || q.includes('certificate') || q.includes('ਨਤੀਜਾ') || q.includes('ਮਾਰਕਸ਼ੀਟ') || q.includes('ਸਰਟੀਫਿਕੇਟ') || q.includes('परिणाम') || q.includes('अंकपत्र') || q.includes('प्रमाणपत्र')) {
    if (lang === 'pb') {
      return "ਇਮਤਿਹਾਨ ਦੇ ਪੂਰੇ ਹੁੰਦੇ ਸਾਰ ਹੀ ਸਰਟੀਫਿਕੇਟ ਅਤੇ ਮਾਰਕਸ਼ੀਟ ਆਪਣੇ ਆਪ ਤਿਆਰ ਹੋ ਜਾਂਦੇ ਹਨ।\n\n1. ਆਪਣੇ ਨਤੀਜੇ ਦੇਖਣ ਲਈ ਖੱਬੇ ਪਾਸੇ ਵਾਲੇ ਮੈਨੂ (Sidebar) ਵਿੱਚ 'Exam Results' ਟੈਬ 'ਤੇ ਜਾਓ।\n2. ਉੱਥੇ ਤੁਸੀਂ ਆਪਣਾ ਸਕੋਰ, ਪ੍ਰਤੀਸ਼ਤਤਾ (Percentage) ਅਤੇ ਗ੍ਰੇਡ ਦੇਖ ਸਕਦੇ ਹੋ ਅਤੇ 'Print Marksheet' 'ਤੇ ਕਲਿੱਕ ਕਰਕੇ ਇਸਨੂੰ ਡਾਊਨਲੋਡ ਵੀ ਕਰ ਸਕਦੇ ਹੋ।\n3. ਸਰਟੀਫਿਕੇਟ ਡਾਊਨਲੋਡ ਕਰਨ ਲਈ 'My Certificates' ਟੈਬ 'ਤੇ ਕਲਿੱਕ ਕਰੋ।"
    }
    if (lang === 'hi') {
      return "परीक्षा के पूरा होते ही प्रमाणपत्र और अंकपत्र स्वचालित रूप से उत्पन्न हो जाते हैं।\n\n1. अपने परिणाम देखने के लिए बाईं ओर के मेनू (Sidebar) में 'Exam Results' टैब पर जाएँ।\n2. वहाँ आप अपना स्कोर, प्रतिशत (Percentage) और ग्रेड देख सकते हैं तथा 'Print Marksheet' पर क्लिक करके उसे डाउनलोड भी कर सकते हैं।\n3. प्रमाणपत्र डाउनलोड करने के लिए 'My Certificates' टैब पर क्लिक करें।"
    }
    return "Certificates and marksheets are generated instantly upon exam completion.\n\n1. Go to the 'Exam Results' tab in the left sidebar to view your score, percentage, and grade.\n2. You can download and print your marksheet by clicking 'Print Marksheet'.\n3. Download your official certificate from the 'My Certificates' tab."
  }

  // 2. Syllabus / Courses / Subjects
  if (q.includes('syllabus') || q.includes('course') || q.includes('subject') || q.includes('ਸਿਲੇਬਸ') || q.includes('ਕੋਰਸ') || q.includes('ਵਿਸ਼ਾ') || q.includes('पाठ्यक्रम') || q.includes('विषय')) {
    if (lang === 'pb') {
      return "ਸਾਡੀ ਅਕੈਡਮੀ ਵਿੱਚ DCA (Diploma in Computer Applications) ਅਤੇ ADCA (Advance Diploma in Computer Applications) ਵਰਗੇ ਮਹੱਤਵਪੂਰਨ ਕੋਰਸ ਕਰਵਾਏ ਜਾਂਦੇ ਹਨ।\n\nਸਿਲੇਬਸ ਵਿੱਚ ਹੇਠ ਲਿਖੇ ਮੁੱਖ ਵਿਸ਼ੇ ਸ਼ਾਮਲ ਹਨ:\n• ਕੰਪਿਊਟਰ ਦੇ ਬੁਨਿਆਦੀ ਸਿਧਾਂਤ (Computer Fundamentals)\n• ਓਪਰੇਟਿੰਗ ਸਿਸਟਮ (Windows, Linux)\n• ਮਾਈਕ੍ਰੋਸਾਫਟ ਆਫਿਸ ਪੈਕੇਜ (MS Word, Excel, PowerPoint)\n• ਪ੍ਰੋਗਰਾਮਿੰਗ ਭਾਸ਼ਾਵਾਂ (Python, Java, C++)\n• ਵੈੱਬ ਡਿਜ਼ਾਈਨਿੰਗ (HTML, CSS, JavaScript)\n• ਡਾਟਾਬੇਸ ਮੈਨੇਜਮੈਂਟ ਸਿਸਟਮ (DBMS)"
    }
    if (lang === 'hi') {
      return "हमारी अकादमी में DCA (Diploma in Computer Applications) और ADCA (Advance Diploma in Computer Applications) जैसे महत्वपूर्ण पाठ्यक्रम उपलब्ध हैं।\n\nपाठ्यक्रम के मुख्य विषय निम्नलिखित हैं:\n• कंप्यूटर के बुनियादी सिद्धांत (Computer Fundamentals)\n• ऑपरेटिंग सिस्टम (Windows, Linux)\n• माइक्रोसॉफ्ट ऑफिस पैकेज (MS Word, Excel, PowerPoint)\n• प्रोग्रामिंग भाषाएं (Python, Java, C++)\n• वेब डिजाइनिंग (HTML, CSS, JavaScript)\n• डेटाबेस मैनेजमेंट सिस्टम (DBMS)"
    }
    return "Our academy offers highly valued programs including DCA (Diploma in Computer Applications) and ADCA (Advance Diploma in Computer Applications).\n\nKey syllabus subjects include:\n• Computer Fundamentals\n• Operating Systems (Windows, Linux)\n• Microsoft Office (Word, Excel, PowerPoint)\n• Programming Languages (Python, Java, C++)\n• Web Designing (HTML, CSS, JavaScript)\n• Database Management Systems (DBMS)"
  }

  // 3. Python programming
  if (q.includes('python') || q.includes('ਪਾਈਥਨ') || q.includes('पायथन')) {
    if (lang === 'pb') {
      return "ਪਾਈਥਨ (Python) ਇੱਕ ਬਹੁਤ ਹੀ ਪ੍ਰਸਿੱਧ ਅਤੇ ਉੱਚ-ਪੱਧਰੀ (High-Level) ਪ੍ਰੋਗਰਾਮਿੰਗ ਭਾਸ਼ਾ ਹੈ:\n\n• ਇਹ ਆਪਣੀ ਸਾਦਗੀ ਅਤੇ ਆਸਾਨ ਕੋਡਿੰਗ ਸ਼ੈਲੀ ਲਈ ਜਾਣੀ ਜਾਂਦੀ ਹੈ।\n• ਇਸਦੀ ਵਰਤੋਂ ਵੈੱਬ ਡਿਵੈਲਪਮੈਂਟ, ਆਰਟੀਫੀਸ਼ੀਅਲ ਇੰਟੈਲੀਜੈਂਸ (AI), ਮਸ਼ੀਨ ਲਰਨਿੰਗ ਅਤੇ ਡਾਟਾ ਸਾਇੰਸ ਵਿੱਚ ਬਹੁਤ ਜ਼ਿਆਦਾ ਹੁੰਦੀ ਹੈ।\n• ਉਦਾਹਰਨ ਲਈ, ਸਕ੍ਰੀਨ 'ਤੇ ਕੁਝ ਪ੍ਰਿੰਟ ਕਰਨ ਲਈ ਸਿਰਫ਼ `print(\"Hello\")` ਲਿਖਣਾ ਪੈਂਦਾ ਹੈ।"
    }
    if (lang === 'hi') {
      return "पायथन (Python) एक बेहद लोकप्रिय और उच्च-स्तरीय (High-Level) प्रोग्रामिंग भाषा है:\n\n• यह अपनी सादगी और आसान कोडिंग शैली के लिए जानी जाती है।\n• इसका उपयोग वेब डेवलपमेंट, आर्टिफिशियल इंटेलिजेंस (AI), मशीन लर्निंग और डेटा साइंस में व्यापक रूप से किया जाता है।\n• उदाहरण के लिए, स्क्रीन पर कुछ प्रिंट करने के लिए केवल `print(\"Hello\")` लिखना होता है।"
    }
    return "Python is an incredibly popular, high-level programming language:\n\n• It is highly readable and extremely simple to write, making it great for beginners.\n• It is extensively used in Web Development, Artificial Intelligence (AI), Machine Learning, and Data Science.\n• For example, to print something on screen, you simply write `print(\"Hello\")`."
  }

  // 4. Excel Specific Options Checked Globally
  if (q.includes('vlookup') || q.includes('hlookup') || q.includes('ਲੁਕਅੱਪ') || q.includes('लुुकअप') || q.includes('lookup')) {
    if (lang === 'pb') {
      return "ਵੀਲੁਕਅੱਪ (VLOOKUP) ਐਕਸਲ ਦਾ ਇੱਕ ਬਹੁਤ ਹੀ ਮਹੱਤਵਪੂਰਨ ਫਾਰਮੂਲਾ ਹੈ। ਇਹ ਕਿਸੇ ਵੱਡੀ ਸਾਰਣੀ (Table) ਦੇ ਪਹਿਲੇ ਕਾਲਮ ਵਿੱਚੋਂ ਕੋਈ ਖਾਸ ਮੁੱਲ (Value) ਲੱਭਣ ਅਤੇ ਉਸੇ ਰੋਅ (Row) ਦੇ ਕਿਸੇ ਹੋਰ ਕਾਲਮ ਵਿੱਚੋਂ ਸਬੰਧਤ ਜਾਣਕਾਰੀ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।"
    }
    if (lang === 'hi') {
      return "वीलुकअप (VLOOKUP) एक्सेल का एक अत्यंत महत्वपूर्ण सूत्र है। इसका उपयोग किसी बड़ी तालिका (Table) के पहले कॉलम में किसी विशिष्ट मान (Value) को खोजने और उसी पंक्ति (Row) के किसी अन्य कॉलम से संबंधित डेटा प्राप्त करने के लिए किया जाता है।"
    }
    return "VLOOKUP (Vertical Lookup) is a powerful Excel function used to search for a value in the first column of a table and return a corresponding value from another column in the same row."
  }

  if (q.includes('pivot') || q.includes('ਪਿਵਟ') || q.includes('पिवट')) {
    if (lang === 'pb') {
      return "ਪਿਵਟ ਟੇਬਲ (Pivot Table) ਐਕਸਲ ਦਾ ਇੱਕ ਬਹੁਤ ਹੀ ਸ਼ਕਤੀਸ਼ਾਲੀ ਟੂਲ ਹੈ। ਇਹ ਵੱਡੇ ਅਤੇ ਗੁੰਝਲਦਾਰ ਡਾਟਾ ਨੂੰ ਸਕਿੰਟਾਂ ਵਿੱਚ ਸੰਖੇਪ (Summarize) ਕਰਨ, ਉਸਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰਨ ਅਤੇ ਰਿਪੋਰਟਾਂ ਤਿਆਰ ਕਰਨ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।"
    }
    if (lang === 'hi') {
      return "पिवट टेबल (Pivot Table) एक्सेल का एक बहुत ही शक्तिशाली टूल है। इसका उपयोग बड़ी और जटिल डेटा सूचियों को कुछ ही सेकंड में संक्षेप (Summarize) करने, उसका विश्लेषण करने और रिपोर्ट बनाने के लिए किया जाता है।"
    }
    return "A Pivot Table is an interactive Excel tool that lets you quickly summarize, analyze, and extract insights from large datasets with drag-and-drop ease."
  }

  if (q.includes('conditional') || q.includes('ਕੰਡੀਸ਼ਨਲ') || q.includes('कंडीशनल') || q.includes('formatting') || q.includes('ਫਾਰਮੈਟਿੰਗ') || q.includes('फॉर्मेटिंग')) {
    if (lang === 'pb') {
      return "ਕੰਡੀਸ਼ਨਲ ਫਾਰਮੈਟਿੰਗ (Conditional Formatting) ਦੀ ਵਰਤੋਂ ਸੈੱਲਾਂ (Cells) ਦੇ ਮੁੱਲਾਂ ਦੇ ਆਧਾਰ 'ਤੇ ਉਹਨਾਂ ਦਾ ਰੰਗ ਜਾਂ ਸਟਾਈਲ ਆਪਣੇ ਆਪ ਬਦਲਣ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ, ਤਾਂ ਜੋ ਮਹੱਵਪੂਰਨ ਡਾਟਾ ਨੂੰ ਹਾਈਲਾਈਟ ਕੀਤਾ ਜਾ ਸਕੇ।"
    }
    if (lang === 'hi') {
      return "कंडीशनल फॉर्मेटिंग (Conditional Formatting) का उपयोग सेल (Cells) के मानों के आधार पर उनका रंग या स्टाइल स्वचालित रूप से बदलने के लिए किया जाता है, जिससे महत्वपूर्ण डेटा को आसानी से हाइलाइट किया जा सके।"
    }
    return "Conditional Formatting in Excel automatically applies styling (like colors, data bars, or icons) to cells based on their values, making it easy to highlight key trends."
  }

  if (q.includes('macro') || q.includes('vba') || q.includes('ਮੈਕਰੋ') || q.includes('मैक्रो')) {
    if (lang === 'pb') {
      return "ਮੈਕਰੋਜ਼ (Macros) ਦੀ ਵਰਤੋਂ ਐਕਸਲ ਵਿੱਚ ਵਾਰ-ਵਾਰ ਕੀਤੇ ਜਾਣ ਵਾਲੇ ਕੰਮਾਂ ਨੂੰ ਆਟੋਮੈਟਿਕ (ਸਵੈਚਾਲਿਤ) ਕਰਨ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ। ਵੀ.ਬੀ.ਏ (VBA - Visual Basic for Applications) ਉਹ ਪ੍ਰੋਗਰਾਮਿੰਗ ਭਾਸ਼ਾ ਹੈ ਜਿਸਦੀ ਵਰਤੋਂ ਕਸਟਮ ਮੈਕਰੋ ਲਿਖਣ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।"
    }
    if (lang === 'hi') {
      return "मैक्रोज़ (Macros) का उपयोग एक्सेल में बार-बार किए जाने वाले कार्यों को स्वचालित (automated) करने के लिए किया जाता है। वीबीए (VBA - Visual Basic for Applications) वह प्रोग्रामिंग भाषा है जिसका उपयोग कस्टम मैक्रोज़ लिखने के लिए किया जाता है।"
    }
    return "Macros in Excel are used to automate repetitive tasks by recording actions. VBA (Visual Basic for Applications) is the programming language used to write custom macros."
  }

  if (q.includes('chart') || q.includes('graph') || q.includes('ਚਾਰਟ') || q.includes('ਗ੍ਰਾਫ') || q.includes('चार्ट') || q.includes('ग्राफ')) {
    if (lang === 'pb') {
      return "ਐਕਸਲ ਚਾਰਟਸ (Charts) ਡਾਟਾ ਨੂੰ ਗ੍ਰਾਫਿਕਲ ਰੂਪ ਵਿੱਚ ਦਿਖਾਉਣ ਲਈ ਵਰਤੇ ਜਾਂਦੇ ਹਨ। ਮੁੱਖ ਚਾਰਟਾਂ ਵਿੱਚ ਬਾਰ ਚਾਰਟ, ਲਾਈਨ ਚਾਰਟ, ਕਾਲਮ ਚਾਰਟ ਅਤੇ ਪਾਈ ਚਾਰਟ ਸ਼ਾਮਲ ਹਨ ਜੋ ਡਾਟਾ ਨੂੰ ਸਮਝਣਾ ਆਸਾਨ ਬਣਾਉਂਦੇ ਹਨ।"
    }
    if (lang === 'hi') {
      return "एक्सेल चार्ट्स (Charts) डेटा को ग्राफिकल रूप में प्रदर्शित करने के लिए उपयोग किए जाते हैं। प्रमुख चार्टों में बार चार्ट, लाइन चार्ट, कॉलम चार्ट और पाई चार्ट शामिल हैं, जो डेटा को आसानी से समझने योग्य बनाते हैं।"
    }
    return "Excel Charts are visual representations of data. Common charts include Bar charts, Column charts, Line charts, and Pie charts to illustrate trends and proportions."
  }

  if (q.includes('formula') || q.includes('function') || q.includes('ਫਾਰਮੂਲਾ') || q.includes('ਫੰਕਸ਼ਨ') || q.includes('सूत्र') || q.includes('फ़ंक्शन') || q.includes('sum') || q.includes('average') || q.includes('if')) {
    if (lang === 'pb') {
      return "ਐਕਸਲ ਦੇ ਫਾਰਮੂਲੇ ਹਮੇਸ਼ਾ '=' ਦੇ ਨਿਸ਼ਾਨ ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹਨ। SUM ਫਾਰਮੂਲਾ ਨੰਬਰਾਂ ਨੂੰ ਜੋੜਨ ਲਈ, AVERAGE ਔਸਤ ਕੱਢਣ ਲਈ, ਅਤੇ IF ਫਾਰਮੂਲਾ ਕਿਸੇ ਸ਼ਰਤ (Condition) ਦੇ ਆਧਾਰ 'ਤੇ ਫੈਸਲਾ ਲੈਣ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।"
    }
    if (lang === 'hi') {
      return "एक्सेल के सूत्र हमेशा '=' के निशान से शुरू होते हैं। SUM सूत्र नंबरों को जोड़ने के लिए, AVERAGE औसत निकालने के लिए, और IF सूत्र किसी शर्त (Condition) के आधार पर निर्णय लेने के लिए उपयोग किया जाता है।"
    }
    return "Excel Formulas start with an '=' sign. Core functions include SUM (adds numbers), AVERAGE (calculates mean), and IF (conditional logic that returns one value if true and another if false)."
  }

  // 4b. General Excel / Spreadsheet
  if (q.includes('excel') || q.includes('spreadsheet') || q.includes('ਐਕਸਲ') || q.includes('एक्सेल')) {
    if (lang === 'pb') {
      return "ਮਾਈਕ੍ਰੋਸਾਫਟ ਐਕਸਲ (MS Excel) ਇੱਕ ਸ਼ਕਤੀਸ਼ਾਲੀ ਸਪ੍ਰੈਡਸ਼ੀਟ ਸਾਫਟਵੇਅਰ ਹੈ:\n\n• ਇਸਦੀ ਵਰਤੋਂ ਡਾਟਾ ਨੂੰ ਰੋਅ (Rows) ਅਤੇ ਕਾਲਮਾਂ (Columns) ਵਿੱਚ ਸੰਭਾਲਣ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।\n• ਇਹ ਗਣਿਤਕ ਗਣਨਾਵਾਂ, ਬਜਟ ਬਣਾਉਣ, ਅਤੇ ਡਾਟਾ ਵਿਸ਼ਲੇਸ਼ਣ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਟੂਲ ਹੈ।\n• ਇਸ ਵਿੱਚ ਮਹੱਤਵਪੂਰਨ ਫਾਰਮੂਲੇ ਜਿਵੇਂ SUM (ਜੋੜ), AVERAGE (ਔਸਤ) ਅਤੇ VLOOKUP ਵਰਤੇ ਜਾਂਦੇ ਹਨ।"
    }
    if (lang === 'hi') {
      return "माइक्रोसॉफ्ट एक्सेल (MS Excel) एक शक्तिशाली स्प्रेडशीट सॉफ्टवेयर है:\n\n• इसका उपयोग डेटा को पंक्तियों (Rows) और स्तंभों (Columns) में व्यवस्थित करने के लिए किया जाता है।\n• यह गणितीय गणनाओं, बजट बनाने और डेटा विश्लेषण के लिए सबसे अच्छा उपकरण है।\n• इसमें महत्वपूर्ण सूत्र जैसे SUM (जोड़), AVERAGE (औसत) और VLOOKUP का उपयोग किया जाता है।"
    }
    return "Microsoft Excel is a highly popular spreadsheet application:\n\n• It is used to store, organize, and format data in a grid of rows and columns.\n• It is ideal for math calculations, budgets, and business data analysis.\n• Core formulas include SUM, AVERAGE, and VLOOKUP."
  }

  // 5. General Greeting
  if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('ਸਤਿ') || q.includes('ਨਮਸਤੇ') || q.includes('नमस्ते') || q.includes('ਸ੍ਰੀ')) {
    if (lang === 'pb') {
      return "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ? ਤੁਸੀਂ ਮੈਨੂੰ ਸਿਲੇਬਸ, ਪ੍ਰੀਖਿਆਵਾਂ ਜਾਂ ਕੰਪਿਊਟਰ ਵਿਸ਼ਿਆਂ ਬਾਰੇ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛ ਸਕਦੇ ਹੋ।"
    }
    if (lang === 'hi') {
      return "नमस्ते! मैं आपकी क्या सहायता कर सकता हूँ? आप मुझसे पाठ्यक्रम, परीक्षाओं या कंप्यूटर विषयों के बारे में कोई भी प्रश्न पूछ सकते हैं।"
    }
    return "Hello! How can I assist you today? Feel free to ask me anything about our courses, exams, or computer science concepts!"
  }

  // Fallback depending on language
  if (lang === 'pb') {
    return "ਬਹੁਤ ਵਧੀਆ ਸਵਾਲ! ਮੈਂ ਸਮਝਦਾ ਹਾਂ ਕਿ ਤੁਸੀਂ ਕੰਪਿਊਟਰ ਦੀ ਸਿੱਖਿਆ ਬਾਰੇ ਜਾਣਕਾਰੀ ਚਾਹੁੰਦੇ ਹੋ।\n\nਸਾਡੀ ਅਕੈਡਮੀ ਵਿੱਚ ਤੁਹਾਡੇ ਸਿਲੇਬਸ ਦੇ ਅਨੁਸਾਰ DCA ਅਤੇ ADCA ਦੇ ਸਾਰੇ ਮੋਡੀਊਲ ਬਹੁਤ ਹੀ ਸੌਖੇ ਤਰੀਕੇ ਨਾਲ ਪ੍ਰੈਕਟੀਕਲ ਸੈਸ਼ਨਾਂ ਰਾਹੀਂ ਸਿਖਾਏ ਜਾਂਦੇ ਹਨ। ਜੇਕਰ ਤੁਹਾਨੂੰ ਕਿਸੇ ਖਾਸ ਟੌਪਿਕ (ਜਿਵੇਂ ਕਿ HTML, MS Office, Python) ਵਿੱਚ ਕੋਈ ਸਮੱਸਿਆ ਹੈ, ਤਾਂ ਕਿਰਪਾ ਕਰਕੇ ਉਸਦਾ ਨਾਮ ਲਿਖ ਕੇ ਪੁੱਛੋ।"
  }
  if (lang === 'hi') {
    return "बहुत अच्छा प्रश्न! मैं समझता हूँ कि आप कंप्यूटर शिक्षा के बारे में जानकारी प्राप्त करना चाहते हैं।\n\nहमारी अकादमी में आपके पाठ्यक्रम के अनुसार DCA और ADCA के सभी मॉड्यूल व्यावहारिक (practical) सत्रों के माध्यम से बहुत ही सरल तरीके से सिखाए जाते हैं। यदि आपको किसी विशेष विषय (जैसे HTML, MS Office, Python) में कोई समस्या है, तो कृपया उसका नाम लिखकर पूछें।"
  }
  return "That's a wonderful question!\n\nAt our academy, we deliver practical and simple training in all DCA and ADCA modules. If you have any specific queries about subjects like MS Office, Programming (Python/Java), Database, Web Designing, or the Exam process, please ask with specific terms so I can explain in detail."
}

function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [lang, setLang] = useState<'en' | 'hi' | 'pb'>('pb') // Punjabi is default! Very warm and local!
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')

  // Greetings in three languages
  const greetings = {
    en: "Hello! I am your Academy AI Assistant. Ask me anything about your syllabus, exams, results, or computer concepts! I can answer in English, Hindi, and Punjabi.",
    pb: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਅਕੈਡਮੀ ਏਆਈ ਸਹਾਇਕ ਹਾਂ। ਕੋਰਸ ਦੇ ਸਿਲੇਬਸ, ਪ੍ਰੀਖਿਆਵਾਂ, ਨਤੀਜਿਆਂ ਜਾਂ ਕੰਪਿਊਟਰ ਦੇ ਵਿਸ਼ਿਆਂ ਬਾਰੇ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛੋ! ਮੈਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਅਤੇ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਤੁਹਾਡੇ ਸਵਾਲਾਂ ਦਾ ਜਵਾਬ ਦੇ ਸਕਦਾ ਹਾਂ।",
    hi: "नमस्ते! मैं आपका अकादमी एआई सहायक हूँ। अपने पाठ्यक्रम, परीक्षा, परिणाम या कंप्यूटर विषयों के बारे में कुछ भी पूछें! मैं हिंदी, पंजाबी और अंग्रेजी में आपके प्रश्नों का उत्तर दे सकता हूँ।"
  }

  // Set initial greeting on load or language change if message list is empty
  useEffect(() => {
    setMessages([
      { id: 'g1', role: 'assistant', text: greetings[lang] }
    ])
  }, [lang])

  const handleSend = () => {
    if (!input.trim()) return
    const userText = input
    setInput('')

    const newMsgs = [...messages, { id: String(Date.now()), role: 'user', text: userText }]
    setMessages(newMsgs)

    // Simulate AI thinking and response
    setTimeout(() => {
      const reply = getAIResponse(userText, lang)
      setMessages(prev => [...prev, { id: String(Date.now() + 1), role: 'assistant', text: reply }])
    }, 600)
  }

  const handleQuickAction = (actionText: string) => {
    const newMsgs = [...messages, { id: String(Date.now()), role: 'user', text: actionText }]
    setMessages(newMsgs)

    setTimeout(() => {
      const reply = getAIResponse(actionText, lang)
      setMessages(prev => [...prev, { id: String(Date.now() + 1), role: 'assistant', text: reply }])
    }, 600)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[320px] sm:w-[360px] h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden mb-4 transition-all duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-amber-600 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Academy AI Assistant</h3>
                <p className="text-[10px] text-orange-100">Always active to help you</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Language Selector */}
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
                className="bg-orange-600/50 text-white border-0 text-xs rounded-md px-1 py-1 font-semibold focus:ring-0 cursor-pointer"
              >
                <option value="pb" className="text-gray-800">ਪੰਜਾਬੀ</option>
                <option value="hi" className="text-gray-800">हिंदी</option>
                <option value="en" className="text-gray-800">English</option>
              </select>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded">
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 custom-scroll">
            {messages.map((m) => {
              const isSelf = m.role === 'user'
              return (
                <div key={m.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs sm:text-sm shadow-sm ${
                      isSelf
                        ? 'bg-orange-500 text-white rounded-tr-none'
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                    }`}
                  >
                    <div className="whitespace-pre-line leading-relaxed">{m.text}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Quick Actions depending on language */}
          <div className="px-4 py-2 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
            {lang === 'pb' && (
              <>
                <button onClick={() => handleQuickAction("ਪਾਠਕ੍ਰਮ ਦੇ ਵੇਰਵੇ (Syllabus)")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">ਸਿਲੇਬਸ</button>
                <button onClick={() => handleQuickAction("ਨਤੀਜਾ ਅਤੇ ਮਾਰਕਸ਼ੀਟ ਕਿਵੇਂ ਦੇਖੀਏ?")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">ਨਤੀਜਾ / ਮਾਰਕਸ਼ੀਟ</button>
                <button onClick={() => handleQuickAction("ਇਮਤਿਹਾਨ (Exam) ਦੀ ਜਾਣਕਾਰੀ")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">ਪ੍ਰੀਖਿਆ ਸਹਾਇਤਾ</button>
                <button onClick={() => handleQuickAction("ਸੈਂਟਰ ਦੇ ਸੰਪਰਕ ਵੇਰਵੇ")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">ਸੰਪਰਕ ਕਰੋ</button>
              </>
            )}
            {lang === 'hi' && (
              <>
                <button onClick={() => handleQuickAction("पाठ्यक्रम विवरण (Syllabus)")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">पाठ्यक्रम</button>
                <button onClick={() => handleQuickAction("परिणाम और अंकपत्र कैसे देखें?")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">परिणाम / अंकपत्र</button>
                <button onClick={() => handleQuickAction("परीक्षा (Exam) संबंधी सहायता")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">परीक्षा</button>
                <button onClick={() => handleQuickAction("अकादमी संपर्क विवरण")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">संपर्क करें</button>
              </>
            )}
            {lang === 'en' && (
              <>
                <button onClick={() => handleQuickAction("Course Syllabus Details")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">Syllabus</button>
                <button onClick={() => handleQuickAction("How to check exam results?")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">Results</button>
                <button onClick={() => handleQuickAction("Exam taking support")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">Exam Help</button>
                <button onClick={() => handleQuickAction("Academy Contact info")} className="text-[11px] bg-orange-50 hover:bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium transition-colors">Contact</button>
              </>
            )}
          </div>

          {/* Form */}
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={lang === 'pb' ? "ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ..." : lang === 'hi' ? "अपना प्रश्न लिखें..." : "Type your question..."}
              className="flex-1 text-xs sm:text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-orange-500 bg-gray-50 h-9 text-gray-800"
            />
            <button
              onClick={handleSend}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl p-2 h-9 w-9 flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Bubble */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-orange-500 to-amber-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center relative group border-2 border-white"
        aria-label="AI Assistant"
      >
        <Sparkles className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">AI</span>
      </button>
    </div>
  )
}

// Breadcrumb component for views
export function PageBreadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <div className="flex items-center gap-1 text-sm text-gray-500 mb-4 flex-wrap">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronLeft className="w-3 h-3 rotate-180" />}
          {item.onClick ? (
            <button onClick={item.onClick} className="hover:text-orange-600 transition-colors">
              {item.label}
            </button>
          ) : (
            <span className="text-gray-800 font-medium">{item.label}</span>
          )}
        </span>
      ))}
    </div>
  )
}

// Page header component
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
