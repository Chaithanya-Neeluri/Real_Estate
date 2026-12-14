# EstateHub - Owner Module

Real Estate Management System (Owner Module) built with React + Vite, Tailwind CSS, Node.js + Express, and Firebase (Authentication + Cloud Firestore).

Firebase Project ID: `real-estate-cc063`

## Project Structure

- `backend/` — Express.js REST API with Firebase Admin SDK
- `frontend/` — React.js (Vite) + Tailwind CSS owner portal
- `firestore.rules` — Cloud Firestore security rules

## Firebase Admin setup

The backend uses the service account configured by `FIREBASE_SERVICE_ACCOUNT_PATH`
in `backend/.env` to create Firebase Authentication users and write owner profiles
to the `users` collection in Cloud Firestore. Confirm that the service account key
belongs to `FIREBASE_PROJECT_ID`, then grant that service account the **Cloud
Datastore User** IAM role (`roles/datastore.user`) in the Google Cloud project
that hosts Firestore. Restart the backend after changing IAM permissions.

Firestore security rules do not grant this access to the backend: the Firebase
Admin SDK uses Google Cloud IAM. If owner registration returns
`PERMISSION_DENIED: Missing or insufficient permissions`, check the service
account's project and IAM role. The backend deletes the newly created Auth user
when saving its Firestore profile fails, so a subsequent sign-in failure is
expected until the Firestore permission issue is fixed.
