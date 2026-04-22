#!/bin/bash

# Find and replace all known routes in all ts/tsx files

find app components -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|'/login'|'/auth/login'|g" \
  -e "s|'/signup'|'/auth/signup'|g" \
  -e "s|'/login-verification'|'/auth/verify'|g" \
  -e "s|'/fashion-offers'|'/category/[category]'|g" \
  -e "s|/fashion-offers|/category/[category]|g" \
  -e "s|'/offer-detail'|'/offer/[id]'|g" \
  -e "s|/offer-detail|/offer/[id]|g" \
  -e "s|'/shop-offers'|'/shop/[id]'|g" \
  -e "s|/shop-offers|/shop/[id]|g" \
  -e "s|'/business-dashboard'|'/business/dashboard'|g" \
  -e "s|'/business-details-edit'|'/business/edit'|g" \
  -e "s|/business-details-edit|/business/edit|g" \
  -e "s|'/employee-management'|'/business/employees'|g" \
  -e "s|'/add-offer'|'/business/add-offer'|g" \
  -e "s|/add-offer|/business/add-offer|g" \
  -e "s|'/business-offers'|'/business/offers'|g" \
  -e "s|'/profile-account'|'/profile/account'|g" \
  -e "s|'/profile-business-owner'|'/profile/business-owner'|g" \
  -e "s|'/profile-recently-viewed'|'/profile/recently-viewed'|g" \
  -e "s|'/profile-reviews'|'/profile/reviews'|g" \
  -e "s|'/onboarding'|'/onboarding/index'|g" \
  -e "s|'/onboarding-2'|'/onboarding/step2'|g" \
  -e "s|'/onboarding-3'|'/onboarding/step3'|g" \
  {} +

# Update parameter names for dynamic routes
# For offer/[id].tsx, we need to change offerId param -> id param
find app components -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|offerId: |id: |g" \
  -e "s|businessId: |id: |g" \
  {} +

# In offer/[id].tsx and shop/[id].tsx we also need to change useLocalSearchParams
sed -i '' -e "s|offerId|id|g" "app/offer/[id].tsx"
sed -i '' -e "s|businessId|id|g" "app/shop/[id].tsx"
sed -i '' -e "s|businessId|id|g" "app/business/add-offer.tsx"
sed -i '' -e "s|businessId|id|g" "app/business/offers.tsx"
sed -i '' -e "s|businessId|id|g" "app/business/edit.tsx"
sed -i '' -e "s|businessId|id|g" "app/business/employees.tsx"

echo "String replacement complete."
