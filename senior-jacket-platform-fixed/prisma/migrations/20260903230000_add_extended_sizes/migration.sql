-- Add extended jacket sizes requested by the client.
ALTER TYPE "public"."Size" ADD VALUE IF NOT EXISTS '3XL';
ALTER TYPE "public"."Size" ADD VALUE IF NOT EXISTS '4XL';
ALTER TYPE "public"."Size" ADD VALUE IF NOT EXISTS '5XL';
