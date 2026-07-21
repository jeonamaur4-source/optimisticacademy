'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SessionUser, View } from '@/lib/types'

type AppState = {
  // Auth
  user: SessionUser | null
  token: string | null
  setUser: (user: SessionUser | null, token: string | null) => void
  logout: () => void

  // Navigation
  view: View
  setView: (view: View) => void
  selectedStudentId: string | null
  setSelectedStudentId: (id: string | null) => void
  selectedExamId: string | null
  setSelectedExamId: (id: string | null) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser: (user, token) => set({ user, token }),
      logout: () => {
        set({ user: null, token: null, view: 'landing', selectedStudentId: null, selectedExamId: null })
      },

      view: 'landing',
      setView: (view) => set({ view }),
      selectedStudentId: null,
      setSelectedStudentId: (id) => set({ selectedStudentId: id }),
      selectedExamId: null,
      setSelectedExamId: (id) => set({ selectedExamId: id }),
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'toa-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        view: state.view,
      }),
    }
  )
)
