# HAYAH Modest Wear — Database Backup & Disaster Recovery Guide

## 1. Overview & Business-Critical Datasets
The PostgreSQL / SQLite production database contains business-critical e-commerce data:
- **Orders & Financial Transactions** (`Order`, `OrderItem`, `OrderStatusHistory`, `Invoice`)
- **Inventory & Audit Logs** (`Product`, `ProductVariant`, `InventoryMovement`, `AuditLog`)
- **Customer Profiles & Addresses** (`Customer`, `Address`, `Wishlist`)
- **Fulfillment & Logistics** (`Shipment`, `ReturnRequest`, `DiscountCode`)

## 2. Backup Strategy
- **Automated Daily Backups**: Managed hosting providers (Supabase, Neon, AWS RDS) perform automatic daily backups with 30-day point-in-time retention.
- **Pre-Migration Backups**: Always run manual database snapshot before running `prisma db push` or `prisma migrate deploy`.

## 3. Manual Backup Procedure
For hosted PostgreSQL:
```bash
pg_dump -h <HOST> -U <USER> -d <DATABASE_NAME> -F c -b -v -f backup-$(date +%Y%m%d_%H%M%S).dump
```
For SQLite development:
```bash
cp prisma/dev.db prisma/backups/dev-backup-$(date +%Y%m%d_%H%M%S).db
```

## 4. Disaster Recovery & Restoration Procedure
1. Provision target clean PostgreSQL instance.
2. Restore database dump:
```bash
pg_restore -h <HOST> -U <USER> -d <DATABASE_NAME> -v backup-YYYYMMDD_HHMMSS.dump
```
3. Run Prisma Schema verification:
```bash
node node_modules/prisma/build/index.js db push --skip-generate
```
4. Verify table integrity and run health check `/api/health`.

## 5. Testing Restores
Run restoration drills quarterly in isolated staging environment to verify point-in-time recovery bounds.
