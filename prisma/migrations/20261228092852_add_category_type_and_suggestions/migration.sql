-- CreateEnum
CREATE TYPE "CategoryType" AS ENUM ('PRODUCT', 'SERVICE');

-- CreateEnum
CREATE TYPE "CategorySuggestionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "UserProfileType" AS ENUM ('CUSTOMER', 'PROFESSIONAL', 'SELLER', 'COMPANY');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'PROFESSIONAL';
ALTER TYPE "UserRole" ADD VALUE 'COMPANY';

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "type" "CategoryType" NOT NULL DEFAULT 'PRODUCT';

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "UserProfileType" NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayName" TEXT,
    "phone" TEXT,
    "province" TEXT,
    "municipality" TEXT,
    "neighborhood" TEXT,
    "bio" TEXT,
    "profileImage" TEXT,
    "professionalName" TEXT,
    "areaOfExpertise" TEXT,
    "specialties" TEXT,
    "yearsOfExperience" INTEGER,
    "servicesOffered" TEXT,
    "pricingInfo" TEXT,
    "portfolio" TEXT,
    "availability" TEXT,
    "serviceArea" TEXT,
    "sellerType" TEXT,
    "productCategories" TEXT,
    "deliveryZones" TEXT,
    "deliveryMethods" TEXT,
    "paymentMethods" TEXT,
    "storeAddress" TEXT,
    "companyName" TEXT,
    "representativeName" TEXT,
    "companyEmail" TEXT,
    "activityCategory" TEXT,
    "nif" TEXT,
    "physicalAddress" TEXT,
    "website" TEXT,
    "socialMedia" TEXT,
    "businessHours" TEXT,
    "businessContact" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CategorySuggestion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "CategoryType" NOT NULL,
    "status" "CategorySuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "authorId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "parentCategoryId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategorySuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserProfile_userId_idx" ON "UserProfile"("userId");

-- CreateIndex
CREATE INDEX "UserProfile_type_idx" ON "UserProfile"("type");

-- CreateIndex
CREATE INDEX "UserProfile_isPrimary_idx" ON "UserProfile"("isPrimary");

-- CreateIndex
CREATE INDEX "UserProfile_isActive_idx" ON "UserProfile"("isActive");

-- CreateIndex
CREATE INDEX "CategorySuggestion_status_idx" ON "CategorySuggestion"("status");

-- CreateIndex
CREATE INDEX "CategorySuggestion_type_idx" ON "CategorySuggestion"("type");

-- CreateIndex
CREATE INDEX "CategorySuggestion_authorId_idx" ON "CategorySuggestion"("authorId");

-- CreateIndex
CREATE INDEX "CategorySuggestion_reviewerId_idx" ON "CategorySuggestion"("reviewerId");

-- CreateIndex
CREATE INDEX "CategorySuggestion_parentCategoryId_idx" ON "CategorySuggestion"("parentCategoryId");

-- CreateIndex
CREATE INDEX "Category_type_idx" ON "Category"("type");

-- CreateIndex
CREATE INDEX "Category_isActive_idx" ON "Category"("isActive");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategorySuggestion" ADD CONSTRAINT "CategorySuggestion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategorySuggestion" ADD CONSTRAINT "CategorySuggestion_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategorySuggestion" ADD CONSTRAINT "CategorySuggestion_parentCategoryId_fkey" FOREIGN KEY ("parentCategoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
