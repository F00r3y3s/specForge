import { prisma } from '../src/lib/db/prisma'

async function main() {
  console.log('Seeding initial data for SpecForge...')

  const taxonomy = [
    {
      name: 'Oil & Gas',
      slug: 'oil-and-gas',
      description: 'Petroleum industry and operations',
      subCategories: [
        { name: 'Upstream', slug: 'upstream', description: 'Exploration and production' },
        { name: 'Midstream', slug: 'midstream', description: 'Transportation and storage' },
        { name: 'Downstream', slug: 'downstream', description: 'Refining and marketing' },
        { name: 'HSE', slug: 'hse-oil', description: 'Health, Safety, and Environment' },
      ],
    },
    {
      name: 'Manufacturing',
      slug: 'manufacturing',
      description: 'Industrial production and fabrication',
      subCategories: [
        { name: 'Automotive', slug: 'automotive' },
        { name: 'Chemicals', slug: 'chemicals' },
        { name: 'Metals', slug: 'metals' },
        { name: 'Textiles', slug: 'textiles' },
      ],
    },
    {
      name: 'Finance',
      slug: 'finance',
      description: 'Financial services and markets',
      subCategories: [
        { name: 'Banking', slug: 'banking' },
        { name: 'Insurance', slug: 'insurance' },
        { name: 'Investment', slug: 'investment' },
        { name: 'Fintech', slug: 'fintech' },
      ],
    },
    {
      name: 'Healthcare',
      slug: 'healthcare',
      description: 'Medical and pharmaceutical engineering',
      subCategories: [
        { name: 'Pharma', slug: 'pharma' },
        { name: 'Medical Devices', slug: 'medical-devices' },
        { name: 'Hospital Ops', slug: 'hospital-ops' },
      ],
    },
    {
      name: 'Energy',
      slug: 'energy',
      description: 'Power generation and utilities',
      subCategories: [
        { name: 'Renewables', slug: 'renewables' },
        { name: 'Solar', slug: 'solar' },
        { name: 'Wind', slug: 'wind' },
        { name: 'Nuclear', slug: 'nuclear' },
      ],
    },
    {
      name: 'Logistics',
      slug: 'logistics',
      description: 'Supply chain and transportation',
      subCategories: [
        { name: 'Supply Chain', slug: 'supply-chain' },
        { name: 'Warehousing', slug: 'warehousing' },
        { name: 'Shipping', slug: 'shipping' },
        { name: 'Freight', slug: 'freight' },
      ],
    },
    {
      name: 'Construction',
      slug: 'construction',
      description: 'Building and infrastructure engineering',
      subCategories: [
        { name: 'Residential', slug: 'residential' },
        { name: 'Commercial', slug: 'commercial' },
        { name: 'Infrastructure', slug: 'infrastructure' },
      ],
    },
    {
      name: 'Technology',
      slug: 'technology',
      description: 'Software, hardware, and IT',
      subCategories: [
        { name: 'IT Services', slug: 'it-services' },
        { name: 'Cybersecurity', slug: 'cybersecurity' },
        { name: 'Cloud', slug: 'cloud' },
        { name: 'IoT', slug: 'iot' },
      ],
    },
    {
      name: 'General',
      slug: 'general',
      description: 'Cross-industry topics',
      subCategories: [
        { name: 'Cross-industry', slug: 'cross-industry' },
        { name: 'Compliance', slug: 'compliance' },
        { name: 'HR', slug: 'hr' },
        { name: 'Legal', slug: 'legal' },
      ],
    },
  ]

  for (const cat of taxonomy) {
    // 1. Upsert Category
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: { name: cat.name, slug: cat.slug, description: cat.description },
    })

    // 2. Upsert SubCategories for this category
    for (const sub of cat.subCategories) {
      const desc = (sub as any).description || null;
      await prisma.subCategory.upsert({
        where: { slug: sub.slug },
        update: { name: sub.name, description: desc },
        create: {
          name: sub.name,
          slug: sub.slug,
          description: desc,
          categoryId: category.id,
        },
      })
    }
  }

  // 3. Create some universal sample tags
  const tags = [
    { name: 'Automation', slug: 'automation' },
    { name: 'Troubleshooting', slug: 'troubleshooting' },
    { name: 'Safety', slug: 'safety' },
    { name: 'Efficiency', slug: 'efficiency' },
    { name: 'Machine Learning', slug: 'machine-learning' },
  ]

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    })
  }

  console.log('SpecForge schema and multi-sector taxonomy seeded successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
