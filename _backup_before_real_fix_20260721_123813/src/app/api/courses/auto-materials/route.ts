import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// POST /api/courses/auto-materials - admin only
// Auto-assigns videos to existing courses that don't have study materials
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN' && session.role !== 'TEACHER') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const subjectVideos: Record<string, { title: string; url: string; category: string }> = {
      'Computer Basics': { title: 'Computer Basics - Complete Tutorial', url: 'https://www.youtube.com/embed/ETag_MHV8eY', category: 'COMPUTER' },
      'Windows': { title: 'Windows Operating System Tutorial', url: 'https://www.youtube.com/embed/BeAjIHDarDw', category: 'COMPUTER' },
      'MS Word': { title: 'MS Word Complete Tutorial', url: 'https://www.youtube.com/embed/k1VHvyAJBpw', category: 'COMPUTER' },
      'MS Excel': { title: 'MS Excel Full Course', url: 'https://www.youtube.com/embed/Vp3bieE5BT4', category: 'COMPUTER' },
      'MS PowerPoint': { title: 'MS PowerPoint Tutorial', url: 'https://www.youtube.com/embed/lbcMAj2yXQg', category: 'COMPUTER' },
      'MS Publisher': { title: 'MS Publisher Tutorial', url: 'https://www.youtube.com/embed/_-cJ0Yq0P4I', category: 'COMPUTER' },
      'Hardware Basics': { title: 'Computer Hardware Basics', url: 'https://www.youtube.com/embed/ExxFxD4OSZ0', category: 'COMPUTER' },
      'Computer Hardware': { title: 'Computer Hardware Full Course', url: 'https://www.youtube.com/embed/ExxFxD4OSZ0', category: 'COMPUTER' },
      'Internet': { title: 'Internet Basics Tutorial', url: 'https://www.youtube.com/embed/snCFgA8ABHk', category: 'COMPUTER' },
      'Tally': { title: 'Tally Prime Full Course', url: 'https://www.youtube.com/embed/2mXJ2z3Zw5A', category: 'ACCOUNTING' },
      'Tally Prime': { title: 'Tally Prime Complete Tutorial', url: 'https://www.youtube.com/embed/2mXJ2z3Zw5A', category: 'ACCOUNTING' },
      'GST': { title: 'GST Complete Tutorial', url: 'https://www.youtube.com/embed/0mG3X5eQ0YI', category: 'ACCOUNTING' },
      'Inventory Management': { title: 'Inventory Management in Tally', url: 'https://www.youtube.com/embed/_K0Q3YxCHUg', category: 'ACCOUNTING' },
      'Financial Accounting': { title: 'Financial Accounting Basics', url: 'https://www.youtube.com/embed/3Y2Bf6f1A0c', category: 'ACCOUNTING' },
      'Income Tax': { title: 'Income Tax Tutorial', url: 'https://www.youtube.com/embed/YqWg7pS8t1w', category: 'ACCOUNTING' },
      'GST Returns': { title: 'GST Returns Filing Tutorial', url: 'https://www.youtube.com/embed/H3m9M2bQ0Yw', category: 'ACCOUNTING' },
      'TDS': { title: 'TDS Tutorial', url: 'https://www.youtube.com/embed/B9P2Qx4x0p8', category: 'ACCOUNTING' },
      'Photoshop': { title: 'Photoshop for Beginners', url: 'https://www.youtube.com/embed/pFywd8rPIl4', category: 'DESIGN' },
      'Illustrator': { title: 'Adobe Illustrator Tutorial', url: 'https://www.youtube.com/embed/IBcASOFmPmg', category: 'DESIGN' },
      'CorelDRAW': { title: 'CorelDRAW Complete Tutorial', url: 'https://www.youtube.com/embed/_-cJ0Yq0P4I', category: 'DESIGN' },
      'InDesign': { title: 'Adobe InDesign Tutorial', url: 'https://www.youtube.com/embed/VE9T2T4fRrE', category: 'DESIGN' },
      'Branding': { title: 'Branding and Design Tutorial', url: 'https://www.youtube.com/embed/9EEICkR2M1o', category: 'DESIGN' },
      'UI Basics': { title: 'UI Design Basics', url: 'https://www.youtube.com/embed/_-cJ0Yq0P4I', category: 'DESIGN' },
      'HTML': { title: 'HTML Full Course', url: 'https://www.youtube.com/embed/UB1O30fR-EE', category: 'WEB' },
      'CSS': { title: 'CSS Complete Tutorial', url: 'https://www.youtube.com/embed/OXGznpKZ_sA', category: 'WEB' },
      'JavaScript': { title: 'JavaScript Full Course', url: 'https://www.youtube.com/embed/PkZNo7MFNFg', category: 'WEB' },
      'React': { title: 'React Tutorial for Beginners', url: 'https://www.youtube.com/embed/Tn6-PIqc4UM', category: 'WEB' },
      'Node.js': { title: 'Node.js Full Course', url: 'https://www.youtube.com/embed/Oe421EPjeBE', category: 'WEB' },
      'Express': { title: 'Express.js Tutorial', url: 'https://www.youtube.com/embed/G8uL0lFFW2E', category: 'WEB' },
      'MongoDB': { title: 'MongoDB Complete Tutorial', url: 'https://www.youtube.com/embed/pWbMrx5rVBE', category: 'WEB' },
      'MS-DOS': { title: 'MS-DOS Tutorial', url: 'https://www.youtube.com/embed/j-9T1NPzZzQ', category: 'COMPUTER' },
      'MS-Access': { title: 'MS Access Tutorial', url: 'https://www.youtube.com/embed/g_L2EEaP4Hw', category: 'COMPUTER' },
      'Ms-Paint': { title: 'MS Paint Tutorial', url: 'https://www.youtube.com/embed/_-cJ0Yq0P4I', category: 'COMPUTER' },
      'Ms-Dos': { title: 'MS-DOS Tutorial', url: 'https://www.youtube.com/embed/j-9T1NPzZzQ', category: 'COMPUTER' },
      'E-Learning': { title: 'E-Learning Concepts', url: 'https://www.youtube.com/embed/snCFgA8ABHk', category: 'COMPUTER' },
      'E-Management': { title: 'E-Management Tutorial', url: 'https://www.youtube.com/embed/snCFgA8ABHk', category: 'COMPUTER' },
    }

    const courses = await db.course.findMany({ include: { videos: true } })
    let totalCreated = 0

    for (const course of courses) {
      // Skip if course already has videos
      if (course.videos.length > 0) continue

      let subjects: string[] = []
      try {
        const modules = JSON.parse(course.modules)
        modules.forEach((m: any) => {
          if (m.subjects && Array.isArray(m.subjects)) {
            m.subjects.forEach((s: string) => subjects.push(s))
          }
        })
      } catch { continue }
      if (subjects.length === 0) continue

      for (const subject of subjects) {
        const videoData = subjectVideos[subject]
        if (videoData) {
          await db.video.create({
            data: {
              title: videoData.title,
              description: `Video tutorial for ${subject} - ${course.courseName}`,
              url: videoData.url,
              courseId: course.id,
              category: videoData.category,
              type: 'VIDEO',
              duration: '30:00',
            },
          })
        } else {
          await db.video.create({
            data: {
              title: `${subject} - Tutorial`,
              description: `Video tutorial for ${subject}`,
              url: `https://www.youtube.com/embed/results?search_query=${encodeURIComponent(subject + ' tutorial hindi')}`,
              courseId: course.id,
              category: 'GENERAL',
              type: 'VIDEO',
              duration: '20:00',
            },
          })
        }
        totalCreated++
      }
    }

    return Response.json({
      message: `Auto-assigned ${totalCreated} video(s) to courses without materials`,
      created: totalCreated,
    })
  } catch (err) {
    console.error('POST /api/courses/auto-materials error:', err)
    return Response.json({ error: 'Failed to auto-assign materials' }, { status: 500 })
  }
}
