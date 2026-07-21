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

export type SubjectMark = {
  name: string
  moduleName?: string  // Module name for display in brackets
  theoryTotal?: number
  theoryObtained?: number
  practicalTotal?: number
  practicalObtained?: number
  totalObtained?: number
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
  modules?: { name: string; subjects: string[] }[]
  // ✅ NEW: Actual exam marks from database
  subjectMarks?: SubjectMark[]
}
