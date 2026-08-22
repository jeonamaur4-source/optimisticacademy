'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  GraduationCap,
  ArrowLeft,
  Image as ImageIcon,
  ShieldCheck,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react'

export default function Gallery() {
  const setView = useAppStore((s) => s.setView)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)

  const galleryImages = [
    { src: '/gallery/IMG_20260219_190943.jpg', title: 'Computer Lab Session', desc: 'Students practicing computer fundamentals and programming in our modern computer lab.' },
    { src: '/gallery/IMG_20231009_130957.jpg', title: 'Academy Center View', desc: 'Main learning hall and practical workstations at The Optimistic Academy Dhanaula.' },
    { src: '/gallery/IMG_20231009_131209.jpg', title: 'Interactive Learning', desc: 'Students engaging in guided computer practical classes.' },
    { src: '/gallery/IMG_20231009_131216.jpg', title: 'Classroom Practical Session', desc: 'Dedicated computer workstations for individual student practice.' },
    { src: '/gallery/IMG_20241105_154625.jpg', title: 'Student Computer Training', desc: 'Hands-on practical training in MS Office, Tally Prime, and Web Development.' },
    { src: '/gallery/IMG_20241105_154659.jpg', title: 'Center Infrastructure', desc: 'High-speed internet and updated system hardware for efficient student learning.' },
    { src: '/gallery/IMG_20260405_103720.jpg', title: 'Academy Classroom', desc: 'Spacious and well-lit classroom setup for theory and practical sessions.' },
    { src: '/gallery/IMG_20260708_140901.jpg', title: 'Student Skill Development', desc: 'Students working on real-world projects and assignment practice.' },
    { src: '/gallery/IMG_20260716_171651.jpg', title: 'Group Learning & Guidance', desc: 'Instructor guidance during computer practical tasks.' },
    { src: '/gallery/IMG_20260728_103052.jpg', title: 'Practical Lab Environment', desc: 'Clean, professional learning environment equipped with modern computers.' },
    { src: '/gallery/IMG_20260811_155913.jpg', title: 'Academic Session', desc: 'Regular classes and guidance sessions at Dhanaula center.' },
    { src: '/gallery/IMG-20260813-WA0002.jpg', title: 'Student Certificate Celebration', desc: 'Celebrating course completion and successful certification.' },
    { src: '/gallery/IMG-20260816-WA0001.jpg', title: 'Academy Facilities', desc: 'Premier computer education infrastructure in Dhanaula.' },
    { src: '/gallery/3ff257b78b69d44757a6f24b4cf64ccc_output.jpeg', title: 'Center Gallery Highlights', desc: 'Highlights from practical training and academy events.' },
  ]

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedIdx !== null) {
      setSelectedIdx(selectedIdx === 0 ? galleryImages.length - 1 : selectedIdx - 1)
    }
  }

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedIdx !== null) {
      setSelectedIdx(selectedIdx === galleryImages.length - 1 ? 0 : selectedIdx + 1)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-amber-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView('landing')}
              className="p-2 rounded-lg hover:bg-orange-50 text-gray-700 transition-colors"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">The Optimistic Academy</h1>
              <p className="text-xs text-orange-600 font-medium">Photo Gallery</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setView('verify')}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hidden sm:inline-flex"
            >
              <ShieldCheck className="w-4 h-4 mr-1" />
              Verify
            </Button>
            <Button
              onClick={() => setView('login')}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-md"
            >
              Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-10 px-4 bg-gradient-to-b from-orange-100/60 to-transparent">
        <div className="container mx-auto text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 text-xs sm:text-sm font-semibold mb-3">
            <ImageIcon className="w-4 h-4" />
            Our Center & Activities
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            Center <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600">Photo Gallery</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Take a look inside The Optimistic Academy Dhanaula. Explore our computer lab, interactive practical sessions, student activities, and facilities.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-8 px-4 flex-1">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {galleryImages.map((img, idx) => (
              <Card
                key={idx}
                onClick={() => setSelectedIdx(idx)}
                className="group cursor-pointer border-0 shadow-md hover:shadow-xl transition-all overflow-hidden bg-white flex flex-col transform hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm text-gray-900 p-2 rounded-full shadow-lg">
                      <Maximize2 className="w-5 h-5 text-orange-600" />
                    </div>
                  </div>
                </div>
                <CardContent className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-gray-800 line-clamp-1 group-hover:text-orange-600 transition-colors">
                      {img.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {img.desc}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Dialog */}
      {selectedIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedIdx(null)}
        >
          <button
            onClick={() => setSelectedIdx(null)}
            className="absolute top-4 right-4 text-white hover:text-orange-400 p-2 rounded-full bg-white/10 transition-colors z-50"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 text-white hover:text-orange-400 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-50"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-4 text-white hover:text-orange-400 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-50"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            className="max-w-4xl max-h-[90vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryImages[selectedIdx].src}
              alt={galleryImages[selectedIdx].title}
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
            />
            <div className="mt-4 text-center text-white px-4">
              <h3 className="text-lg font-bold text-orange-400">
                {galleryImages[selectedIdx].title}
              </h3>
              <p className="text-sm text-gray-300 mt-1 max-w-xl mx-auto">
                {galleryImages[selectedIdx].desc}
              </p>
              <div className="text-xs text-gray-400 mt-2">
                Image {selectedIdx + 1} of {galleryImages.length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-6 px-4 mt-auto">
        <div className="container mx-auto text-center">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} The Optimistic Academy Dhanaula. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
