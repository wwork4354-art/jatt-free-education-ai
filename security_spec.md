# TaleemPocket Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. No unauthenticated reads or cross-user list queries are permitted.
2. A `UserCertificate` document at `/users/{userId}/certificates/{certId}` can only exist under an existing parent `/users/{userId}` profile owned by `request.auth.uid`, and must enforce `ownerId == request.auth.uid`, `scorePercent >= 60 && scorePercent <= 100`, and `createdAt == request.time`.
3. Certificates are immutable completion records (`allow update, delete: if false`) once issued.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/userA` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/userB` as `userA` -> `PERMISSION_DENIED`
3. Unverified email (`email_verified: false`) writing `/users/userA` -> `PERMISSION_DENIED`
4. Shadow field injection (`role: "admin"`) on `/users/userA` create -> `PERMISSION_DENIED`
5. Identity spoofing (`uid: "userB"` inside `/users/userA`) -> `PERMISSION_DENIED`
6. Oversized `displayName` (>120 chars) on `/users/userA` -> `PERMISSION_DENIED`
7. Client-forged `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`
8. Updating immutable `uid` or `createdAt` on `/users/userA` -> `PERMISSION_DENIED`
9. List query on `/users` collection -> `PERMISSION_DENIED`
10. Creating certificate with `ownerId: "userB"` under `/users/userA/certificates/c1` -> `PERMISSION_DENIED`
11. Creating certificate with invalid score (`scorePercent: 20` or `150`) -> `PERMISSION_DENIED`
12. Updating or deleting an issued certificate `/users/userA/certificates/c1` -> `PERMISSION_DENIED`
