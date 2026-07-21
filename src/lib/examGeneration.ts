export type GeneratedQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
  moduleName: string
  subject: string
}

const templates = [
  {
    q: (s: string) => `Which of the following is correct about ${s}?`,
    opts: (s: string) => [`It is an important component of computer education`, `It refers to a type of food item`, `It is a brand of mobile phone`, `It is a country name`],
    correct: 0,
  },
  {
    q: (s: string) => `What does ${s} primarily deal with?`,
    opts: (s: string) => [`Cooking recipes`, `Computer-related concepts and applications`, `Geography and maps`, `Sports and games`],
    correct: 1,
  },
  {
    q: (s: string) => `In which category does ${s} fall?`,
    opts: (s: string) => [`Medical Science`, `Agriculture`, `Computer Education / Information Technology`, `Music and Arts`],
    correct: 2,
  },
  {
    q: (s: string) => `Why is learning ${s} important?`,
    opts: (s: string) => [`It helps in understanding computer fundamentals`, `It is only for entertainment`, `It has no real-world use`, `It is illegal to learn`],
    correct: 0,
  },
  {
    q: (s: string) => `Which statement about ${s} is TRUE?`,
    opts: (s: string) => [`It is irrelevant to modern technology`, `It is only used in the 1990s`, `It is a useful skill in today's digital world`, `It cannot be learned by students`],
    correct: 2,
  },
]

export function parseCourseModules(value: unknown): { name: string; subjects: string[] }[] {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    return Array.isArray(parsed)
      ? parsed.map((m: any) => ({ name: String(m?.name || m?.title || 'Module'), subjects: Array.isArray(m?.subjects) ? m.subjects.map(String) : [] }))
      : []
  } catch {
    return []
  }
}

export function buildQuestionsFromModules(modules: { name: string; subjects: string[] }[]): GeneratedQuestion[] {
  const entries: { moduleName: string; subject: string; template: any }[] = []
  for (const module of modules) {
    for (const subject of module.subjects) {
      for (let i = 0; i < 3; i++) {
        entries.push({ moduleName: module.name, subject, template: templates[(entries.length + i) % templates.length] })
      }
    }
  }

  if (!entries.length) return []
  const base = Math.floor(100 / entries.length)
  const remainder = 100 - base * entries.length

  return entries.map((entry, index) => {
    const tpl = entry.template
    const opts = tpl.opts(entry.subject)
    const correctText = opts[tpl.correct]
    const shuffled = [...opts].sort(() => Math.random() - 0.5)
    return {
      id: `q${index + 1}`,
      question: tpl.q(entry.subject),
      options: shuffled,
      correctAnswer: shuffled.indexOf(correctText),
      marks: base + (index < remainder ? 1 : 0),
      moduleName: entry.moduleName,
      subject: entry.subject,
    }
  })
}

export function attachMetadataToLegacyQuestions(questions: any[], modules: { name: string; subjects: string[] }[]) {
  const flat = modules.flatMap((m) => m.subjects.map((subject) => ({ moduleName: m.name, subject })))
  return questions.map((q, index) => {
    if (q.moduleName && q.subject) return q
    const text = String(q.question || '').toLowerCase()
    const match = flat.find((x) => text.includes(x.subject.toLowerCase())) || flat[index % Math.max(flat.length, 1)]
    return { ...q, moduleName: match?.moduleName || 'General', subject: match?.subject || 'General' }
  })
}
