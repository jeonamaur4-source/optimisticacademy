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

    const moduleAnswers = gradedAnswers.filter((a: any) => {
      if (a?.moduleName) return String(a.moduleName) === module.name
      const subject = String(a?.subject || '').toLowerCase()
      return subject && module.subjects.some((s) => String(s).toLowerCase() === subject)
    })

    const theoryTotal = moduleAnswers.reduce(
      (sum: number, a: any) => sum + n(a.maxMarks ?? a.marks ?? a.marksAwarded),
      0,
    )
    const theoryObtained = moduleAnswers.reduce(
      (sum: number, a: any) => sum + n(a.marksAwarded),
      0,
    )

    output[module.name] = {
      theoryTotal,
      theoryObtained,
      practicalTotal: 0,
      practicalObtained: 0,
    }
  }

  // Legacy results did not store module metadata. Preserve the real score instead of inventing marks.
  if (
    gradedAnswers.length > 0 &&
    modules.length > 0 &&
    Object.values(output).every((m) => m.theoryTotal === 0 && m.practicalTotal === 0)
  ) {
    const total = n(result?.score)
    const perModule = total / modules.length
    for (const module of modules) {
      output[module.name] = {
        theoryTotal: 100,
        theoryObtained: Math.round(perModule),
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

  Object.values(moduleMarks).forEach((m) => {
    theoryTotal += n(m.theoryTotal)
    theoryObtained += n(m.theoryObtained)
    practicalTotal += n(m.practicalTotal)
    practicalObtained += n(m.practicalObtained)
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
