# Security Specification - Pet Adoption Management System

## 1. Data Invariants

1. **Pet Data Integrity**: A pet record must contain a valid non-empty `name`, a status of either `"認養中"` or `"已認養"`, and a future or present `deadline` date.
2. **Task Data Integrity**: A task record must contain a non-empty `title`, a status of either `"待辦"` or `"已完成"`, and a valid `dueDate`.
3. **Profile Isolation**: Each profile document in `/profiles/{profileId}` should represent one user's settings, writable only by the profile owner.

---

## 2. The "Dirty Dozen" Payloads (Denial/Exploit Cases)

The following payloads attempt to violate security boundaries and should be rejected:

1. **Self-Appointed Owner Spoofing**: Writing a pet with `ownerId` set to a different user.
2. **Missing Name field in Pet**: Creating a pet without the `name` field.
3. **Invalid Pet Status**: Setting pet status to `"已失蹤"` (invalid enum).
4. **Junk Character Document ID**: Attempting to write a task with a 2KB junk character string ID.
5. **Missing Due Date in Task**: Writing a task with status `"待辦"` but no `dueDate`.
6. **Malicious Client Timestamp**: Writing a pet with a custom client-side `createdAt` set to 5 years in the future.
7. **Task status hijacking**: Attempting to update a task's title without permission.
8. **Malicious Profile Email Update**: Updating profile email to an invalid format or trying to modify someone else's profile.
9. **Denial-of-Wallet Array Overflow**: Inserting a pet with an array of tags containing 10,000 entries.
10. **Status transition after completion**: Modifying a completed task to an invalid state.
11. **Orphaned Task creation**: Task referencing a non-existent pet ID.
12. **PII exposure**: Unauthenticated public search on personal telephone numbers.

---

## 3. Test Runner Configuration (firestore.rules)

Our rules enforce:
- Public readability of pet listings so potential adopters can view pets.
- Strict validation of schemas on write.
- Identification of authors using a `creatorId` field.
