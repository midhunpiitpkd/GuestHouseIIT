# Recent changes - the last round, and only the last round

This file is **replaced** every round, not appended to. The round before this
one is written up in [01-background.md](01-background.md) and
[02-decisions.md](02-decisions.md).

## Round of 4 December 2026 - QR code fix, self-cancellation mail, document attachments

Three changes this round:

### 1. QR code fix (`lib/qr.ts`)

The TOTP enrolment QR code was not scanning in Google Authenticator. Three bugs
in the minimal QR code generator:

- **RS encoding coefficient order**: the LFSR XOR'd ascending-order generator
  coefficients with descending-order result positions. Fixed by reversing the
  index to `gen[ecCount - 1 - j]`.
- **Data placement direction**: the first column pair went top-to-bottom instead
  of bottom-to-top per ISO 18004. Fixed by inverting the `isUpward` boolean.
- **Format info second copy**: had 14 positions instead of 15, missing bit 7 at
  `(8, n-8)`. Added the missing position and changed the loop bound to 15.

Three new structural tests added in `tests/qr.test.ts`: finder patterns, dark
module placement, module count.

### 2. Self-cancellation mail (`booking.cancellation_requested.requester`)

When a requester cancels their own booking, they now receive a confirmation
email. Previously only the manager was notified.

- New `MailEventKey`: `booking.cancellation_requested.requester`
- New template: `cancellationRequestedToRequester()` in `lib/mail/templates.ts`
- Updated `notifyCancellationRequested()` in `lib/mail/notify.ts` to queue a
  message to the requester with `requesterCopyTo` as CC
- Threaded on the booking (`MAIL_THREAD_OF`)
- Event config added in `lib/mail/template-config.ts`

### 3. Sanction document attached to reviewer mail

The uploaded sanction document (`debit_document_url`, for Special Budget
bookings) is now attached to reviewer and desk notification emails:

- Extended `MailAttachmentRef` union with `{ kind: "document"; path: string; filename: string }`
- `resolveAttachments()` in `lib/mail/dispatch.ts` reads the file from
  `.uploads/` at dispatch time and attaches it
- Document attached to: `booking.submitted.reviewer`,
  `booking.pending.reviewer`, `booking.allocated.desk`
- Helper `debitDocumentAttachments()` in `lib/mail/notify.ts` builds the ref
  from a booking's `debit_document_url`

### Verification

- `npm test` - 737 tests passed
- `npm run typecheck` - passed
- `npm run lint` - passed (two pre-existing warnings)
- `npm run build` - passed
