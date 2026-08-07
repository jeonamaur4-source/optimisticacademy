'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import AIAssistantWidget from '@/components/app/student/AIAssistantWidget'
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
            </aside>
          </>
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-60 p-4 sm:p-6 min-w-0">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      {!isAdmin && <AIAssistantWidget />}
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
