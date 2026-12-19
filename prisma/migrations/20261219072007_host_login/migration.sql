/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `Host` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Host" ADD COLUMN     "userId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Host_userId_key" ON "Host"("userId");

-- AddForeignKey
ALTER TABLE "Host" ADD CONSTRAINT "Host_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
