CREATE TYPE "Sender" AS ENUM ('user', 'bot');

CREATE TABLE "Chat" (
  "id" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "sender" "Sender" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "Chat_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Chat_createdAt_idx" ON "Chat"("createdAt");
