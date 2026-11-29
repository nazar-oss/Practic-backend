-- CreateIndex
CREATE INDEX "Book_isDeleted_categoryId_idx" ON "Book"("isDeleted", "categoryId");

-- CreateIndex
CREATE INDEX "Book_title_idx" ON "Book"("title");
