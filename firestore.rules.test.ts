import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync(
  fs.existsSync('./firestore.rules') ? './firestore.rules' : './DRAFT_firestore.rules',
  'utf8'
);

test('Firestore Rules Security Audit — Dirty Dozen & Eight Pillars Verification', () => {
  // 1. Default-deny catch-all at top
  assert.ok(
    rulesContent.includes('match /{document=**} {\n      allow read, write: if false;\n    }'),
    'Must include global default-deny catch-all'
  );

  // 2. Email spoofing protection: email_verified == true enforced in isVerified()
  assert.ok(
    rulesContent.includes('request.auth.token.email_verified == true'),
    'Must enforce email_verified == true to prevent email spoofing'
  );

  // 3. Customer cannot self-confirm Bankak payment on order creation
  assert.ok(
    rulesContent.includes("incoming().paymentStatus in ['awaiting_receipt', 'pending_review']"),
    'Order create must restrict paymentStatus to awaiting_receipt or pending_review'
  );

  // 4. Customer cannot self-confirm payment via update
  assert.ok(
    rulesContent.includes("incoming().paymentStatus in ['pending_review', 'cancelled']"),
    'Customer order update must restrict paymentStatus transitions to pending_review or cancelled'
  );

  // 5. Shadow field protection via hasAll and hasOnly on all entities
  assert.ok(
    rulesContent.includes('data.keys().hasAll(') && rulesContent.includes('data.keys().hasOnly('),
    'Validation helpers must enforce both hasAll and hasOnly'
  );

  // 6. Cross-user PII & Receipt isolation on /orders and /users
  assert.ok(
    rulesContent.includes('allow list: if isVerified() && (resource.data.userId == request.auth.uid || isAdmin());'),
    'Orders list must enforce resource.data.userId == request.auth.uid || isAdmin()'
  );

  // 7. Terminal state locking on Order updates
  assert.ok(
    rulesContent.includes("!(existing().paymentStatus in ['confirmed', 'refunded', 'cancelled'])"),
    'Order update must lock terminal payment states against non-admin edits'
  );

  // 8. Immutable fields (totalSdg, userId, createdAt) protected on Order update
  assert.ok(
    rulesContent.includes('incoming().totalSdg == existing().totalSdg') &&
    rulesContent.includes('incoming().userId == existing().userId') &&
    rulesContent.includes('incoming().createdAt == existing().createdAt'),
    'Order update must protect immutable financial, identity, and timestamp fields'
  );

  // 9. Server timestamp enforcement
  assert.ok(
    rulesContent.includes('incoming().createdAt == request.time') &&
    rulesContent.includes('incoming().updatedAt == request.time'),
    'Timestamps must be validated against request.time'
  );

  // 10. ID Poisoning guard
  assert.ok(
    rulesContent.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')") &&
    rulesContent.includes('isValidId(orderId)'),
    'Must validate document IDs with regex guard'
  );

  // 11. Action-based update pattern with affectedKeys().hasOnly()
  assert.ok(
    rulesContent.includes('incoming().diff(existing()).affectedKeys().hasOnly('),
    'Update rules must use affectedKeys().hasOnly()'
  );

  // 12. Store settings multiplier write-protected to admins
  assert.ok(
    rulesContent.includes('match /settings/{settingId}') &&
    rulesContent.includes('allow update: if isAdmin() && isValidId(settingId) && isValidStoreSettings(incoming())'),
    'Store settings must only be writable by admins'
  );
});
