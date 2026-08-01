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

  // If the provided results are already pre-computed SubjectMark objects, return them directly
  if (results.length > 0 && (
    results[0]?.theoryObtained !== undefined ||
    results[0]?.practicalObtained !== undefined ||
    results[0]?.totalObtained !== undefined ||
    results[0]?.theoryTotal !== undefined
  )) {
    return results as SubjectMark[]
  }

  // If we have course modules, build rows for each module
  if (modules && modules.length > 0) {
    modules.forEach((mod, modIndex) => {
      const subjects = mod.subjects ?
        (typeof mod.subjects === 'string' ? JSON.parse(mod.subjects) : mod.subjects) : []

      const displayName = Array.isArray(subjects) && subjects.length > 0
        ? `${mod.name} (${subjects.join(', ')})`
        : mod.name

      // 1. Try to find a direct module-specific match
      let r = findResultForModule(results, mod)

      // 2. If no module-specific result but results exist, fallback to the overall exam result
      if (!r && results.length > 0) {
        r = results[0]
      }

      const theoryTotal = 60
      const practicalTotal = 40

      if (r) {
        // If r is already a pre-computed SubjectMark with obtained marks, use them directly
        if (r.theoryObtained !== undefined || r.practicalObtained !== undefined) {
          marks.push({
            name: displayName,
            moduleName: mod.name || '',
            theoryTotal: r.theoryTotal ?? theoryTotal,
            theoryObtained: r.theoryObtained,
            practicalTotal: r.practicalTotal ?? practicalTotal,
            practicalObtained: r.practicalObtained,
            totalObtained: r.totalObtained ?? ((r.theoryObtained || 0) + (r.practicalObtained || 0))
          })
          return
        }

        // Parse answers to check for manual marks or gradedAnswers
        let parsedAnswers: any = null
        try {
          parsedAnswers = typeof r.answers === 'string' ? JSON.parse(r.answers) : r.answers
        } catch {}

        // Check if there are manual marks saved for this module with high tolerance for key mismatches
        const manualMark = parsedAnswers?.manualMarks?.[mod.name] ||
                           parsedAnswers?.manualMarks?.[displayName] ||
                           (() => {
                             if (!parsedAnswers?.manualMarks) return null
                             const keys = Object.keys(parsedAnswers.manualMarks)
                             const modNameNorm = mod.name.trim().toLowerCase()
                             const dispNameNorm = displayName.trim().toLowerCase()
                             const foundKey = keys.find(k => {
                               const kNorm = k.trim().toLowerCase()
                               return kNorm === modNameNorm || kNorm === dispNameNorm || kNorm.includes(modNameNorm) || modNameNorm.includes(kNorm)
                             })
                             return foundKey ? parsedAnswers.manualMarks[foundKey] : null
                           })()

        if (manualMark) {
          const tObt = typeof manualMark.theoryObtained === 'number' ? manualMark.theoryObtained : 0
          const pObt = typeof manualMark.practicalObtained === 'number' ? manualMark.practicalObtained : 0
          const totObt = typeof manualMark.totalObtained === 'number' ? manualMark.totalObtained : (tObt + pObt)

          marks.push({
            name: displayName,
            moduleName: mod.name || '',
            theoryTotal: manualMark.theoryTotal ?? theoryTotal,
            theoryObtained: tObt,
            practicalTotal: manualMark.practicalTotal ?? practicalTotal,
            practicalObtained: pObt,
            totalObtained: totObt
          })
        } else {
          // No manual marks, let's check gradedAnswers for module-wise sum
          const gradedAnswers = parsedAnswers?.gradedAnswers
          let theoryObtained = 0
          let practicalObtained = 0
          let totalObtained = 0
          let matched = false

          if (Array.isArray(gradedAnswers) && gradedAnswers.length > 0) {
            // Find questions belonging to this module
            const modAnswers = gradedAnswers.filter((ans: any) =>
              String(ans.moduleName || '').trim().toLowerCase() === mod.name.trim().toLowerCase()
            )

            if (modAnswers.length > 0) {
              matched = true
              const modScore = modAnswers.reduce((sum: number, ans: any) => sum + (ans.marksAwarded || 0), 0)
              const modTotal = modAnswers.reduce((sum: number, ans: any) => sum + (ans.maxMarks || 0), 0) || 1
              totalObtained = modScore
              theoryObtained = Math.round((modScore / modTotal) * theoryTotal)
              practicalObtained = Math.round((modScore / modTotal) * practicalTotal)
            }
          }

          // Proportional fallback from overall exam score if not matched by questions
          if (!matched) {
            const score = r.score ?? 0
            const totalMarks = r.exam?.totalMarks ?? 100
            totalObtained = Math.round((score / totalMarks) * (theoryTotal + practicalTotal))
            theoryObtained = Math.round((score / totalMarks) * theoryTotal)
            practicalObtained = Math.round((score / totalMarks) * practicalTotal)
          }

          marks.push({
            name: displayName,
            moduleName: mod.name || '',
            theoryTotal,
            theoryObtained,
            practicalTotal,
            practicalObtained,
            totalObtained
          })
        }
      } else {
        // No exam result at all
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

      const tObt = typeof mark.theoryObtained === 'number' ? mark.theoryObtained : (Number(mark.theoryObtained) || 0)
      const pObt = typeof mark.practicalObtained === 'number' ? mark.practicalObtained : (Number(mark.practicalObtained) || 0)

      theoryObtained += tObt
      practicalObtained += pObt

      const tot = typeof mark.totalObtained === 'number' ? mark.totalObtained : (Number(mark.totalObtained) || (tObt + pObt))
      obtained += tot
      total += tMax + pMax
    })
  } else if (subjectMarks && typeof subjectMarks === 'object') {
    Object.values(subjectMarks).forEach((mark: any) => {
      const tMax = mark.theoryTotal ?? 60
      const pMax = mark.practicalTotal ?? 40
      theoryTotal += tMax

      const tObt = typeof mark.theoryObtained === 'number' ? mark.theoryObtained : (Number(mark.theoryObtained) || 0)
      const pObt = typeof mark.practicalObtained === 'number' ? mark.practicalObtained : (Number(mark.practicalObtained) || 0)

      theoryObtained += tObt
      practicalObtained += pObt

      const tot = typeof mark.totalObtained === 'number' ? mark.totalObtained : (Number(mark.totalObtained) || (tObt + pObt))
      obtained += tot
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