export type ModuleMark = {
  theoryTotal: number
  theoryObtained: number
  practicalTotal: number
  practicalObtained: number
}

export type ModuleMarks = Record<string, ModuleMark>

export type ResultMeta = {
  manualMarks?: ModuleMarks
  gradedAnswers?: any[]
}

const n = (value: unknown, fallback = 0) => {
  const valueAsNumber = Number(value)
  return Number.isFinite(valueAsNumber) ? valueAsNumber : fallback
}

export function parseModules(value: unknown): { name: string; subjects: string[] }[] {
  if (Array.isArray(value)) return value
  try {
    const parsed = JSON.parse(String(value || '[]'))
    return Array.isArray(parsed)
      ? parsed.map((m: any) => ({
          name: String(m?.name || m?.title || 'Module'),
          subjects: Array.isArray(m?.subjects) ? m.subjects.map(String) : [],
        }))
      : []
  } catch {
    return []
  }
}

export function readResultMeta(result: any): ResultMeta {
  try {
    const raw = result?.answers
    if (!raw) return {}
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (Array.isArray(parsed)) return { gradedAnswers: parsed }
    return {
      manualMarks: parsed?.manualMarks || undefined,
      gradedAnswers: Array.isArray(parsed?.gradedAnswers) ? parsed.gradedAnswers : [],
    }
  } catch {
    return {}
  }
}

export function getManualMarks(result: any): ModuleMarks {
  return readResultMeta(result).manualMarks || {}
}

export function buildModuleMarks(
  modules: { name: string; subjects: string[] }[],
  result: any,
): ModuleMarks {
  const manual = getManualMarks(result)
  const gradedAnswers = readResultMeta(result).gradedAnswers || []
  const output: ModuleMarks = {}

  for (const module of modules) {
    const existing = manual[module.name]
    if (existing) {
      output[module.name] = {
        theoryTotal: n(existing.theoryTotal),
        theoryObtained: Math.max(0, n(existing.theoryObtained)),
        practicalTotal: n(existing.practicalTotal),
        practicalObtained: Math.max(0, n(existing.practicalObtained)),
      }
      continue
    }

    const moduleAnswers = gradedAnswers.filter((answer: any) => {
      if (answer?.moduleName) return String(answer.moduleName) === module.name
      const subject = String(answer?.subject || '').toLowerCase()
      return subject && module.subjects.some((item) => String(item).toLowerCase() === subject)
    })

    const theoryTotal = moduleAnswers.reduce(
      (sum: number, answer: any) => sum + n(answer.maxMarks ?? answer.marks ?? answer.marksAwarded),
      0,
    )
    const theoryObtained = moduleAnswers.reduce(
      (sum: number, answer: any) => sum + n(answer.marksAwarded),
      0,
    )

    output[module.name] = {
      theoryTotal,
      theoryObtained,
      practicalTotal: 0,
      practicalObtained: 0,
    }
  }

  // Older exam results may only have a score (and no per-question answers).
  // Use that score to populate the marksheet instead of leaving every module blank.
  const hasRecordedScore = result?.score !== null && result?.score !== undefined
  if (
    hasRecordedScore &&
    modules.length > 0 &&
    Object.values(output).every((mark) => mark.theoryTotal === 0 && mark.practicalTotal === 0)
  ) {
    const score = Math.max(0, n(result.score))
    const examTotal = Math.max(0, n(result.exam?.totalMarks, 100)) || 100
    const percentage = Math.min(100, (score / examTotal) * 100)

    // Per-module detail is not available in legacy results. Show the recorded
    // percentage consistently for each module rather than fabricating a split.
    for (const module of modules) {
      output[module.name] = {
        theoryTotal: 100,
        theoryObtained: Math.round(percentage),
        practicalTotal: 0,
        practicalObtained: 0,
      }
    }
  }

  return output
}

export function calculateMarksheetTotals(moduleMarks: ModuleMarks) {
  let theoryTotal = 0
  let theoryObtained = 0
  let practicalTotal = 0
  let practicalObtained = 0

  Object.values(moduleMarks).forEach((mark) => {
    theoryTotal += n(mark.theoryTotal)
    theoryObtained += n(mark.theoryObtained)
    practicalTotal += n(mark.practicalTotal)
    practicalObtained += n(mark.practicalObtained)
  })

  const total = theoryTotal + practicalTotal
  const obtained = theoryObtained + practicalObtained
  const percentage = total > 0 ? (obtained / total) * 100 : 0

  return {
    theoryTotal,
    theoryObtained,
    practicalTotal,
    practicalObtained,
    total,
    obtained,
    percentage,
    grade: gradeFromPercentage(percentage),
    result: resultFromPercentage(percentage),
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
