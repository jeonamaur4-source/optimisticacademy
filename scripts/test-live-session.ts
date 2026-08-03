import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()

async function main() {
  try {
    console.log('Testing LiveSession creation...')
    const session = await db.liveSession.create({
      data: {
        title: 'Test Live Class',
        description: 'Test Description',
        hostName: 'Test Host',
        scheduledAt: new Date().toISOString(),
        status: 'SCHEDULED',
        roomId: 'room-test-12345678',
      }
    })
    console.log('LiveSession created successfully:', session)
    // Clean up
    await db.liveSession.delete({ where: { id: session.id } })
    console.log('Test session cleaned up successfully!')
  } catch (err) {
    console.error('Prisma LiveSession creation failed:', err)
  } finally {
    await db.$disconnect()
  }
}

main()
