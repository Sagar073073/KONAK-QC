# KONAK QC App — Security Specification (Phase 0)

## 1. Data Invariants
1. A workspace (`workspaces/{workspaceId}`) can only be created by an authenticated, email-verified user whose `request.auth.uid` equals `workspaceId` and `ownerId`.
2. Every QC subcollection document (`pourCards`, `qcEntries`, `ncrs`, `materials`, `tbts`, `cubes`) must belong to an existing parent workspace (`workspaceId` matches path) and may only be read or written by the workspace owner or an explicitly registered `members/{uid}` engineer.
3. Author/owner attribution (`ownerId`, `authorId`) and `createdAt` timestamps are immutable after creation; `createdAt` and `updatedAt` must strictly equal `request.time`.
4. All strings enforce strict `.size()` boundaries and date strings match `^\d{4}-\d{2}-\d{2}$`.
5. `monthlyAbstract` is always a 12-element list of numbers.
6. NCR items cannot be mutated once `status == 'Closed'` (terminal state lock).

## 2. "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read/write**: Read `/workspaces/uid1/pourCards` with `request.auth == null`.
2. **Unverified email write**: Create a `PourCard` with `request.auth.token.email_verified == false`.
3. **Cross-workspace spoofing**: User B reads or writes `/workspaces/userA/qcEntries/entry1` when not listed in `/workspaces/userA/members/userB`.
4. **Owner ID hijacking on create**: Create `/workspaces/userA` with `ownerId: "userB"`.
5. **Shadow field injection**: Create `PourCard` with an extra undeclared key `isAdminApproved: true`.
6. **Oversized ID poisoning**: Target `/workspaces/uid1/pourCards/${'a'.repeat(200)}`.
7. **Invalid date pattern**: Create `QcEntry` with `date: "12/17/2026"` instead of `YYYY-MM-DD`.
8. **Negative concrete quantity**: Create `PourCard` with `qty: -5`.
9. **Wrong monthlyAbstract length**: Update `Workspace` `monthlyAbstract` to `[100, 200]` (2 elements instead of 12).
10. **Client-spoofed createdAt timestamp**: Create `MaterialLot` with a client-supplied past timestamp instead of `request.time`.
11. **Immutable authorId tampering**: Update `NcrItem` attempting to change `authorId`.
12. **Terminal state bypass**: Update an `NcrItem` whose `status == 'Closed'` back to `'Open'`.
