export type Role = 'ADMIN' | 'STUDENT'

export type SessionUser = {
  id: string
  email: string
  name: string
  role: Role
  studentId?: string
}

export type Student = {
  id: string
  userId: string
  accountNo: string
  studentName: string
  fatherName: string
  motherName: string
  dob: string
  mobile: string
  email: string
  aadhaar: string
  address: string
  image: string | null
  admissionDate: string
  status: string
  createdAt: string
  updatedAt: string
}

export type Course = {
  id: string
  courseGroup: string
  courseName: string
  duration: number
  admissionFee: number
  tuitionFee: number
  totalFee: number
  modules: string // JSON
  createdAt: string
  updatedAt: string
}

export type Module = {
  name: string
  subjects: string[]
}

export type Enrollment = {
  id: string
  studentId: string
  courseId: string
  paymentType: string
  paidAmount: number
  status: string
  enrolledAt: string
  course?: Course
}

export type ExamQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
}

export type Exam = {
  id: string
  title: string
  courseId: string
  description: string | null
  duration: number
  totalMarks: number
  questions: string // JSON
  createdAt: string
  updatedAt: string
}

export type ExamResult = {
  id: string
  studentId: string
  examId: string
  score: number
  status: string
  answers: string | null
  takenAt: string
  exam?: Exam
}

export type Certificate = {
  id: string
  studentId: string
  courseId: string
  certificateNo: string
  issueDate: string
  grade: string
  status: string
  template: string
  course?: Course
  student?: Student
}

export type ImportantDate = {
  id: string
  title: string
  date: string
  description: string | null
  type: string
}

export type Video = {
  id: string
  title: string
  description: string | null
  url: string
  thumbnail: string | null
  duration: string | null
  courseId: string | null
  category: string
}

export type LiveSession = {
  id: string
  title: string
  description: string | null
  hostName: string
  scheduledAt: string
  status: string
  roomId: string
}

export type View =
  | 'landing'
  | 'login'
  | 'signup'
  | 'verify'
  | 'gallery'
  | 'admin-dashboard'
  | 'admin-students'
  | 'admin-student-detail'
  | 'admin-courses'
  | 'admin-dates'
  | 'admin-certificates'
  | 'admin-exams'
  | 'admin-videos'
  | 'admin-live'
  | 'admin-attendance'
  | 'admin-fee-receipts'
  | 'student-dashboard'
  | 'student-profile'
  | 'student-courses'
  | 'student-exams'
  | 'student-certificates'
  | 'student-videos'
  | 'student-live'
  | 'student-exam-taking'
  | 'student-practice'
  | 'student-fee-receipts'
