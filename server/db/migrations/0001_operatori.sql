ALTER TABLE "users" DROP CONSTRAINT "users_restaurant_email";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "restaurant_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_restaurant_email" UNIQUE NULLS NOT DISTINCT("restaurant_id","email");