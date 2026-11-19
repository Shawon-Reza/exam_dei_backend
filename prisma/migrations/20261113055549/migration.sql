/*
  Warnings:

  - The values [CORRECT_ANSWER,NO_SKIPPED_ANSWERS,ACCURACY_BONUS,NOTE_COMPLETED,TOPIC_COMPLETED] on the enum `PointReason` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "PointReason_new" AS ENUM ('TEST_COMPLETED', 'DAILY_LOGIN', 'DAILY_GOAL_COMPLETED', 'SUBJECT_COMPLETED', 'STUDY_STREAK', 'PROFILE_COMPLETED', 'CHALLENGE_COMPLETED', 'ADMIN_ADJUSTMENT');
ALTER TABLE "PointTransaction" ALTER COLUMN "reason" TYPE "PointReason_new" USING ("reason"::text::"PointReason_new");
ALTER TYPE "PointReason" RENAME TO "PointReason_old";
ALTER TYPE "PointReason_new" RENAME TO "PointReason";
DROP TYPE "public"."PointReason_old";
COMMIT;

-- AlterTable
ALTER TABLE "PointTransaction" ALTER COLUMN "points" SET DATA TYPE DOUBLE PRECISION;
