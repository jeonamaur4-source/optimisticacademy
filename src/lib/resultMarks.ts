export type ManualMarks = {
  theoryObtained?: number | null
  practicalObtained?: number | null
  theoryTotal?: number | null
  practicalTotal?: number | null
}

function num(value: unknown, fallback = 0): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export function getManualMarks(result: any): ManualMarks {
  const manual = result?.manualMarks ?? result?.marksOverride ?? {}

  return {
    theoryObtained: manual.theoryObtained ?? null,
    practicalObtained: manual.practicalObtained ?? null,
    theoryTotal: manual.theoryTotal ?? null,
    practicalTotal: manual.practicalTotal ?? null,
  }
}

export function findResultForModule(
  results: any[] = [],
  module: any
): any | null {
  const moduleId = String(module?.id ?? '')
  const moduleName = String(module?.name ?? module?.title ?? '').trim().toLowerCase()

  return (
    results.find((r) => String(r?.moduleId ?? '') === moduleId) ??
    results.find((r) => {
      const name = String(r?.exam?.title ?? r?.examTitle ?? r?.title ?? '')
        .trim()
        .toLowerCase()
      return name === moduleName
    }) ??
    null
  )
}

export function calculateMarksheetTotals(
  theoryObtained: number,
  theoryTotal: number,
  practicalObtained: number,
  practicalTotal: number
) {
  const tObt = num(theoryObtained)
  const tTotal = num(theoryTotal)
  const pObt = num(practicalObtained)
  const pTotal = num(practicalTotal)

  return {
    theoryObtained: tObt,
    theoryTotal: tTotal,
    practicalObtained: pObt,
    practicalTotal: pTotal,
    total: tTotal + pTotal,
    obtained: tObt + pObt,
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