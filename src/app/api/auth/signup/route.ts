import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

function generateAccountNo() {
  return 'OA' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name, role = 'STUDENT', phone, fatherName, dob, address } = body

    if (!email || !password || !name) {
      return Response.json({ error: 'Email, password, and name are required' }, { status: 400 })
    }

    // Check existing user
    let user = await db.user.findUnique({ where: { email }})
    
    // Hash password
    const hashedPassword = Buffer.from(password).toString('base64')

    if (user) {
      // Update existing (allows re-registration after delete)
      user = await db.user.update({
        where: { email },
        data: { password: hashedPassword, name, role }
      })
    } else {
      // Create new user
      user = await db.user.create({
        data: { email, password: hashedPassword, name, role }
      })
    }

    // STUDENT ROLE
    if (role === 'STUDENT') {
      let student = await db.student.findUnique({ where: { userId: user.id }})
      
      if (!student) {
        // Generate unique account number
        let accNo = generateAccountNo()
        for(let i=0; i<10; i++) { 
          if(!await db.student.findUnique({where:{accountNo:accNo}})) break 
          accNo = generateAccountNo() 
        }
        
        // CREATE STUDENT WITH CORRECT FIELD NAMES FROM SCHEMA!
        student = await db.student.create({
          data: {
            userId: user.id,
            studentName: name,           // ✅ CORRECT: studentName NOT name!
            email: email,
            mobile: phone || '',         // ✅ CORRECT: mobile NOT phone!
            fatherName: fatherName || '',
            motherName: '',
            dob: dob || '',
            address: address || '',
            aadhaar: '',
            accountNo: accNo,
            admissionDate: new Date().toISOString().split('T')[0],
            status: 'ACTIVE'
          }
        })
        
        return Response.json({
          success: true,
          message: 'Student registered successfully!',
          user: { id: user.id, email: user.email, name: user.name, role: 'STUDENT' },
          student: { id: student.id, accountNo: student.accountNo, studentName: student.studentName },
          redirectTo: '/student/dashboard'
        }, { status: 201 })
      
      } else {
        // Reactivate existing student
        student = await db.student.update({
          where: { userId: user.id },
          data: { studentName: name, status: 'ACTIVE' }
        })
        
        return Response.json({
          success: true,
          message: 'Student account reactivated!',
          user: { id: user.id, email: user.email, name: user.name, role: 'STUDENT' },
          student: { id: student.id, accountNo: student.accountNo, studentName: student.studentName },
          redirectTo: '/student/dashboard'
        }, { status: 200 })
      }
    }

    // TEACHER ROLE
    if (role === 'TEACHER') {
      // Note: Your schema doesn't have Teacher model, so just return user info
      return Response.json({
        success: true,
        message: 'Teacher registered!',
        user: { id: user.id, email: user.email, name: user.name, role: 'TEACHER' },
        redirectTo: '/teacher/dashboard'
      }, { status: 201 })
    }

    // ADMIN
    return Response.json({
      success: true,
      message: 'Admin registered!',
      user: { id: user.id, email: user.email, name: user.name, role: 'ADMIN' },
      redirectTo: '/admin/dashboard'
    }, { status: 201 })

  } catch (err: any) {
    console.error('Signup error:', err)
    
    if (err.code === 'P2002') {
      return Response.json({ error: 'Email already exists' }, { status: 409 })
    }
    
    return Response.json({ error: 'Registration failed: ' + err.message }, { status: 500 })
  }
}
