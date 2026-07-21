'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, ApiError } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Trash2, PlayCircle, Video as VideoIcon, Loader2, X, BookOpen, Check } from 'lucide-react'
import { toast } from 'sonner'
import { Checkbox } from '@/components/ui/checkbox'

const CATEGORIES = [
  { value: 'ALL', label: 'All' },
  { value: 'COMPUTER', label: 'Computer' },
  { value: 'ACCOUNTING', label: 'Accounting' },
  { value: 'DESIGN', label: 'Design' },
  { value: 'WEB', label: 'Web' },
  { value: 'GENERAL', label: 'General' },
]

const CATEGORY_COLORS: Record<string, string> = {
  COMPUTER: 'bg-sky-100 text-sky-700',
  ACCOUNTING: 'bg-emerald-100 text-emerald-700',
  DESIGN: 'bg-rose-100 text-rose-700',
  WEB: 'bg-violet-100 text-violet-700',
  GENERAL: 'bg-gray-100 text-gray-700',
}

type VideoItem = {
  id: string
  title: string
  description?: string | null
  url: string
  thumbnail?: string | null
  duration?: string | null
  courseId?: string | null
  additionalCourseIds?: string | null // JSON string array
  category: string
  course?: { id: string; courseName: string } | null
}

type CourseItem = { id: string; courseName: string }

type FormState = {
  title: string
  description: string
  url: string
  thumbnail: string
  duration: string
  courseId: string
  additionalCourseIds: string[]
  category: string
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  url: '',
  thumbnail: '',
  duration: '',
  courseId: '',
  additionalCourseIds: [],
  category: 'GENERAL',
}

