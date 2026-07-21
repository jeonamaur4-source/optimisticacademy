import type { SubjectMark } from './printTypes'

/**
 * Builds module-wise marks from exam results and course modules
 * This function creates the subject marks array for marksheet display
 */
export function buildModuleMarks(
  examResults: any[] = [],
  modules: any[] = []
): SubjectMark[] {
  const marks: SubjectMark[] = []

  // If we have exam results with scores, use them
  if (examResults && examResults.length > 0) {
    examResults.forEach((result, index) => {
      const score = result.score ?? 0
      const totalMarks = result.exam?.totalMarks ?? 100
      
      // Calculate theory (60%) and practical (40%) breakdown
      const theoryTotal = 60
      const practicalTotal = 40
      const theoryObtained = Math.round((score / totalMarks) * theoryTotal)
      const practicalObtained = Math.round((score / totalMarks) * practicalTotal)

      marks.push({
        name: result.exam?.title || result.exam?.course?.courseName || `Subject ${index + 1}`,
        moduleName: result.exam?.moduleName || '',
        theoryTotal,
        theoryObtained,
        practicalTotal,
        practicalObtained,
        totalObtained: score
      })
    })
  }
  
  // If we have modules but no exam results, create placeholder rows
  else if (modules && modules.length > 0) {
    modules.forEach((mod, modIndex) => {
      const subjects = mod.subjects ? 
        (typeof mod.subjects === 'string' ? JSON.parse(mod.subjects) : mod.subjects) : []
      
      if (Array.isArray(subjects) && subjects.length > 0) {
        subjects.forEach((sub: string, subIndex: number) => {
          marks.push({
            name: sub,
            moduleName: mod.name || mod.moduleName || '',
            theoryTotal: 60,
            theoryObtained: 0,
            practicalTotal: 40,
            practicalObtained: 0,
            totalObtained: 0
          })
        })
      } else {
        // No subjects, just show module name
        marks.push({
          name: mod.name || mod.moduleName || `Module ${modIndex + 1}`,
          moduleName: '',
          theoryTotal: 60,
          theoryObtained: 0,
          practicalTotal: 40,
          practicalObtained: 0,
          totalObtained: 0
        })
      }
    })
  }

  return marks
}

/**
 * Calculates totals for marksheet
 */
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
