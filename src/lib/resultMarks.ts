import type { SubjectMark } from './printTypes'

/**
 * Builds module-wise marks from exam results and course modules
 * This function creates the subject marks array for marksheet display
 */
export function buildModuleMarks(
  modulesInput: any = [],
  resultInput: any = null
): SubjectMark[] {
  const marks: SubjectMark[] = []
  const modulesList = Array.isArray(modulesInput) ? modulesInput : []

  // Check for manual marks inside answers
  let manualMarks: any = null
  if (resultInput?.answers) {
    try {
      const parsed = typeof resultInput.answers === 'string' ? JSON.parse(resultInput.answers) : resultInput.answers
      manualMarks = parsed?.manualMarks || null
    } catch {
      manualMarks = null
    }
  }

  if (modulesList.length > 0) {
    modulesList.forEach((mod, modIndex) => {
      const subjects = mod.subjects
        ? (typeof mod.subjects === 'string' ? JSON.parse(mod.subjects) : mod.subjects)
        : []

      const mMark = manualMarks?.[mod.name] || {}
      const theoryTotal = Number(mMark.theoryTotal) || 60
      const theoryObtained = Number(mMark.theoryObtained) || 0
      const practicalTotal = Number(mMark.practicalTotal) || 40
      const practicalObtained = Number(mMark.practicalObtained) || 0
      const totalObtained = theoryObtained + practicalObtained

      if (Array.isArray(subjects) && subjects.length > 0) {
        subjects.forEach((sub: string) => {
          marks.push({
            name: sub,
            moduleName: mod.name || mod.moduleName || '',
            theoryTotal,
            theoryObtained,
            practicalTotal,
            practicalObtained,
            totalObtained
          })
        })
      } else {
        marks.push({
          name: mod.name || mod.moduleName || `Module ${modIndex + 1}`,
          moduleName: '',
          theoryTotal,
          theoryObtained,
          practicalTotal,
          practicalObtained,
          totalObtained
        })
      }
    })
  } else if (Array.isArray(resultInput) && resultInput.length > 0) {
    resultInput.forEach((res, index) => {
      const score = res.score ?? 0
      const totalMarks = res.exam?.totalMarks ?? 100
      const theoryTotal = 60
      const practicalTotal = 40
      const theoryObtained = Math.round((score / Math.max(1, totalMarks)) * theoryTotal)
      const practicalObtained = Math.round((score / Math.max(1, totalMarks)) * practicalTotal)

      marks.push({
        name: res.exam?.title || res.exam?.course?.courseName || `Subject ${index + 1}`,
        moduleName: res.exam?.moduleName || '',
        theoryTotal,
        theoryObtained,
        practicalTotal,
        practicalObtained,
        totalObtained: score
      })
    })
  }

  return marks
}

/**
 * Calculates totals for marksheet
 */
export function gradeFromPercentage(percentage: number | string): string {
  const p = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  if (p >= 90) return 'A+'
  if (p >= 80) return 'A'
  if (p >= 70) return 'B+'
  if (p >= 60) return 'B'
  if (p >= 50) return 'C'
  if (p >= 40) return 'D'
  return 'F'
}

export function resultFromPercentage(percentage: number | string): string {
  const p = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  return p >= 40 ? 'PASS' : 'FAIL'
}

export function parseModules(raw: string): { name: string; subjects: string[] }[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed
        .filter((m) => m && typeof m === 'object')
        .map((m) => ({
          name: typeof m.name === 'string' ? m.name : '',
          subjects: Array.isArray(m.subjects)
            ? m.subjects.filter((s: any) => typeof s === 'string')
            : [],
        }))
    }
  } catch {
    // ignore parse errors
  }
  return []
}

export function calculateMarksheetTotals(subjectMarks: SubjectMark[]) {
  let totalObtained = 0
  let totalMax = 0

  subjectMarks.forEach(mark => {
    totalObtained += mark.totalObtained ?? 0
    totalMax += (mark.theoryTotal ?? 60) + (mark.practicalTotal ?? 40)
  })

  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0'
  
  let grade = '-'
  if (parseFloat(percentage) >= 90) grade = 'A+'
  else if (parseFloat(percentage) >= 80) grade = 'A'
  else if (parseFloat(percentage) >= 70) grade = 'B+'
  else if (parseFloat(percentage) >= 60) grade = 'B'
  else if (parseFloat(percentage) >= 50) grade = 'C'
  else if (parseFloat(percentage) >= 40) grade = 'D'
  else grade = 'F'

  const result = parseFloat(percentage) >= 40 ? 'PASS' : 'FAIL'

  return {
    totalObtained,
    totalMax,
    percentage,
    grade,
    result
  }
}
