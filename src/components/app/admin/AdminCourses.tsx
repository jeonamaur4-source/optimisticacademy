'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  BookOpen,
  Layers,
  X,
  GraduationCap,
  IndianRupee,
  CalendarClock,
} from 'lucide-react'

type CourseModule = {
  name: string
  subjects: string[]
}

type Course = {
  id: string
  courseGroup: string
  courseName: string
  duration: number
  admissionFee: number
  tuitionFee: number
  totalFee: number
  modules: string // JSON string
  createdAt: string
  updatedAt: string
}

type CourseForm = {
  courseGroup: string
  courseName: string
  duration: number | string
  admissionFee: number | string
  tuitionFee: number | string
  totalFee: number | string
}

const emptyForm: CourseForm = {
  courseGroup: '',
  courseName: '',
  duration: '',
  admissionFee: '',
  tuitionFee: '',
  totalFee: '',
}

// Safely parse modules JSON
function parseModules(raw: string): CourseModule[] {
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

const formatINR = (n: number) =>
  '₹' + (Number(n) || 0).toLocaleString('en-IN')

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Form state
  const [form, setForm] = useState<CourseForm>(emptyForm)
  const [modules, setModules] = useState<CourseModule[]>([])
  // Per-module subject input drafts
  const [subjectDrafts, setSubjectDrafts] = useState<string[]>([])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await api.listCourses()
      // API may return array directly or { courses: [...] }
      const list: Course[] = Array.isArray(res) ? res : res.courses || []
      setCourses(list)
    } catch (e: any) {
      toast.error(e.message || 'Failed to load courses')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filtered list
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return courses
    return courses.filter((c) => {
      return (
        c.courseName?.toLowerCase().includes(q) ||
        c.courseGroup?.toLowerCase().includes(q)
      )
    })
  }, [courses, search])

  // ---------- Form helpers ----------
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModules([{ name: '', subjects: [] }])
    setSubjectDrafts([''])
    setFormOpen(true)
  }

  const openEdit = (course: Course) => {
    setEditing(course)
    const parsed = parseModules(course.modules)
    setForm({
      courseGroup: course.courseGroup || '',
      courseName: course.courseName || '',
      duration: course.duration ?? '',
      admissionFee: course.admissionFee ?? '',
      tuitionFee: course.tuitionFee ?? '',
      totalFee: course.totalFee ?? '',
    })
    setModules(parsed.length > 0 ? parsed : [{ name: '', subjects: [] }])
    setSubjectDrafts(parsed.length > 0 ? parsed.map(() => '') : [''])
    setFormOpen(true)
  }

  // Auto-calculate total when admission/tuition change (only if user hasn't manually overridden)
  const handleFeeChange = (field: 'admissionFee' | 'tuitionFee' | 'totalFee', value: string) => {
    const num = value === '' ? '' : Number(value)
    setForm((prev) => {
      const next: CourseForm = { ...prev, [field]: num }
      // Auto-calc total if changing admission or tuition
      if (field === 'admissionFee' || field === 'tuitionFee') {
        const adm = Number(next.admissionFee) || 0
        const tui = Number(next.tuitionFee) || 0
        next.totalFee = adm + tui
      }
      return next
    })
  }

  // ---------- Module builder helpers ----------
  const addModule = () => {
    setModules((prev) => [...prev, { name: '', subjects: [] }])
    setSubjectDrafts((prev) => [...prev, ''])
  }

  const removeModule = (index: number) => {
    setModules((prev) => prev.filter((_, i) => i !== index))
    setSubjectDrafts((prev) => prev.filter((_, i) => i !== index))
  }

  const updateModuleName = (index: number, name: string) => {
    setModules((prev) =>
      prev.map((m, i) => (i === index ? { ...m, name } : m))
    )
  }

  const updateSubjectDraft = (index: number, value: string) => {
    setSubjectDrafts((prev) =>
      prev.map((d, i) => (i === index ? value : d))
    )
  }

  const addSubject = (index: number) => {
    const draft = subjectDrafts[index]?.trim() || ''
    if (!draft) return
    // Support comma-separated input
    const parts = draft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    setModules((prev) =>
      prev.map((m, i) =>
        i === index ? { ...m, subjects: [...m.subjects, ...parts] } : m
      )
    )
    updateSubjectDraft(index, '')
  }

  const removeSubject = (modIndex: number, subjIndex: number) => {
    setModules((prev) =>
      prev.map((m, i) =>
        i === modIndex
          ? { ...m, subjects: m.subjects.filter((_, j) => j !== subjIndex) }
          : m
      )
    )
  }

  const handleSubjectKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSubject(index)
    }
  }

  // ---------- Submit ----------
  const handleSubmit = async () => {
    if (!form.courseName.trim()) {
      toast.error('Please enter a course name')
      return
    }
    if (!form.courseGroup.trim()) {
      toast.error('Please enter a course group')
      return
    }

    // Sanitize modules - drop empty ones, ensure subjects are strings
    const cleanModules = modules
      .filter((m) => m.name.trim() || m.subjects.length > 0)
      .map((m) => ({
        name: m.name.trim(),
        subjects: m.subjects.map((s) => String(s).trim()).filter(Boolean),
      }))

    setSubmitting(true)
    try {
      const payload = {
        courseGroup: form.courseGroup.trim(),
        courseName: form.courseName.trim(),
        duration: Number(form.duration) || 0,
        admissionFee: Number(form.admissionFee) || 0,
        tuitionFee: Number(form.tuitionFee) || 0,
        totalFee: Number(form.totalFee) || 0,
        modules: JSON.stringify(cleanModules),
      }
      if (editing) {
        await api.updateCourse(editing.id, payload)
        toast.success('Course updated successfully')
      } else {
        await api.createCourse(payload)
        toast.success('Course created successfully')
      }
      setFormOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to save course')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Delete ----------
  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteCourse(deleteId)
      toast.success('Course deleted successfully')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete course')
    }
  }

  // ---------- Render helpers ----------
  const totalSubjects = (course: Course) => {
    return parseModules(course.modules).reduce(
      (acc, m) => acc + m.subjects.length,
      0
    )
  }

  return (
    <div>
      <PageHeader
        title="Course Management"
        subtitle="Create and manage courses, modules, and subjects"
        action={
          <Button
            onClick={openCreate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            ADD COURSE
          </Button>
        }
      />

      {/* Search Bar */}
      <div className="relative mb-5 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by course name or group..."
          className="pl-9 bg-white border-gray-200"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center text-gray-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium">
              {search ? 'No matching courses' : 'No courses found'}
            </p>
            <p className="text-sm mt-1">
              {search
                ? 'Try a different search term'
                : 'Add your first course to get started'}
            </p>
            {!search && (
              <Button
                onClick={openCreate}
                className="mt-4 bg-green-600 hover:bg-green-700 text-white"
              >
                <Plus className="w-4 h-4 mr-1" />
                ADD COURSE
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course) => {
            const mods = parseModules(course.modules)
            return (
              <Card
                key={course.id}
                className="border-0 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden"
              >
                <CardContent className="p-4 flex flex-col flex-1">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-gray-800 text-base leading-snug break-words flex-1">
                      {course.courseName}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="bg-orange-100 text-orange-700 hover:bg-orange-100 flex-shrink-0 whitespace-nowrap"
                    >
                      {course.courseGroup || 'N/A'}
                    </Badge>
                  </div>

                  {/* Meta row: duration + counts */}
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5" />
                      {course.duration || 0} days
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      {mods.length} module{mods.length !== 1 ? 's' : ''}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {totalSubjects(course)} subject
                      {totalSubjects(course) !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Fees */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="bg-gray-50 rounded-md p-2 text-center">
                      <div className="text-[10px] text-gray-500 uppercase font-medium">
                        Admission
                      </div>
                      <div className="text-sm font-semibold text-gray-800 mt-0.5">
                        {formatINR(course.admissionFee)}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-md p-2 text-center">
                      <div className="text-[10px] text-gray-500 uppercase font-medium">
                        Tuition
                      </div>
                      <div className="text-sm font-semibold text-gray-800 mt-0.5">
                        {formatINR(course.tuitionFee)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-md p-2 text-center border border-orange-100">
                      <div className="text-[10px] text-orange-600 uppercase font-medium">
                        Total
                      </div>
                      <div className="text-sm font-bold text-orange-700 mt-0.5">
                        {formatINR(course.totalFee)}
                      </div>
                    </div>
                  </div>

                  {/* Modules accordion */}
                  <div className="flex-1">
                    {mods.length > 0 ? (
                      <Accordion type="multiple" className="w-full">
                        <AccordionItem value="modules" className="border-b-0">
                          <AccordionTrigger className="py-2 text-sm font-medium text-gray-700 hover:no-underline">
                            <span className="flex items-center gap-2">
                              <Layers className="w-4 h-4 text-orange-500" />
                              View Modules ({mods.length})
                            </span>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 max-h-64 overflow-y-auto custom-scroll pr-1">
                              {mods.map((m, mi) => (
                                <div
                                  key={mi}
                                  className="rounded-md border border-gray-200 bg-white p-2.5"
                                >
                                  <div className="flex items-center gap-2 mb-1.5">
                                    <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                                      {mi + 1}
                                    </span>
                                    <span className="text-sm font-semibold text-gray-800 break-words">
                                      {m.name || 'Untitled Module'}
                                    </span>
                                    <Badge
                                      variant="secondary"
                                      className="ml-auto bg-gray-100 text-gray-600 text-[10px] flex-shrink-0"
                                    >
                                      {m.subjects.length} subj.
                                    </Badge>
                                  </div>
                                  {m.subjects.length > 0 ? (
                                    <div className="flex flex-wrap gap-1 pl-7">
                                      {m.subjects.map((s, si) => (
                                        <span
                                          key={si}
                                          className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200"
                                        >
                                          {s}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-[11px] text-gray-400 pl-7 italic">
                                      No subjects
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    ) : (
                      <div className="text-xs text-gray-400 italic py-2">
                        No modules defined
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-gray-100">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(course)}
                      className="h-8 px-2 text-amber-600 hover:bg-amber-50"
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(course.id)}
                      className="h-8 px-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-left">
              {editing ? 'EDIT COURSE' : 'ADD NEW COURSE'}
            </DialogTitle>
            <DialogDescription className="text-left sr-only">
              {editing
                ? 'Edit this course, its modules, and subjects'
                : 'Add a new course with modules and subjects'}
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto custom-scroll pr-1 -mr-1 space-y-4">
            {/* Course Group + Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">
                  Course Group <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={form.courseGroup}
                  onChange={(e) =>
                    setForm({ ...form, courseGroup: e.target.value })
                  }
                  placeholder="e.g. 6 Months"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">
                  Course Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={form.courseName}
                  onChange={(e) =>
                    setForm({ ...form, courseName: e.target.value })
                  }
                  placeholder="e.g. Diploma in Computer Applications"
                />
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">
                Duration (in days) <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                min={0}
                value={form.duration}
                onChange={(e) =>
                  setForm({ ...form, duration: e.target.value })
                }
                placeholder="e.g. 180"
              />
            </div>

            {/* Fees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">
                  Admission Fee ₹
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  <Input
                    type="number"
                    min={0}
                    value={form.admissionFee}
                    onChange={(e) =>
                      handleFeeChange('admissionFee', e.target.value)
                    }
                    placeholder="0"
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">
                  Tuition Fee ₹
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  <Input
                    type="number"
                    min={0}
                    value={form.tuitionFee}
                    onChange={(e) =>
                      handleFeeChange('tuitionFee', e.target.value)
                    }
                    placeholder="0"
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">
                  Total Fee ₹{' '}
                  <span className="text-[10px] text-gray-400 font-normal">
                    (auto = adm + tuition)
                  </span>
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  <Input
                    type="number"
                    min={0}
                    value={form.totalFee}
                    onChange={(e) =>
                      handleFeeChange('totalFee', e.target.value)
                    }
                    placeholder="0"
                    className="pl-8 font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Modules Builder */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-orange-500" />
                  Modules & Subjects
                </Label>
                <Button
                  type="button"
                  size="sm"
                  onClick={addModule}
                  className="h-7 bg-green-600 hover:bg-green-700 text-white text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  ADD MODULE
                </Button>
              </div>

              {modules.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-2">
                  No modules yet. Click &quot;ADD MODULE&quot; to begin.
                </p>
              ) : (
                <div className="space-y-3">
                  {modules.map((mod, mi) => (
                    <div
                      key={mi}
                      className="rounded-lg border border-gray-200 bg-gray-50/50 p-3"
                    >
                      {/* Module name + remove */}
                      <div className="flex items-start gap-2 mb-2">
                        <span className="mt-2 w-6 h-6 rounded-full bg-orange-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                          {mi + 1}
                        </span>
                        <Input
                          value={mod.name}
                          onChange={(e) =>
                            updateModuleName(mi, e.target.value)
                          }
                          placeholder="Module name (e.g. Module - Basics Computer)"
                          className="bg-white"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeModule(mi)}
                          className="h-9 w-9 p-0 text-red-600 hover:bg-red-50 flex-shrink-0"
                          aria-label="Remove module"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Subjects */}
                      <div className="pl-8 space-y-2">
                        {/* Subject input + add */}
                        <div className="flex gap-2">
                          <Input
                            value={subjectDrafts[mi] || ''}
                            onChange={(e) =>
                              updateSubjectDraft(mi, e.target.value)
                            }
                            onKeyDown={(e) => handleSubjectKeyDown(e, mi)}
                            placeholder="Type subject, press Enter or comma to add (or use commas)"
                            className="bg-white text-sm h-9"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => addSubject(mi)}
                            className="h-9 bg-orange-500 hover:bg-orange-600 text-white px-3 flex-shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" />
                            Add
                          </Button>
                        </div>

                        {/* Subject pills */}
                        {mod.subjects.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {mod.subjects.map((s, si) => (
                              <span
                                key={si}
                                className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full text-xs font-medium bg-white border border-orange-200 text-orange-700"
                              >
                                {s}
                                <button
                                  type="button"
                                  onClick={() => removeSubject(mi, si)}
                                  className="w-4 h-4 rounded-full hover:bg-orange-100 flex items-center justify-center"
                                  aria-label={`Remove ${s}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-gray-400 italic">
                            No subjects added yet
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-2 pt-3 border-t mt-2">
            <Button
              variant="destructive"
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {submitting ? 'SAVING...' : 'SUBMIT'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete This Course?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove the
              course along with all its modules and subjects. Existing
              enrollments referencing this course may be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>CANCEL</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              DELETE
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
