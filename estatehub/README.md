# EstateHub - Owner Module

Real Estate Management System (Owner Module) built with React + Vite, Tailwind CSS, Node.js + Express, and Firebase (Authentication + Cloud Firestore).

## Project Structure

- `backend/` — Express.js REST API with Firebase Admin SDK
- `frontend/` — React.js (Vite) + Tailwind CSS owner portal
- `firestore.rules` — Cloud Firestore security rules



Firestore security rules do not grant this access to the backend: the Firebase
Admin SDK uses Google Cloud IAM. If owner registration returns
`PERMISSION_DENIED: Missing or insufficient permissions`, check the service
account's project and IAM role. The backend deletes the newly created Auth user
when saving its Firestore profile fails, so a subsequent sign-in failure is
expected until the Firestore permission issue is fixed.
