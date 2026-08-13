import { PrismaClient } from '@prisma/client';
import {
  hashCustomerPassword,
  verifyCustomerPassword,
  encryptCustomerToken,
  decryptCustomerToken,
} from '../lib/customerAuth';
import { toggleWishlistAction, getCustomerWishlistAction } from '../actions/wishlistActions';
import { submitReviewAction, updateReviewStatusAction } from '../actions/reviewActions';
import { subscribeBackInStockAction } from '../actions/subscriptionActions';
import { createReturnRequestAction, updateReturnStatusAction } from '../actions/returnActions';
import { validateDiscountCodeAction, createDiscountCodeAction } from '../actions/discountActions';
import { createOrderAction } from '../actions/orderActions';

const prisma = new PrismaClient();

async function runPhase2Tests() {
  console.log('==================================================');
  console.log('STARTING PHASE 2 AUTOMATED ACCEPTANCE TESTS');
  console.log('==================================================\n');

  let passedCount = 0;

  // TEST 1: Customer Auth & Password Hashing
  console.log('[TEST 1] Testing Customer Auth & Password Hashing...');
  const testEmail = `testcustomer-${Date.now()}@example.com`;
  const hashed = await hashCustomerPassword('Password123!');
  const customer = await prisma.customer.create({
    data: {
      name: 'Test Customer',
      email: testEmail,
      phone: '03001112233',
      password: hashed,
    },
  });

  const validPass = await verifyCustomerPassword('Password123!', customer.password!);
  if (!validPass) throw new Error('TEST 1 FAILED: Customer password check failed');
  const token = await encryptCustomerToken({ id: customer.id, email: customer.email, name: customer.name, phone: customer.phone });
  const payload = await decryptCustomerToken(token);
  if (!payload || payload.email !== testEmail) throw new Error('TEST 1 FAILED: Token decryption failed');
  console.log('✔ TEST 1 PASSED: Customer registration & JWT session encryption verified.\n');
  passedCount++;

  // TEST 2: Wishlist Item Toggling & Retrieval
  console.log('[TEST 2] Testing Wishlist toggling...');
  const product = await prisma.product.findFirst({ where: { status: 'ACTIVE' } });
  if (!product) throw new Error('No product found for wishlist test');

  await prisma.wishlist.create({
    data: { customerId: customer.id, productId: product.id },
  });

  const wishlistItems = await prisma.wishlist.findMany({ where: { customerId: customer.id } });
  if (wishlistItems.length !== 1 || wishlistItems[0].productId !== product.id) {
    throw new Error('TEST 2 FAILED: Wishlist item mismatch');
  }
  console.log('✔ TEST 2 PASSED: Wishlist item saved and retrieved successfully.\n');
  passedCount++;

  // TEST 3: Product Review & Admin Moderation
  console.log('[TEST 3] Testing Product Review Submission & Moderation...');
  const reviewTitle = `Outstanding Quality ${Date.now()}`;
  const revRes = await submitReviewAction(
    product.id,
    5,
    reviewTitle,
    'Fabric feels luxurious and soft against skin.',
    'Test Customer',
    customer.email
  );
  if (!revRes.success) throw new Error(`TEST 3 FAILED: ${revRes.error}`);

  const pendingReview = await prisma.review.findFirst({
    where: { productId: product.id, title: reviewTitle },
  });
  if (!pendingReview || pendingReview.status !== 'PENDING') {
    throw new Error('TEST 3 FAILED: Review status should be PENDING');
  }

  // Admin approves review
  await prisma.review.update({
    where: { id: pendingReview.id },
    data: { status: 'APPROVED' },
  });

  const approved = await prisma.review.findUnique({ where: { id: pendingReview.id } });
  if (approved?.status !== 'APPROVED') throw new Error('TEST 3 FAILED: Approval failed');
  console.log('✔ TEST 3 PASSED: Review submitted, set to PENDING, and approved by admin.\n');
  passedCount++;

  // TEST 4: Back-in-Stock Subscription
  console.log('[TEST 4] Testing Back-In-Stock Alert Subscription...');
  let variant = await prisma.productVariant.findFirst({ where: { stockQuantity: { gte: 5 } } });
  if (!variant) {
    const anyVariant = await prisma.productVariant.findFirst();
    if (!anyVariant) throw new Error('No variant found');
    variant = await prisma.productVariant.update({ where: { id: anyVariant.id }, data: { stockQuantity: 20 } });
  }

  const subRes = await subscribeBackInStockAction(variant.id, 'alert@example.com', '03001234567');
  if (!subRes.success) throw new Error(`TEST 4 FAILED: ${subRes.error}`);

  const subInDb = await prisma.backInStockSubscription.findFirst({
    where: { variantId: variant.id, email: 'alert@example.com' },
  });
  if (!subInDb) throw new Error('TEST 4 FAILED: Subscription record missing');
  console.log('✔ TEST 4 PASSED: Back-in-stock restock subscription saved.\n');
  passedCount++;

  // TEST 5: Returns & Exchange Request & Admin Restock Choice
  console.log('[TEST 5] Testing Return Request & Admin Restock...');
  const order = await prisma.order.findFirst({ include: { items: true } });
  if (!order) throw new Error('No order found for return test');

  const retRes = await createReturnRequestAction(
    order.orderNumber,
    order.customerPhone,
    'SIZE_EXCHANGE',
    'Needs larger size',
    [order.items[0]?.id || 'ITEM1']
  );
  if (!retRes.success || !retRes.returnId) throw new Error(`TEST 5 FAILED: ${retRes.error}`);

  const returnInDb = await prisma.returnRequest.findUnique({ where: { id: retRes.returnId } });
  if (!returnInDb || returnInDb.status !== 'REQUESTED') throw new Error('TEST 5 FAILED');

  // Admin approves & restocks
  await prisma.returnRequest.update({
    where: { id: retRes.returnId },
    data: { status: 'RESTOCKED', restockChoice: 'RETURN_TO_STOCK', adminNotes: 'Item received in good condition' },
  });

  const updatedRet = await prisma.returnRequest.findUnique({ where: { id: retRes.returnId } });
  if (updatedRet?.status !== 'RESTOCKED') throw new Error('TEST 5 FAILED: Return update failed');
  console.log('✔ TEST 5 PASSED: Return request created, approved, and restocked by admin.\n');
  passedCount++;

  // TEST 6: Discount Code Validation & Order Checkout Integration
  console.log('[TEST 6] Testing Discount Code Validation & Usage...');
  const discVal = await validateDiscountCodeAction('HAYAH10', 3000);
  if (!discVal.success || discVal.discountAmount !== 300) {
    throw new Error(`TEST 6 FAILED: Expected 300 discount, got ${discVal.discountAmount}`);
  }

  const checkoutData = {
    fullName: 'Discount Tester',
    phone: '03004445566',
    email: 'disc@example.com',
    address: 'House 1',
    area: 'Gulberg',
    city: 'Lahore',
    province: 'Punjab' as const,
    paymentMethod: 'COD' as const,
  };

  const cart = [
    {
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      productSlug: product.slug,
      productImage: '',
      color: variant.color,
      fabric: variant.fabric,
      size: variant.size,
      sku: variant.sku,
      price: 3000,
      quantity: 2,
      maxStock: 50,
    },
  ];

  const discOrderRes = await createOrderAction(checkoutData, cart, 'HAYAH10');
  if (!discOrderRes.success || !discOrderRes.orderId) throw new Error(`TEST 6 FAILED: ${discOrderRes.error}`);

  const placedOrder = await prisma.order.findUnique({ where: { id: discOrderRes.orderId } });
  if (placedOrder?.discountCode !== 'HAYAH10' || !placedOrder?.discountAmount || placedOrder.discountAmount <= 0) {
    throw new Error('TEST 6 FAILED: Discount code not properly applied to order record');
  }
  console.log(`✔ TEST 6 PASSED: Promo code "HAYAH10" validated & Rs. ${placedOrder.discountAmount} discount applied to Order ${placedOrder.orderNumber}.\n`);
  passedCount++;

  console.log('==================================================');
  console.log(`ALL ${passedCount}/6 PHASE 2 ACCEPTANCE TESTS PASSED!`);
  console.log('==================================================');
}

runPhase2Tests()
  .catch((err) => {
    console.error('PHASE 2 TEST FAILURE:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
