import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

// Helper to generate account number
function generateAccountNo() {
  const prefix = 'OA'
  const timestamp = Date.now().toString().slice(-8)
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}${timestamp}${random}`
}

// POST /api/auth/signup - Student or Teacher registration
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      email,
      password,
      name,
      role = 'STUDENT',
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

    // Check if user exists in users table
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    // If user exists but was deleted, allow re-registration by updating
    if (existingUser) {
      // Update existing user with new data
      const hashedPassword = Buffer.from(password).toString('base64')
      
      const updatedUser = await db.user.update({
        where: { email },
        data: {
          password: hashedPassword,
          name,
          role,
          phone: phone || null,
        },
      })

      // Handle role-specific updates
      if (role === 'STUDENT') {
        // Check if student record exists
        let student = await db.student.findUnique({
          where: { userId: updatedUser.id }
        })

        if (!student) {
          // Create new student record
          let accountNo = generateAccountNo()
          let attempts = 0
          while (attempts < 10) {
            const existing = await db.student.findUnique({ where: { accountNo } })
            if (!existing) break
            accountNo = generateAccountNo()
            attempts++
          }

          student = await db.student.create({
            data: {
              userId: updatedUser.id,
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

          return Response.json({
            success: true,
            message: 'Student registered successfully! You can now login.',
            user: {
              id: updatedUser.id,
              email: updatedUser.email,
              name: updatedUser.name,
              role: updatedUser.role,
            },
            student: {
              id: student.id,
              accountNo: student.accountNo,
              name: student.name,
              status: student.status,
            },
            redirectTo: '/student/dashboard',
          }, { status: 201 })
        } else {
          // Update existing student record
          student = await db.student.update({
            where: { userId: updatedUser.id },
            data: {
              name,
              status: 'ACTIVE',
            }
          })

          return Response.json({
            success: true,
            message: 'Student account reactivated! You can now login.',
            user: {
              id: updatedUser.id,
              email: updatedUser.email,
              name: updatedUser.name,
              role: updatedUser.role,
            },
            student: {
              id: student.id,
              accountNo: student.accountNo,
              name: student.name,
              status: student.status,
            },
            redirectTo: '/student/dashboard',
          }, { status: 200 })
        }
      }

      // For TEACHER or ADMIN roles - just update user
      return Response.json({
        success: true,
        message: `${role} account updated successfully!`,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          role: updatedUser.role,
        },
        redirectTo: role === 'TEACHER' ? '/teacher/dashboard' : '/admin/dashboard',
      }, { status: 200 })
    }

    // NEW USER - Create fresh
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
      let accountNo = generateAccountNo()
      
      let attempts = 0
      while (attempts < 10) {
        const existing = await db.student.findUnique({ where: { accountNo } })
        if (!existing) break
        accountNo = generateAccountNo()
        attempts++
      }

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
      const teacherId = `TCH${Date.now().toString().slice(-6)}`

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
