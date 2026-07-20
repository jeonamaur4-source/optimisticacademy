'use client'

import type { SessionUser } from '@/lib/types'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function apiFetch<T = any>(
  url: string,
  options?: RequestInit
): Promise<T> {
  // Add timeout so page doesn't hang forever if server is slow/down
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 5000)

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      throw new ApiError(data.error || data.message || 'Request failed', res.status)
    }

    return data as T
  } finally {
    clearTimeout(timeoutId)
  }
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch<{ user: SessionUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),
  me: () => apiFetch<{ user: SessionUser }>('/api/auth/me'),

  // Students
  listStudents: (params: { search?: string; page?: number; limit?: number } = {}) => {
    const q = new URLSearchParams()
    if (params.search) q.set('search', params.search)
    if (params.page) q.set('page', String(params.page))
    if (params.limit) q.set('limit', String(params.limit))
    return apiFetch<any[]>(`/api/students?${q.toString()}`)
  },
  getStudent: (id: string) => apiFetch<any>(`/api/students/${id}`),
  createStudent: (data: any) =>
    apiFetch('/api/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id: string, data: any) =>
    apiFetch(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id: string) =>
    apiFetch(`/api/students/${id}`, { method: 'DELETE' }),

  // Courses
  listCourses: () => apiFetch<any[]>('/api/courses'),
  createCourse: (data: any) =>
    apiFetch('/api/courses', { method: 'POST', body: JSON.stringify(data) }),
  updateCourse: (id: string, data: any) =>
    apiFetch(`/api/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCourse: (id: string) =>
    apiFetch(`/api/courses/${id}`, { method: 'DELETE' }),

  // Enrollments
  listEnrollments: (studentId: string) =>
    apiFetch<any[]>(`/api/enrollments?studentId=${studentId}`),
  createEnrollment: (data: any) =>
    apiFetch('/api/enrollments', { method: 'POST', body: JSON.stringify(data) }),
  deleteEnrollment: (id: string) =>
    apiFetch(`/api/enrollments/${id}`, { method: 'DELETE' }),

  // Exams
  listExams: (params: { courseId?: string; studentId?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.courseId) q.set('courseId', params.courseId)
    if (params.studentId) q.set('studentId', params.studentId)
    return apiFetch<any[]>(`/api/exams?${q.toString()}`)
  },
  getExam: (id: string) => apiFetch<any>(`/api/exams/${id}`),
  createExam: (data: any) =>
    apiFetch('/api/exams', { method: 'POST', body: JSON.stringify(data) }),
  updateExam: (id: string, data: any) =>
    apiFetch(`/api/exams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExam: (id: string) =>
    apiFetch(`/api/exams/${id}`, { method: 'DELETE' }),
  submitExam: (id: string, data: { studentId: string; answers: any[] }) =>
    apiFetch(`/api/exams/${id}/submit`, { method: 'POST', body: JSON.stringify(data) }),

  // Exam Results
  listExamResults: (params: { studentId?: string; examId?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.studentId) q.set('studentId', params.studentId)
    if (params.examId) q.set('examId', params.examId)
    return apiFetch<any[]>(`/api/exam-results?${q.toString()}`)
  },
  
  // ✅ NEW: Update Exam Marks (for admin marks editing)
  updateExamMarks: (data: {
    studentId: string;
    courseId: string;
    marks: Array<{
      subjectName: string;
      moduleName: string;
      theoryTotal: number;
      theoryObtained: number;
      practicalTotal: number;
      practicalObtained: number;
      totalObtained: number;
    }>;
  }) =>
    apiFetch('/api/exam-results/update-marks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Certificates
  listCertificates: (params: { studentId?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.studentId) q.set('studentId', params.studentId)
    return apiFetch<any[]>(`/api/certificates?${q.toString()}`)
  },
  createCertificate: (data: any) =>
    apiFetch('/api/certificates', { method: 'POST', body: JSON.stringify(data) }),
  updateCertificate: (id: string, data: any) =>
    apiFetch(`/api/certificates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCertificate: (id: string) =>
    apiFetch(`/api/certificates/${id}`, { method: 'DELETE' }),

  // Dates
  listDates: () => apiFetch<any[]>('/api/dates'),
  createDate: (data: any) =>
    apiFetch('/api/dates', { method: 'POST', body: JSON.stringify(data) }),
  updateDate: (id: string, data: any) =>
    apiFetch(`/api/dates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDate: (id: string) =>
    apiFetch(`/api/dates/${id}`, { method: 'DELETE' }),

  // Videos
  listVideos: (params: { courseId?: string; category?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.courseId) q.set('courseId', params.courseId)
    if (params.category) q.set('category', params.category)
    return apiFetch<any[]>(`/api/videos?${q.toString()}`)
  },
  createVideo: (data: any) =>
    apiFetch('/api/videos', { method: 'POST', body: JSON.stringify(data) }),
  updateVideo: (id: string, data: any) =>
    apiFetch(`/api/videos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVideo: (id: string) =>
    apiFetch(`/api/videos/${id}`, { method: 'DELETE' }),

  // Live Sessions
  listLiveSessions: (params: { status?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.status) q.set('status', params.status)
    return apiFetch<any[]>(`/api/live-sessions?${q.toString()}`)
  },
  createLiveSession: (data: any) =>
    apiFetch('/api/live-sessions', { method: 'POST', body: JSON.stringify(data) }),
  updateLiveSession: (id: string, data: any) =>
    apiFetch(`/api/live-sessions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLiveSession: (id: string) =>
    apiFetch(`/api/live-sessions/${id}`, { method: 'DELETE' }),

  // Attendance
  listAttendance: (params: { studentId?: string; date?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.studentId) q.set('studentId', params.studentId)
    if (params.date) q.set('date', params.date)
    return apiFetch<any[]>(`/api/attendance?${q.toString()}`)
  },
  createAttendance: (data: any) =>
    apiFetch('/api/attendance', { method: 'POST', body: JSON.stringify(data) }),
  updateAttendance: (id: string, data: any) =>
    apiFetch(`/api/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAttendance: (id: string) =>
    apiFetch(`/api/attendance/${id}`, { method: 'DELETE' }),

  // Fee Receipts
  listFeeReceipts: (params: { studentId?: string } = {}) => {
    const q = new URLSearchParams()
    if (params.studentId) q.set('studentId', params.studentId)
    return apiFetch<any[]>(`/api/fee-receipts?${q.toString()}`)
  },
  getFeeReceipt: (id: string) => apiFetch<any>(`/api/fee-receipts/${id}`),
  createFeeReceipt: (data: any) =>
    apiFetch('/api/fee-receipts', { method: 'POST', body: JSON.stringify(data) }),
  deleteFeeReceipt: (id: string) =>
    apiFetch(`/api/fee-receipts/${id}`, { method: 'DELETE' }),

  // Practice Tests
  getPracticeTest: () => apiFetch<any>('/api/practice-test'),
  submitPracticeTest: (data: { questions: any[]; answers: Record<string, number> }) =>
    apiFetch<any>('/api/practice-test/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Dashboard
  dashboard: () => apiFetch<any>('/api/dashboard'),
}
