import { db } from '../src/lib/db'
import { hashPassword, generateAccountNo, generateCertificateNo, generateRoomId } from '../src/lib/auth'

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const admin = await db.user.upsert({
    where: { email: 'admin@optimisticacademy.com' },
    update: {},
    create: {
      email: 'admin@optimisticacademy.com',
      password: hashPassword('admin123'),
      name: 'Academy Admin',
      role: 'ADMIN',
    },
  })
  console.log('✅ Admin user created:', admin.email)

  // Create courses
  const course1 = await db.course.upsert({
    where: { courseName: 'Diploma in Computer Basic Application' },
    update: {},
    create: {
      courseGroup: '6 Months',
      courseName: 'Diploma in Computer Basic Application',
      duration: 180,
      admissionFee: 500,
      tuitionFee: 4500,
      totalFee: 5000,
      modules: JSON.stringify([
        { name: 'Module (Basics Computer)', subjects: ['Computer Basics', 'Computer Hardware', 'E-Learning', 'E-Management', 'Internet', 'MS-DOS'] },
        { name: 'Module (Ms-Office)', subjects: ['MS Word', 'MS Excel', 'MS PowerPoint', 'MS Access'] },
      ]),
    },
  })

  const course2 = await db.course.upsert({
    where: { courseName: 'Diploma in Accounting' },
    update: {},
    create: {
      courseGroup: '6 Months',
      courseName: 'Diploma in Accounting',
      duration: 180,
      admissionFee: 600,
      tuitionFee: 5400,
      totalFee: 6000,
      modules: JSON.stringify([
        { name: 'Module (Accounting)', subjects: ['Tally Prime', 'GST', 'Inventory Management', 'Financial Accounting'] },
        { name: 'Module (Taxation)', subjects: ['Income Tax', 'GST Returns', 'TDS'] },
      ]),
    },
  })

  const course3 = await db.course.upsert({
    where: { courseName: 'Diploma in Graphic Designing' },
    update: {},
    create: {
      courseGroup: '3 Months',
      courseName: 'Diploma in Graphic Designing',
      duration: 90,
      admissionFee: 400,
      tuitionFee: 3600,
      totalFee: 4000,
      modules: JSON.stringify([
        { name: 'Module (Design Basics)', subjects: ['Photoshop', 'Illustrator', 'CorelDRAW'] },
        { name: 'Module (Advanced)', subjects: ['InDesign', 'Branding', 'UI Basics'] },
      ]),
    },
  })

  const course4 = await db.course.upsert({
    where: { courseName: 'Web Development Course' },
    update: {},
    create: {
      courseGroup: '4 Months',
      courseName: 'Web Development Course',
      duration: 120,
      admissionFee: 800,
      tuitionFee: 7200,
      totalFee: 8000,
      modules: JSON.stringify([
        { name: 'Module (Frontend)', subjects: ['HTML', 'CSS', 'JavaScript', 'React'] },
        { name: 'Module (Backend)', subjects: ['Node.js', 'Express', 'MongoDB'] },
      ]),
    },
  })
  console.log('✅ Courses created')

  // Create sample students
  const studentsData = [
    {
      studentName: 'Rajwinder Kaur',
      fatherName: 'Gurjant Singh',
      motherName: 'Harjeet Kaur',
      dob: '14-02-1998',
      mobile: '9876543210',
      email: 'rajwinder@student.com',
      aadhaar: '123456789012',
      address: 'Near Bus Stand, Dhanaula, Punjab 148105',
      admissionDate: '16-09-2025',
    },
    {
      studentName: 'Harpreet Singh',
      fatherName: 'Balwinder Singh',
      motherName: 'Paramjeet Kaur',
      dob: '22-06-2000',
      mobile: '9812345678',
      email: 'harpreet@student.com',
      aadhaar: '234567890123',
      address: 'Guru Nanak Nagar, Dhanaula, Punjab 148105',
      admissionDate: '10-08-2025',
    },
    {
      studentName: 'Simran Kaur',
      fatherName: 'Manjit Singh',
      motherName: 'Rajinder Kaur',
      dob: '05-11-1999',
      mobile: '9784561230',
      email: 'simran@student.com',
      aadhaar: '345678901234',
      address: 'Model Town, Dhanaula, Punjab 148105',
      admissionDate: '01-09-2025',
    },
    {
      studentName: 'Gurpreet Singh',
      fatherName: 'Sukhdev Singh',
      motherName: 'Gurmeet Kaur',
      dob: '18-03-2001',
      mobile: '9632587410',
      email: 'gurpreet@student.com',
      aadhaar: '456789012345',
      address: 'College Road, Dhanaula, Punjab 148105',
      admissionDate: '20-09-2025',
    },
    {
      studentName: 'Manpreet Kaur',
      fatherName: 'Kulwinder Singh',
      motherName: 'Surinder Kaur',
      dob: '12-07-1998',
      mobile: '9541236780',
      email: 'manpreet@student.com',
      aadhaar: '567890123456',
      address: 'Railway Road, Dhanaula, Punjab 148105',
      admissionDate: '05-10-2025',
    },
  ]

  for (const s of studentsData) {
    const existingUser = await db.user.findUnique({ where: { email: s.email } })
    if (existingUser) continue

    const user = await db.user.create({
      data: {
        email: s.email,
        password: hashPassword('student123'),
        name: s.studentName,
        role: 'STUDENT',
      },
    })

    const accountNo = generateAccountNo()
    const student = await db.student.create({
      data: {
        userId: user.id,
        accountNo,
        ...s,
        status: 'ACTIVE',
      },
    })

    // Enroll in a course
    const course = [course1, course2, course3, course4][Math.floor(Math.random() * 4)]
    await db.enrollment.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        paymentType: 'ONE_TIME',
        paidAmount: course.totalFee,
        status: 'ACTIVE',
      },
    })

    console.log(`✅ Student created: ${s.studentName} (${accountNo})`)
  }

  // Create exams
  await db.exam.create({
    data: {
      title: 'Computer Basics Exam',
      courseId: course1.id,
      description: 'Exam covering basics of computer, hardware, and MS-Office',
      duration: 60,
      totalMarks: 100,
      questions: JSON.stringify([
        { id: 'q1', question: 'What does CPU stand for?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Process Unit', 'Control Processing Unit'], correctAnswer: 0, marks: 10 },
        { id: 'q2', question: 'Which is an operating system?', options: ['MS Word', 'Windows', 'Photoshop', 'Chrome'], correctAnswer: 1, marks: 10 },
        { id: 'q3', question: 'Shortcut for Copy is?', options: ['Ctrl+V', 'Ctrl+X', 'Ctrl+C', 'Ctrl+Z'], correctAnswer: 2, marks: 10 },
        { id: 'q4', question: 'Excel files are saved as?', options: ['.doc', '.xlsx', '.ppt', '.txt'], correctAnswer: 1, marks: 10 },
        { id: 'q5', question: 'Which is not a part of MS-Office?', options: ['Word', 'Excel', 'Photoshop', 'PowerPoint'], correctAnswer: 2, marks: 10 },
      ]),
    },
  })

  await db.exam.create({
    data: {
      title: 'Accounting Fundamentals',
      courseId: course2.id,
      description: 'Test your accounting knowledge',
      duration: 45,
      totalMarks: 100,
      questions: JSON.stringify([
        { id: 'q1', question: 'GST stands for?', options: ['Goods and Services Tax', 'General Sales Tax', 'Global Service Tax', 'Goods Sales Tax'], correctAnswer: 0, marks: 20 },
        { id: 'q2', question: 'Tally is used for?', options: ['Accounting', 'Designing', 'Programming', 'Gaming'], correctAnswer: 0, marks: 20 },
        { id: 'q3', question: 'Double entry system was invented by?', options: ['Luca Pacioli', 'Adam Smith', 'Karl Marx', 'John Keynes'], correctAnswer: 0, marks: 20 },
        { id: 'q4', question: 'Assets = Liabilities + ?', options: ['Capital', 'Profit', 'Loss', 'Revenue'], correctAnswer: 0, marks: 20 },
        { id: 'q5', question: 'Trial balance checks?', options: ['Arithmetic accuracy', 'Profit', 'Loss', 'Cash position'], correctAnswer: 0, marks: 20 },
      ]),
    },
  })
  console.log('✅ Exams created')

  // Create certificate for first student
  const firstStudent = await db.student.findFirst({ where: { email: 'rajwinder@student.com' } })
  if (firstStudent) {
    await db.certificate.create({
      data: {
        studentId: firstStudent.id,
        courseId: course1.id,
        certificateNo: generateCertificateNo(),
        issueDate: new Date().toLocaleDateString('en-IN'),
        grade: 'A',
        status: 'ISSUED',
      },
    })
    console.log('✅ Certificate created')
  }

  // Create important dates
  const dates = [
    { title: 'Annual Exam 2025', date: '2025-12-15', description: 'Annual examinations begin for all courses', type: 'EXAM' },
    { title: 'Winter Break', date: '2025-12-25', description: 'Academy closed for winter holidays', type: 'HOLIDAY' },
    { title: 'New Admissions Open', date: '2026-01-05', description: 'New batch admissions open for all courses', type: 'ADMISSION' },
    { title: 'Result Declaration', date: '2025-12-30', description: 'Annual exam results will be declared', type: 'RESULT' },
    { title: 'Republic Day Celebration', date: '2026-01-26', description: 'Republic day function at academy', type: 'EVENT' },
  ]
  for (const d of dates) {
    await db.importantDate.create({ data: d })
  }
  console.log('✅ Important dates created')

  // Create videos
  const videos = [
    { title: 'Computer Basics - Introduction', description: 'Learn the fundamentals of computers', url: 'https://www.youtube.com/embed/ETag_MHV8eY', duration: '15:30', courseId: course1.id, category: 'COMPUTER', thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400' },
    { title: 'MS Word Tutorial', description: 'Complete guide to Microsoft Word', url: 'https://www.youtube.com/embed/k1VHvyAJBpw', duration: '22:45', courseId: course1.id, category: 'COMPUTER', thumbnail: 'https://images.unsplash.com/photo-1633675254053-d96c7668c3b8?w=400' },
    { title: 'Tally Prime Full Course', description: 'Learn accounting with Tally', url: 'https://www.youtube.com/embed/2mXJ2z3Zw5A', duration: '45:20', courseId: course2.id, category: 'ACCOUNTING', thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400' },
    { title: 'Photoshop for Beginners', description: 'Start your graphic design journey', url: 'https://www.youtube.com/embed/pFywd8rPIl4', duration: '30:15', courseId: course3.id, category: 'DESIGN', thumbnail: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=400' },
    { title: 'HTML & CSS Crash Course', description: 'Build your first website', url: 'https://www.youtube.com/embed/UB1O30fR-EE', duration: '55:10', courseId: course4.id, category: 'WEB', thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400' },
  ]
  for (const v of videos) {
    await db.video.create({ data: v })
  }
  console.log('✅ Videos created')

  // Create live sessions
  await db.liveSession.create({
    data: {
      title: 'Live Doubt Session - Computer Basics',
      description: 'Clear your doubts about computer fundamentals',
      hostName: 'Sir Gurjant Singh',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      status: 'SCHEDULED',
      roomId: generateRoomId(),
    },
  })
  await db.liveSession.create({
    data: {
      title: 'Live Class - Tally Prime',
      description: 'Hands-on Tally Prime session',
      hostName: "Ma'am Rajwinder",
      scheduledAt: new Date(Date.now() + 172800000).toISOString(),
      status: 'SCHEDULED',
      roomId: generateRoomId(),
    },
  })
  console.log('✅ Live sessions created')

  console.log('\n🎉 Seeding complete!')
  console.log('\n📋 Login credentials:')
  console.log('   Admin:    admin@optimisticacademy.com / admin123')
  console.log('   Student:  rajwinder@student.com / student123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
