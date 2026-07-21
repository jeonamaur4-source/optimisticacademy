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
      return Response.json({ error: 'Email, password, name required' }, { status: 400 })
    }

    // Check existing user
    let user = await db.user.findUnique({ where: { email }})
    
    const hashedPassword = Buffer.from(password).toString('base64')

    if (user) {
      // Update existing user (allows re-registration)
      user = await db.user.update({
        where: { email },
        data: { password: hashedPassword, name, role, phone: phone || null }
      })
    } else {
      // Create new user
      user = await db.user.create({
        data: { email, password: hashedPassword, name, role, phone: phone || null }
      })
    }

    if (role === 'STUDENT') {
      let student = await db.student.findUnique({ where: { userId: user.id }})
      
      if (!student) {
        let accNo = generateAccountNo()
        for(let i=0; i<10; i++) { if(!await db.student.findUnique({where:{accountNo:accNo}})) break; accNo = generateAccountNo() }
        
        student = await db.student.create({
          data: {
            userId: user.id, name, email, phone: phone||null,
            fatherName: fatherName||null, dob: dob?new Date(dob):null,
            address: address||null, accountNo: accNo,
            admissionDate: new Date(), status: 'ACTIVE'
          }
        })
      } else {
        student = await db.student.update({ where: {userId:user.id}, data: {name, status:'ACTIVE'} })
      }

      return Response.json({
        success:true, message:'Registration successful!',
        user:{id:user.id, email:user.email, name:user.name, role:user.role},
        student:{id:student.id, accountNo:student.accountNo, name:student.name},
        redirectTo:'/student/dashboard'
      }, {status:201})
    }

    if (role === 'TEACHER') {
      let teacher = await db.teacher.findUnique({ where: { userId: user.id }})
      if (!teacher) {
        teacher = await db.teacher.create({
          data: {userId:user.id, name, email, phone:phone||null, teacherId:'TCH'+Date.now().toString().slice(-6), status:'ACTIVE', joinDate:new Date()}
        })
      }
      return Response.json({success:true, message:'Teacher registered!', user:{id:user.id,email:user.email,name:user.name}, redirectTo:'/teacher/dashboard'}, {status:201})
    }

    return Response.json({success:true, message:'Admin registered!', user:{id:user.id,email:user.email,name:user.name}, redirectTo:'/admin/dashboard'}, {status:201})

  } catch(err:any) {
    console.error('Signup:',err)
    return Response.json({error:'Registration failed'},{status:500})
  }
}
