# Task ATTENDANCE-FEE Work Record

**Agent**: Attendance & Fee Receipt API Builder
**Task ID**: ATTENDANCE-FEE
**Task**: Build API routes for Attendance, Fee Receipt, and Practice Test (Next.js 16 + TypeScript + Prisma)

## Previous Context Reviewed
- Read `/home/z/my-project/worklog.md` to understand foundation (auth, db, schema, seed) and existing agent work.
- Read existing routes (`certificates`, `enrollments`, `exams/regenerate`) to follow established conventions:
  - Auth pattern: `await getSessionFromRequest(req)` -> 401 if null
  - Admin guard: `session.role !== 'ADMIN'` -> 403
  - Student scoping: filter by `session.studentId`; ignore/forbid other studentIds
  - Response shapes wrapped in object keys (e.g. `{ certificates }`, `{ enrollments }`)
  - Dynamic routes: `params: Promise<{ id: string }>` with `const { id } = await params`
- Confirmed Prisma schema already has `Attendance` (id, studentId, date, status, note) and `FeeReceipt` (id, studentId, receiptNo @unique, amount, paymentType, courseId?, paymentDate, remarks?) models with proper relations.
- Confirmed `generateQuestionsForSubjects(subjects)` in `@/lib/questionBank` returns questions including `correctAnswer` (must be stripped before returning to students).

## Files Created (5)

1. `src/app/api/attendance/route.ts`
   - GET (admin: all + filters `?studentId=`/`?date=`; student: own only) with student summary include.
   - POST (admin only) `{ studentId, date, status, note? }` with status whitelist PRESENT|ABSENT|LATE.

2. `src/app/api/attendance/[id]/route.ts`
   - PUT (admin only): update status/note with whitelist validation.
   - DELETE (admin only): verify-exists then delete.

3. `src/app/api/fee-receipts/route.ts`
   - GET (admin: all + optional `?studentId=`; student: own only) with student + course include.
   - POST (admin only) `{ studentId, amount, paymentType, courseId?, paymentDate, remarks? }`.
   - Auto-generates `receiptNo = RCP-YYYYMMDD-XXXXXX` (6 random digits) with 10-attempt collision-retry loop checking DB uniqueness.

4. `src/app/api/fee-receipts/[id]/route.ts`
   - GET: single receipt with full student + course. Students restricted to own (403 otherwise).
   - DELETE (admin only).

5. `src/app/api/practice-test/route.ts`
   - GET (any authenticated user): generates 10 random unique questions.
   - Students: subjects pulled from enrolled courses (Enrollment -> Course.modules JSON `{name, subjects: string[]}`).
   - Admin: subjects pulled from all courses.
   - Uses `generateQuestionsForSubjects(subjects)`, shuffles, slices 10, strips `correctAnswer`.
   - Returns `{ questions: [{ id, question, options, marks }] }` (no correctAnswer).

## Key Implementation Details

### Auth + Role Guards
- All routes start with `const session = await getSessionFromRequest(req)` -> 401 if null.
- Admin-only operations (POST/PUT/DELETE on attendance; POST/DELETE on fee-receipts) check `session.role !== 'ADMIN'` -> 403.
- Student-scoped GETs hardcode `where: { studentId: session.studentId }` so students can never read another student's records.

### Receipt Number Generation
```ts
function generateReceiptNo(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(100000 + Math.random() * 900000))
  return `RCP-${y}${m}${d}-${rand}`
}
```
With retry loop checking `db.feeReceipt.findUnique({ where: { receiptNo } })` up to 10 times.

### Status / Payment Type Whitelists
- Attendance status: `['PRESENT', 'ABSENT', 'LATE']` (default PRESENT)
- Payment type: `['ONE_TIME', 'INSTALLMENT', 'MONTHLY']` (default ONE_TIME)
- PUT route returns 400 on invalid status.

### Practice Test Cheating Prevention
Used object destructuring to omit `correctAnswer`:
```ts
const safeQuestions = picked.map(({ id, question, options, marks }) => ({
  id, question, options, marks,
}))
```

## Validation
- `bun run lint` -> exit code 0 (0 errors, 0 warnings) on full project.
- Dev server still serving `/` 200 OK (no regressions observed in dev.log).

## Response Shapes (for frontend consumers)
- `GET /api/attendance` -> `{ attendance: Attendance[] }`
- `POST /api/attendance` -> `{ attendance: Attendance }` (201)
- `PUT /api/attendance/[id]` -> `{ attendance: Attendance }`
- `DELETE /api/attendance/[id]` -> `{ success: true }`
- `GET /api/fee-receipts` -> `{ receipts: FeeReceipt[] }`
- `POST /api/fee-receipts` -> `{ receipt: FeeReceipt }` (201)
- `GET /api/fee-receipts/[id]` -> `{ receipt: FeeReceipt }`
- `DELETE /api/fee-receipts/[id]` -> `{ success: true }`
- `GET /api/practice-test` -> `{ questions: { id, question, options, marks }[] }`

## Status
- All 5 routes implemented and lint-clean.
- Ready for frontend integration (Attendance views, Fee Receipt views, Practice Test view).
