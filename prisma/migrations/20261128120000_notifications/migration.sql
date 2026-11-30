CREATE TYPE "NotificationCategory" AS ENUM (
    'TEST_COMPLETED',
    'NEW_SUBJECT',
    'NEW_TOPIC',
    'NEW_TEST',
    'NEW_PDF',
    'WELCOME',
    'WELCOME_BACK',
    'ADMIN_CUSTOM'
);

ALTER TABLE "user"
ADD COLUMN "lastLoginAt" TIMESTAMP(3),
ADD COLUMN "welcomeNotificationSentAt" TIMESTAMP(3);

CREATE TABLE "UserNotification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" "NotificationCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserNotification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NotificationPreference" (
    "userId" TEXT NOT NULL,
    "testCompleted" BOOLEAN NOT NULL DEFAULT true,
    "newSubject" BOOLEAN NOT NULL DEFAULT true,
    "newTopic" BOOLEAN NOT NULL DEFAULT true,
    "newTest" BOOLEAN NOT NULL DEFAULT true,
    "newPdf" BOOLEAN NOT NULL DEFAULT true,
    "welcome" BOOLEAN NOT NULL DEFAULT true,
    "welcomeBack" BOOLEAN NOT NULL DEFAULT true,
    "adminCustom" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY ("userId")
);

CREATE INDEX "UserNotification_userId_createdAt_idx"
ON "UserNotification"("userId", "createdAt");

CREATE INDEX "UserNotification_userId_readAt_idx"
ON "UserNotification"("userId", "readAt");

ALTER TABLE "UserNotification"
ADD CONSTRAINT "UserNotification_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "NotificationPreference"
ADD CONSTRAINT "NotificationPreference_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
