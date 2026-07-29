import type { SubjectMark } from './printTypes'

export type ModuleMarks = Record<string, {
  theoryTotal: number
  theoryObtained: number
  practicalTotal: number
  practicalObtained: number
}>

export function parseModules(modulesStr: any): any[] {
  if (!modulesStr) return []
  if (typeof modulesStr !== 'string') return modulesStr
  try {
    return JSON.parse(modulesStr)
  } catch {
    return []
  }
}

export function findResultForModule(results: any[] = [], module: any): any | null {
  const moduleId = String(module?.id ?? '')
  const moduleName = String(module?.name ?? module?.title ?? '').trim().toLowerCase()

  return (
    results.find((r) => String(r?.moduleId ?? '') === moduleId) ??
    results.find((r) => {
      const name = String(r?.exam?.title ?? r?.examTitle ?? r?.title ?? '')
        .trim()
        .toLowerCase()
      return name === moduleName || name.includes(moduleName) || moduleName.includes(name)
    }) ??
    null
  )
}

/**
 * Builds module-wise marks from exam results and course modules
 * This function creates the subject marks array for marksheet display.
 * Signature updated: modules is the first parameter, examResults is the second.
 */
export function buildModuleMarks(
  modules: any[] = [],
  examResults: any | any[] = []
): SubjectMark[] {
  const marks: SubjectMark[] = []

  let results: any[] = []
  if (examResults) {
    if (Array.isArray(examResults)) {
      results = examResults
    } else {
      results = [examResults]
    }
  }

  // If we have course modules, build rows for each module
  if (modules && modules.length > 0) {
    modules.forEach((mod, modIndex) => {
      const subjects = mod.subjects ?
        (typeof mod.subjects === 'string' ? JSON.parse(mod.subjects) : mod.subjects) : []

      const displayName = Array.isArray(subjects) && subjects.length > 0
        ? `${mod.name} (${subjects.join(', ')})`
        : mod.name

      const r = findResultForModule(results, mod)
      const theoryTotal = 60
      const practicalTotal = 40

      if (r) {
        const score = r.score ?? 0
        const totalMarks = r.exam?.totalMarks ?? 100
        const theoryObtained = Math.round((score / totalMarks) * theoryTotal)
        const practicalObtained = Math.round((score / totalMarks) * practicalTotal)

        marks.push({
          name: displayName,
          moduleName: mod.name || '',
          theoryTotal,
          theoryObtained,
          practicalTotal,
          practicalObtained,
          totalObtained: score
        })
      } else {
        marks.push({
          name: displayName,
          moduleName: mod.name || '',
          theoryTotal,
          practicalTotal,
        })
      }
    })
  }
  // Otherwise, fall back to building rows directly from exam results
  else if (results && results.length > 0) {
    results.forEach((result, index) => {
      const score = result.score ?? 0
      const totalMarks = result.exam?.totalMarks ?? 100
      const theoryTotal = 60
      const practicalTotal = 40
      const theoryObtained = Math.round((score / totalMarks) * theoryTotal)
      const practicalObtained = Math.round((score / totalMarks) * practicalTotal)

      marks.push({
        name: result.exam?.title || `Module ${index + 1}`,
        moduleName: result.exam?.moduleName || '',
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
export function calculateMarksheetTotals(subjectMarks: SubjectMark[] | Record<string, any>) {
  let theoryObtained = 0
  let theoryTotal = 0
  let practicalObtained = 0
  let practicalTotal = 0
  let obtained = 0
  let total = 0

  if (Array.isArray(subjectMarks)) {
    subjectMarks.forEach(mark => {
      const tMax = mark.theoryTotal ?? 60
      const pMax = mark.practicalTotal ?? 40
      theoryTotal += tMax
      theoryObtained += typeof mark.theoryObtained === 'number' ? mark.theoryObtained : 0
      practicalTotal += pMax
      practicalObtained += typeof mark.practicalObtained === 'number' ? mark.practicalObtained : 0
      obtained += typeof mark.totalObtained === 'number' ? mark.totalObtained : ((mark.theoryObtained || 0) + (mark.practicalObtained || 0))
      total += tMax + pMax
    })
  } else if (subjectMarks && typeof subjectMarks === 'object') {
    Object.values(subjectMarks).forEach((mark: any) => {
      const tMax = mark.theoryTotal ?? 60
      const pMax = mark.practicalTotal ?? 40
      theoryTotal += tMax
      theoryObtained += typeof mark.theoryObtained === 'number' ? mark.theoryObtained : 0
      practicalTotal += pMax
      practicalObtained += typeof mark.practicalObtained === 'number' ? mark.practicalObtained : 0
      obtained += typeof mark.totalObtained === 'number' ? mark.totalObtained : ((mark.theoryObtained || 0) + (mark.practicalObtained || 0))
      total += tMax + pMax
    })
  }

  const percentageNum = total > 0 ? (obtained / total) * 100 : 0
  const percentage = percentageNum.toFixed(1)
  const grade = gradeFromPercentage(percentageNum)
  const result = resultFromPercentage(percentageNum)

  return {
    theoryObtained,
    theoryTotal,
    practicalObtained,
    practicalTotal,
    obtained,
    total,
    percentage: parseFloat(percentage),
    grade,
    result
  }
}

export function gradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return 'A+'
  if (percentage >= 80) return 'A'
  if (percentage >= 70) return 'B+'
  if (percentage >= 60) return 'B'
  if (percentage >= 50) return 'C'
  if (percentage >= 40) return 'D'
  return 'F'
}

export function resultFromPercentage(percentage: number): string {
  return percentage >= 40 ? 'PASS' : 'FAIL'
}