export default function AdminVideos() {
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [courses, setCourses] = useState<CourseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('ALL')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const [playerVideo, setPlayerVideo] = useState<VideoItem | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadVideos = useCallback(() => {
    setLoading(true)
    api
      .listVideos(activeCategory === 'ALL' ? {} : { category: activeCategory })
      .then((res: any) => setVideos(res.videos || []))
      .catch(() => toast.error('Failed to load videos'))
      .finally(() => setLoading(false))
  }, [activeCategory])

  useEffect(() => {
    api
      .listCourses()
      .then((res: any) => setCourses(res.courses || []))
      .catch(() => {})
    loadVideos()
  }, [loadVideos])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setDialogOpen(true)
  }

  const openEdit = (v: VideoItem) => {
    setEditingId(v.id)
    let extraIds: string[] = []
    try {
      if (v.additionalCourseIds) {
        const parsed = JSON.parse(v.additionalCourseIds)
        if (Array.isArray(parsed)) extraIds = parsed.filter((x) => typeof x === 'string')
      }
    } catch {
      extraIds = []
    }
    setForm({
      title: v.title,
      description: v.description || '',
      url: v.url,
      thumbnail: v.thumbnail || '',
      duration: v.duration || '',
      courseId: v.courseId || '',
      additionalCourseIds: extraIds,
      category: v.category || 'GENERAL',
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.url.trim()) {
      toast.error('Title and URL are required')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        url: form.url.trim(),
        thumbnail: form.thumbnail.trim() || undefined,
        duration: form.duration.trim() || undefined,
        courseId: form.courseId || undefined,
        additionalCourseIds: form.additionalCourseIds,
        category: form.category,
      }
      if (editingId) {
        await api.updateVideo(editingId, payload)
        toast.success('Video updated')
      } else {
        await api.createVideo(payload)
        toast.success('Video added')
      }
      setDialogOpen(false)
      loadVideos()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to save video'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.deleteVideo(deleteId)
      toast.success('Video deleted')
      setDeleteId(null)
      loadVideos()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to delete video'
      toast.error(msg)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Video Lectures"
        subtitle="Manage video lectures for your students"
        action={
          <Button
            onClick={openAdd}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
          >
            <Plus className="w-4 h-4" />
            ADD VIDEO
          </Button>
        }
      />

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setActiveCategory(c.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === c.value
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading videos...
        </div>
      ) : videos.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <VideoIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-1">No videos found</p>
            <p className="text-sm text-gray-400">
              {activeCategory === 'ALL'
                ? 'Add your first video to get started'
                : 'Try a different category'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <Card
              key={v.id}
              className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
            >
              <button
                onClick={() => setPlayerVideo(v)}
                className="relative block w-full aspect-video bg-gray-100 overflow-hidden"
                aria-label={`Play ${v.title}`}
              >
                {v.thumbnail ? (
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
                    <PlayCircle className="w-14 h-14 text-white/90" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <PlayCircle className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                </div>
                {v.duration && (
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                    {v.duration}
                  </span>
                )}
              </button>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3
                    className="font-semibold text-gray-800 text-sm line-clamp-2 cursor-pointer hover:text-orange-600"
                    onClick={() => setPlayerVideo(v)}
                  >
                    {v.title}
                  </h3>
                  <Badge className={CATEGORY_COLORS[v.category] || CATEGORY_COLORS.GENERAL}>
                    {v.category}
                  </Badge>
                </div>
                {v.description && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{v.description}</p>
                )}
                <div className="mb-3">
                  {v.course?.courseName && (
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <VideoIcon className="w-3 h-3" />
                      {v.course.courseName}
                    </p>
                  )}
                  {(() => {
                    let extraCount = 0
                    try {
                      if (v.additionalCourseIds) {
                        const parsed = JSON.parse(v.additionalCourseIds)
                        if (Array.isArray(parsed)) extraCount = parsed.length
                      }
                    } catch {
                      extraCount = 0
                    }
                    if (extraCount > 0) {
                      return (
                        <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
                          <BookOpen className="w-3 h-3" />
                          +{extraCount} more course{extraCount > 1 ? 's' : ''}
                        </p>
                      )
                    }
                    return null
                  })()}
                </div>
                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(v)}
                    className="flex-1 border-orange-200 text-orange-700 hover:bg-orange-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteId(v.id)}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Video' : 'Add New Video'}</DialogTitle>
            <DialogDescription>
              {editingId ? 'Update video details' : 'Fill in the video information'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="v-title">Title *</Label>
              <Input
                id="v-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Computer Basics - Introduction"
              />
            </div>
            <div>
              <Label htmlFor="v-desc">Description</Label>
              <Textarea
                id="v-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short description of the video"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="v-url">Video URL *</Label>
              <Input
                id="v-url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://www.youtube.com/embed/VIDEO_ID"
              />
              <p className="text-xs text-gray-400 mt-1">
                Use the embed URL (e.g. youtube.com/embed/XXXX)
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="v-thumb">Thumbnail URL</Label>
                <Input
                  id="v-thumb"
                  value={form.thumbnail}
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <Label htmlFor="v-dur">Duration</Label>
                <Input
                  id="v-dur"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="15:30"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Primary Course</Label>
                <Select
                  value={form.courseId || 'none'}
                  onValueChange={(v) =>
                    setForm({ ...form, courseId: v === 'none' ? '' : v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No course</SelectItem>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.courseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter((c) => c.value !== 'ALL').map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Multi-course assignment checkboxes */}
            {courses.length > 0 && (
              <div>
                <Label className="flex items-center gap-1.5 mb-2">
                  <BookOpen className="w-3.5 h-3.5 text-orange-500" />
                  Also assign to these courses
                </Label>
                <p className="text-xs text-gray-400 mb-2">
                  Select multiple courses to show this video in. The primary course above is
                  excluded automatically.
                </p>
                <div className="border border-gray-200 rounded-md p-3 max-h-44 overflow-y-auto bg-gray-50/50 space-y-2">
                  {courses
                    .filter((c) => c.id !== form.courseId)
                    .map((c) => {
                      const checked = form.additionalCourseIds.includes(c.id)
                      return (
                        <label
                          key={c.id}
                          className="flex items-center gap-2.5 cursor-pointer hover:bg-white rounded px-1.5 py-1 transition-colors"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(val) => {
                              if (val) {
                                setForm({
                                  ...form,
                                  additionalCourseIds: [...form.additionalCourseIds, c.id],
                                })
                              } else {
                                setForm({
                                  ...form,
                                  additionalCourseIds: form.additionalCourseIds.filter(
                                    (id) => id !== c.id,
                                  ),
                                })
                              }
                            }}
                          />
                          <span className="text-sm text-gray-700 select-none">
                            {c.courseName}
                          </span>
                          {checked && (
                            <Check className="w-3 h-3 text-emerald-500 ml-auto" />
                          )}
                        </label>
                      )
                    })}
                  {courses.length === 1 && (
                    <p className="text-xs text-gray-400 italic">
                      Only one course available. Add more courses to enable multi-assignment.
                    </p>
                  )}
                </div>
                {form.additionalCourseIds.length > 0 && (
                  <p className="text-xs text-emerald-600 mt-1.5">
                    {form.additionalCourseIds.length} additional course(s) selected
                  </p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <X className="w-4 h-4" />
              CLOSE
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              SUBMIT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Player Dialog */}
      <Dialog open={!!playerVideo} onOpenChange={(o) => !o && setPlayerVideo(null)}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="text-base">{playerVideo?.title}</DialogTitle>
          </DialogHeader>
          <div className="px-4 pb-4">
            {playerVideo?.url && (
              <div className="w-full aspect-video bg-black rounded-md overflow-hidden">
                <iframe
                  src={playerVideo.url}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={playerVideo.title}
                />
              </div>
            )}
            {playerVideo?.description && (
              <p className="text-sm text-gray-600 mt-3">{playerVideo.description}</p>
            )}
            {playerVideo?.course?.courseName && (
              <p className="text-xs text-gray-400 mt-1">
                Course: {playerVideo.course.courseName}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this video?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The video will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
