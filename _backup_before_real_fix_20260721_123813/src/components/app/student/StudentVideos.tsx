'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  PlayCircle,
  Video as VideoIcon,
  Loader2,
  Clock,
  BookOpen,
} from 'lucide-react'
import { toast } from 'sonner'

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
  category: string
  course?: { id: string; courseName: string } | null
}

export default function StudentVideos() {
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [playerVideo, setPlayerVideo] = useState<VideoItem | null>(null)

  const loadVideos = useCallback(() => {
    setLoading(true)
    api
      .listVideos(activeCategory === 'ALL' ? {} : { category: activeCategory })
      .then((res: any) => setVideos(res.videos || []))
      .catch(() => toast.error('Failed to load videos'))
      .finally(() => setLoading(false))
  }, [activeCategory])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadVideos()
  }, [loadVideos])

  return (
    <div>
      <PageHeader
        title="Video Lectures"
        subtitle="Watch educational video lectures from your courses"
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
            <p className="text-gray-500 mb-1">No videos available</p>
            <p className="text-sm text-gray-400">
              {activeCategory === 'ALL'
                ? 'Videos will appear here when published'
                : 'Try a different category'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <Card
              key={v.id}
              className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow group cursor-pointer"
              onClick={() => setPlayerVideo(v)}
            >
              <div className="relative block w-full aspect-video bg-gray-100 overflow-hidden">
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
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {v.duration}
                  </span>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 group-hover:text-orange-600 transition-colors">
                    {v.title}
                  </h3>
                  <Badge className={CATEGORY_COLORS[v.category] || CATEGORY_COLORS.GENERAL}>
                    {v.category}
                  </Badge>
                </div>
                {v.description && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{v.description}</p>
                )}
                {v.course?.courseName && (
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {v.course.courseName}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Player Modal */}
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
            <div className="flex flex-wrap items-center gap-3 mt-3">
              {playerVideo?.course?.courseName && (
                <Badge className="bg-sky-100 text-sky-700">
                  <BookOpen className="w-3 h-3 mr-1" />
                  {playerVideo.course.courseName}
                </Badge>
              )}
              <Badge className={CATEGORY_COLORS[playerVideo?.category || 'GENERAL']}>
                {playerVideo?.category}
              </Badge>
              {playerVideo?.duration && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {playerVideo.duration}
                </span>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
