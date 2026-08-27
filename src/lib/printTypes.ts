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

export type ModuleMark = { theoryTotal: number; theoryObtained: number; practicalTotal: number; practicalObtained: number }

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
  modules: { name: string; subjects: string[] }[]
  moduleMarks?: Record<string, ModuleMark> | any[]
  subjectMarks?: any[]
  result?: any
}
