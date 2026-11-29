-- AlterTable
ALTER TABLE "Book" ADD COLUMN     "internalNotes" VARCHAR(255),
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;
