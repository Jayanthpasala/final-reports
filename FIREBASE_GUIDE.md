# Global Finance Command Center - Firebase Setup Guide

This document outlines the production-grade security configuration required for the Global Finance Command Center.

## 1. Firestore Security Rules

Copy and paste these rules into your Firebase Console -> Firestore -> Rules.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    
    function getRole() {
      return request.auth.token.role;
    }
    
    function isOwner() {
      return isSignedIn() && getRole() == 'owner';
    }
    
    function isAccountant() {
      return isSignedIn() && getRole() == 'accountant';
    }

    // User Profile Rules
    match /users/{userId} {
      allow read: if isSignedIn() && (request.auth.uid == userId || isOwner());
      allow write: if isOwner();
    }

    // Financial Documents Rules
    match /documents/{docId} {
      allow create: if isSignedIn(); // Metadata is validated by backend/client logic
      
      allow read: if isSignedIn() && (
        isOwner() || 
        isAccountant() ||
        (getRole() == 'country_manager' && resource.data.country == request.auth.token.country) ||
        (getRole() == 'outlet_manager' && resource.data.outlet == request.auth.token.outlet)
      );
      
      allow update, delete: if isOwner();
    }
  }
}
```

## 2. Firebase Storage Security Rules

Copy and paste these rules into your Firebase Console -> Storage -> Rules.

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    function isSignedIn() {
      return request.auth != null;
    }
    
    function getRole() {
      return request.auth.token.role;
    }

    match /documents/{country}/{outlet}/{allPaths=**} {
      allow write: if isSignedIn();
      
      allow read: if isSignedIn() && (
        getRole() == 'owner' || 
        getRole() == 'accountant' ||
        (getRole() == 'country_manager' && country == request.auth.token.country) ||
        (getRole() == 'outlet_manager' && outlet == request.auth.token.outlet)
      );
    }
  }
}
```

## 3. Initial Setup (Owner Creation)

Since there is no public signup, you must create the first owner manually:

1. Create a user in **Firebase Auth** console with email/password.
2. Use the provided API endpoint to promote them to owner:
   
   ```bash
   curl -X POST http://localhost:3000/api/admin/setup-owner \
     -H "Content-Type: application/json" \
     -d '{"email": "your-email@company.com", "secret": "INITIAL_SETUP_SECRET"}'
   ```
   *Note: Change the secret in `server.ts` before deploying.*

## 4. Production Deployment Steps

1. **Environment Variables**: Set all `VITE_FIREBASE_*` variables in your CI/CD or hosting provider.
2. **Service Account**: Generate a Service Account JSON from Firebase Project Settings -> Service Accounts.
3. **Admin Secret**: Set `FIREBASE_SERVICE_ACCOUNT_JSON` as an environment variable (stringified JSON).
4. **Build**: Run `npm run build`.
5. **Start**: Run `npm start`.

## 5. Custom Claims Enforcement

Roles are enforced at the **JWT (JSON Web Token)** level. When a user logs in, their ID Token contains their role, country, and outlet. This cannot be spoofed by the client, and Firestore/Storage rules verify these claims on every request.
