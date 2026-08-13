import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

function extractColorFromFilename(filename: string, folder: string): string {
  const cleanName = filename.toLowerCase();

  if (cleanName.includes('burgundy')) return 'Burgundy';
  if (cleanName.includes('emerald_green') || cleanName.includes('emerald')) return 'Emerald Green';
  if (cleanName.includes('golden') || cleanName.includes('gold')) return 'Royal Gold';
  if (cleanName.includes('camel_brown') || cleanName.includes('camel')) return 'Camel Brown';
  if (cleanName.includes('dusty_blush')) return 'Dusty Blush';
  if (cleanName.includes('dusty_rose') || cleanName.includes('dusty')) return 'Dusty Rose';
  if (cleanName.includes('sage_green')) return 'Sage Green';
  if (cleanName.includes('slate_blue')) return 'Slate Blue';
  if (cleanName.includes('powder_blue')) return 'Powder Blue';
  if (cleanName.includes('navy_blue') || cleanName.includes('navy')) return 'Navy Blue';
  if (cleanName.includes('royal_navy')) return 'Royal Navy';
  if (cleanName.includes('deep_teal') || cleanName.includes('teal')) return 'Deep Teal';
  if (cleanName.includes('dark_chocolate')) return 'Dark Chocolate';
  if (cleanName.includes('coral_red')) return 'Coral Red';
  if (cleanName.includes('mint_green') || cleanName.includes('mint')) return 'Mint Green';
  if (cleanName.includes('mustard')) return 'Mustard Yellow';
  if (cleanName.includes('fuchsia')) return 'Fuchsia Pink';
  if (cleanName.includes('ivory')) return 'Ivory White';
  if (cleanName.includes('lavender')) return 'Soft Lavender';
  if (cleanName.includes('mauve')) return 'Rose Mauve';
  if (cleanName.includes('orange')) return 'Terracotta Orange';
  if (cleanName.includes('purple')) return 'Royal Purple';
  if (cleanName.includes('green')) return 'Olive Green';
  if (cleanName.includes('pink')) return 'Blush Pink';
  if (cleanName.includes('blue')) return 'Sky Blue';
  if (cleanName.includes('brown')) return 'Mocha Brown';
  if (cleanName.includes('grey')) return 'Slate Grey';
  if (cleanName.includes('tan')) return 'Tan Nude';
  if (cleanName.includes('white')) return 'Pure White';
  if (cleanName.includes('yellow')) return 'Honey Yellow';

  return 'Classic Elegance';
}

