import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { generateAccountNo } from '@/lib/auth'

// POST /api/auth/signup - Student or Teacher registration
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      email,
      password,
      name,
      role = 'STUDENT', // Default to STUDENT
      phone,
      fatherName,
      dob,
      address,
    } = body

    // Validation
    if (!email || !password || !name) {
      return Response.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    if (!['STUDENT', 'TEACHER', 'ADMIN'].includes(role)) {
      return Response.json(
        { error: 'Invalid role. Must be STUDENT, TEACHER, or ADMIN' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return Response.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    // Check if email exists in student/teacher tables too
    if (role === 'STUDENT') {
      const existingStudent = await db.student.findUnique({
        where: { email }
      })
      if (existingStudent) {
        return Response.json(
          { error: 'A student with this email already exists' },
          { status: 409 }
        )
      }
    } else if (role === 'TEACHER') {
      const existingTeacher = await db.teacher.findUnique({
        where: { email }
      })
      if (existingTeacher) {
        return Response.json(
          { error: 'A teacher with this email already exists' },
          { status: 409 }
        )
      }
    }

    // Hash password (simple hash for now - use bcrypt in production)
    const hashedPassword = Buffer.from(password).toString('base64')

    // Create User account
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
        phone: phone || null,
      },
    })

    // Role-specific setup
    if (role === 'STUDENT') {
      // Generate unique enrollment/account number
      let accountNo = generateAccountNo()
      
      // Ensure uniqueness
      let attempts = 0
      while (attempts < 10) {
        const existing = await db.student.findUnique({ where: { accountNo } })
        if (!existing) break
        accountNo = generateAccountNo()
        attempts++
      }

      // Create Student record with auto-generated account number
      const student = await db.student.create({
        data: {
          userId: user.id,
          name,
          email,
          phone: phone || null,
          fatherName: fatherName || null,
          dob: dob ? new Date(dob) : null,
          address: address || null,
          accountNo,
          admissionDate: new Date(),
          status: 'ACTIVE',
        },
      })

      // Return success with student info
      return Response.json({
        success: true,
        message: 'Student registered successfully! You can now login.',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        student: {
          id: student.id,
          accountNo: student.accountNo,
          name: student.name,
          status: student.status,
        },
        redirectTo: '/student/dashboard',
      }, { status: 201 })

    } else if (role === 'TEACHER') {
      // Generate teacher ID
      const teacherId = `TCH${Date.now().toString().slice(-6)}`

      // Create Teacher record
      const teacher = await db.teacher.create({
        data: {
          userId: user.id,
          name,
          email,
          phone: phone || null,
          teacherId,
          status: 'ACTIVE',
          joinDate: new Date(),
        },
      })

      // Return success with teacher info
      return Response.json({
        success: true,
        message: 'Teacher registered successfully! You can now login.',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        teacher: {
          id: teacher.id,
          teacherId: teacher.teacherId,
          name: teacher.name,
          status: teacher.status,
        },
        redirectTo: '/teacher/dashboard',
      }, { status: 201 })

    } else {
      // ADMIN role (usually created manually, but allow it)
      return Response.json({
        success: true,
        message: 'Admin registered successfully!',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        redirectTo: '/admin/dashboard',
      }, { status: 201 })
    }

  } catch (err: any) {
    console.error('Signup error:', err)
    
    // Handle specific database errors
    if (err.code === 'P2002') {
      return Response.json(
        { error: 'This email is already registered' },
        { status: 409 }
      )
    }

    return Response.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}
