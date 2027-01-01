# HomeField Security Specification

## Data Invariants
1. Every `/users/{userId}` document belongs strictly to the authenticated user whose UID matches both `userId` and `ownerId`. No PII (email, phone, address) is stored in Firestore.
2. Every `/workoutLogs/{logId}` document belongs strictly to its authenticated creator (`ownerId == request.auth.uid`). Users can only create, read, list, and delete their own logs.
3. All `createdAt` and `updatedAt` timestamps must match server `request.time`.
4. All strings, enums, and numeric ranges are strictly bounded matching `firebase-blueprint.json` to prevent resource exhaustion and shadow fields.
5. `users` cannot be listed globally. `workoutLogs` list queries must be scoped to `resource.data.ownerId == request.auth.uid`.

## Adversarial Test Cases ("Dirty Dozen")
1. **Identity Spoofing (UserProfile create)**: Attempt creating `/users/alice` while authenticated as `bob`. -> DENIED.
2. **Owner Field Spoofing (WorkoutLog create)**: Attempt setting `ownerId: "victimUid"` on create. -> DENIED.
3. **Unverified Email Write**: Attempt write with `email_verified == false`. -> DENIED.
4. **Shadow Field Injection (UserProfile)**: Include `isAdmin: true` on create/update. -> DENIED by `hasOnly`.
5. **Shadow Field Injection (WorkoutLog)**: Include `verified: true` on create. -> DENIED by `hasOnly`.
6. **Invalid Sport Enum**: Submit `sportId: "parkour"` not in the 8 allowed sports. -> DENIED.
7. **Out-of-Bounds Duration**: Submit `durationMinutes: 999`. -> DENIED.
8. **Out-of-Bounds Notes**: Submit `notes` string of length 350. -> DENIED.
9. **Client-Forged Timestamp**: Submit historical `createdAt` not matching `request.time`. -> DENIED.
10. **Immutable Field Mutation**: Update `createdAt` or `ownerId` on `/users/{userId}`. -> DENIED.
11. **Unscoped List Scraping**: Query `/workoutLogs` without `where('ownerId', '==', uid)`. -> DENIED.
12. **Cross-User Read/Delete**: Attempt reading or deleting another user's `/workoutLogs/{logId}`. -> DENIED.