async function main() {
  console.log('Seeding database with new products from hijab, naqaib, and scrunchies folders...');

  // 1. Admin user
  const hashedPassword = await bcrypt.hash('AdminPassword123!', 10);
  await prisma.adminUser.upsert({
    where: { email: 'admin@hayah.pk' },
    update: {},
    create: {
      email: 'admin@hayah.pk',
      name: 'System Administrator',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  // 2. Categories
  const categoriesData = [
    { name: 'Hijabs', slug: 'hijabs', description: 'Premium quality modest hijabs in silk, chiffon, jersey & modal.' },
    { name: 'Niqabs', slug: 'niqabs', description: 'Breathable, high-comfort single, double & triple layer niqabs.' },
    { name: 'Scrunchies', slug: 'scrunchies', description: 'Volumizing satin silk scrunchies that protect delicate hair.' },
    { name: 'Accessories', slug: 'accessories', description: 'Hijab magnets, pins, and essential styling accessories.' },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const createdCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories[cat.slug] = createdCat.id;
  }

  // 3. Process Folders
  const rootDir = 'C:\\Users\\Ubaid\\Desktop\\New folder';
  const foldersConfig = [
    {
      dir: path.join(rootDir, 'hijab'),
      catSlug: 'hijabs',
      prefix: 'Chiffon Scarf - ',
      typeLabel: 'Chiffon Scarf',
      basePrice: 1290,
      salePrice: 1190,
      fabric: 'Premium Georgette Chiffon',
    },
    {
      dir: path.join(rootDir, 'naqaib'),
      catSlug: 'niqabs',
      prefix: 'Chiffon Niqab - ',
      typeLabel: 'Chiffon Niqab',
      basePrice: 1390,
      salePrice: 1250,
      fabric: 'Saudi Breathable Chiffon',
    },
    {
      dir: path.join(rootDir, 'scrunchies'),
      catSlug: 'scrunchies',
      prefix: 'Satin Scrunchies - ',
      typeLabel: 'Satin Scrunchies',
      basePrice: 590,
      salePrice: 490,
      fabric: 'Luxurious Satin Silk',
    },
  ];

  // Backup fallback colors for numbered scrunchies / duplicates
  const fallbackColors = [
    'Silk Rose',
    'Pearl Cream',
    'Champagne',
    'Dusty Blush',
    'Mauve Velvet',
    'Bronze Gold',
    'Ruby Red',
    'Mint Ice',
    'Ocean Blue',
    'Lavender Mist',
    'Plum Violet',
    'Slate Taupe',
    'Mocha Nude',
    'Charcoal Night',
    'Royal Amber',
    'Ivory Silk',
    'Emerald Satin',
    'Peach Coral',
    'Midnight Blue',
    'Honey Nectar',
  ];

  // Clean old product data in exact reverse foreign key order
  await prisma.orderStatusHistory.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();

  await prisma.cartRecoveryAttempt.deleteMany();
  await prisma.abandonedCart.deleteMany();

  await prisma.backInStockSubscription.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();

  let globalCounter = 1;

  for (const config of foldersConfig) {
    if (!fs.existsSync(config.dir)) continue;

    const files = fs.readdirSync(config.dir).filter((f) => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));

    let fallbackIndex = 0;
    const categoryId = categories[config.catSlug];

    for (let i = 0; i < files.length; i++) {
      const fileName = files[i];
      let colorName = extractColorFromFilename(fileName, config.catSlug);

      if (colorName === 'Classic Elegance') {
        colorName = fallbackColors[fallbackIndex % fallbackColors.length];
        fallbackIndex++;
      }

      const productName = `${config.prefix}${colorName}`;
      const slug = `${productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${globalCounter}`;
      const sku = `${config.catSlug.substring(0, 2).toUpperCase()}-${colorName.substring(0, 3).toUpperCase()}-${globalCounter}`;

      const publicImagePath = `/products/${fileName}`;

      const isFeatured = i < 4;
      const isBestSeller = i % 3 === 0;
      const isNewArrival = i % 2 === 0;

      const product = await prisma.product.create({
        data: {
          name: productName,
          slug,
          sku,
          description: `Handcrafted ${config.typeLabel} in ${colorName}. Made from ${config.fabric} for maximum comfort, zero slip, and timeless royal modesty.`,
          shortDescription: `${config.typeLabel} in ${colorName} (${config.fabric}).`,
          regularPrice: config.basePrice,
          salePrice: i % 2 === 0 ? config.salePrice : null,
          costPrice: Math.round(config.basePrice * 0.45),
          status: 'ACTIVE',
          categoryId,
          featured: isFeatured,
          bestSeller: isBestSeller,
          newArrival: isNewArrival,
        },
      });

      // Insert product image
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: publicImagePath,
          altText: `${productName} image`,
          displayOrder: 0,
          isFeatured: true,
        },
      });

      // Insert product variant
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: `${sku}-STD`,
          color: colorName,
          fabric: config.fabric,
          size: config.catSlug === 'scrunchies' ? 'Free Size' : 'Standard (180x70cm)',
          stockQuantity: 15 + (i % 10),
          lowStockThreshold: 4,
          status: 'ACTIVE',
        },
      });

      globalCounter++;
    }
  }

  console.log(`Database successfully seeded with ${globalCounter - 1} products from hijab, naqaib, and scrunchies folders!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
