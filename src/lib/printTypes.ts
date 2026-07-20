export type CertificateData = {
  studentName: string
  fatherName: string
  courseName: string
  courseGroup: string
  duration: number
  grade: string
  certificateNo: string
  accountNo: string
  issueDate: string
  admissionDate: string
  dob: string
  image?: string | null
}

export type MarksheetData = {
  studentName: string
  fatherName: string
  courseName: string
  courseGroup: string
  duration: number
  certificateNo: string
  accountNo: string
  issueDate: string
  admissionDate: string
  dob: string
  session?: string
  image?: string | null
  modules: { name: string; subjects?: string[] }[]
  examResults?: { exam?: { id?: string; title?: string; totalMarks?: number }; score?: number; status?: string; takenAt?: string }[]
}
