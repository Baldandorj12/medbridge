-- Add a separate state for unpaid payment intents that are cancelled before money moves.
ALTER TYPE "PaymentStatus" ADD VALUE 'cancelled';
