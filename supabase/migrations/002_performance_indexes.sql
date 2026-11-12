-- ============================================================================
-- MIGRATION: High-performance composite indexes
-- Ensures snappy queries even when thousands or tens of thousands of orders exist.
-- ============================================================================

-- Composite index for status filtering + created_at sorting
create index if not exists idx_orders_status_created 
  on orders (production_status, created_at desc);

-- Composite index for urgency filtering + created_at sorting
create index if not exists idx_orders_urgency_created 
  on orders (urgency, created_at desc);

-- Index for sales summary date range lookups
create index if not exists idx_orders_order_date 
  on orders (order_date desc);

-- Composite index for order files lookup
create index if not exists idx_order_files_order_primary_sort 
  on order_files (order_id, is_primary desc, sort_order asc);
