#!/bin/bash

cd app

# Create folders
mkdir -p auth category offer shop business profile onboarding

# Move Auth files
git mv login.tsx auth/login.tsx
git mv signup.tsx auth/signup.tsx
git mv login-verification.tsx auth/verify.tsx

# Move Category files
git mv fashion-offers.tsx "category/[category].tsx"

# Move Offer files
git mv offer-detail.tsx "offer/[id].tsx"

# Move Shop files
git mv shop-offers.tsx "shop/[id].tsx"

# Move Business files
git mv business-dashboard.tsx business/dashboard.tsx
git mv business-details-edit.tsx business/edit.tsx
git mv employee-management.tsx business/employees.tsx
git mv add-offer.tsx business/add-offer.tsx
git mv business-offers.tsx business/offers.tsx

# Move Profile files
git mv profile-account.tsx profile/account.tsx
git mv profile-business-owner.tsx profile/business-owner.tsx
git mv profile-recently-viewed.tsx profile/recently-viewed.tsx
git mv profile-reviews.tsx profile/reviews.tsx

# Move Onboarding files
git mv onboarding.tsx onboarding/index.tsx
git mv onboarding-2.tsx onboarding/step2.tsx
git mv onboarding-3.tsx onboarding/step3.tsx

echo "File movement complete."
