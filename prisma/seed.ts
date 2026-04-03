import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('Seeding initial data...')

  // 1. Create base categories
  const categories = [
    { name: 'Upstream', slug: 'upstream', description: 'Exploration and production' },
    { name: 'Midstream', slug: 'midstream', description: 'Transportation and storage' },
    { name: 'Downstream', slug: 'downstream', description: 'Refining and marketing' },
    { name: 'HSE', slug: 'hse', description: 'Health, Safety, and Environment' },
    { name: 'General', slug: 'general', description: 'General industry questions' },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }

  // 2. Create some sample tags
  const tags = [
    { name: 'Drilling', slug: 'drilling' },
    { name: 'Pipeline', slug: 'pipeline' },
    { name: 'Corrosion', slug: 'corrosion' },
    { name: 'Refining', slug: 'refining' },
    { name: 'Safety', slug: 'safety' },
  ]

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    })
  }

  console.log('Seed completed successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
