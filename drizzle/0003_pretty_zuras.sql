DROP INDEX "orders_buyer_created_idx";--> statement-breakpoint
DROP INDEX "products_published_newest_idx";--> statement-breakpoint
DROP INDEX "reviews_product_created_idx";--> statement-breakpoint
CREATE INDEX "orders_buyer_created_idx" ON "orders" USING btree ("buyer_id","created_at" DESC NULLS FIRST);--> statement-breakpoint
CREATE INDEX "products_published_newest_idx" ON "products" USING btree ("created_at" DESC NULLS FIRST,"id") WHERE "products"."status" = 'published';--> statement-breakpoint
CREATE INDEX "reviews_product_created_idx" ON "reviews" USING btree ("product_id","created_at" DESC NULLS FIRST);;--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
