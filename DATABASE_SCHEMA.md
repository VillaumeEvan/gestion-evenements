# Event QR Code Database Schema

This document describes the database schema needed to store event attendance and QR codes.

## Tables

### EventAttendance Table

Stores QR code and attendance information for each user per event.

```sql
CREATE TABLE event_attendance (
  id VARCHAR(255) PRIMARY KEY,
  ticket_code VARCHAR(255) UNIQUE NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  event_id VARCHAR(255) NOT NULL,
  qr_code_data LONGBLOB, -- Base64 encoded QR code image
  status ENUM('issued', 'used', 'expired', 'cancelled') DEFAULT 'issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP NULL,
  verified_by VARCHAR(255) NULL, -- Admin/staff who verified
  verification_device_id VARCHAR(255) NULL,
  INDEX(user_id),
  INDEX(event_id),
  INDEX(ticket_code),
  UNIQUE KEY unique_attendance (user_id, event_id)
);
```

### Events Table (if not exists)

Basic event information.

```sql
CREATE TABLE events (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  date DATETIME NOT NULL,
  location VARCHAR(255),
  max_attendees INT,
  current_attendees INT DEFAULT 0,
  status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(255) NOT NULL
);
```

### Users Table (if not exists)

```sql
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Prisma Schema (Alternative)

If you're using Prisma ORM:

```prisma
model EventAttendance {
  id                    String    @id @default(cuid())
  ticketCode            String    @unique
  userId                String
  userName              String
  userEmail             String
  eventId               String
  qrCodeData            String    @db.LongText // Base64 encoded QR code
  status                String    @default("issued") // issued, used, expired, cancelled
  createdAt             DateTime  @default(now())
  expiresAt             DateTime
  usedAt                DateTime?
  verifiedBy            String?
  verificationDeviceId  String?

  event                 Event     @relation(fields: [eventId], references: [id])
  user                  User      @relation(fields: [userId], references: [id])

  @@unique([userId, eventId])
  @@index([userId])
  @@index([eventId])
  @@index([ticketCode])
}

model Event {
  id            String    @id @default(cuid())
  name          String
  description   String?
  date          DateTime
  location      String?
  maxAttendees  Int?
  currentAttendees Int @default(0)
  status        String    @default("upcoming") // upcoming, ongoing, completed, cancelled
  createdAt     DateTime  @default(now())
  createdBy     String

  attendances   EventAttendance[]
  user          User      @relation(fields: [createdBy], references: [id])

  @@index([createdBy])
}

model User {
  id        String    @id @default(cuid())
  name      String
  email     String    @unique
  verified  Boolean   @default(false)
  events    EventAttendance[]
  createdEvents Event[] @relation()
  createdAt DateTime  @default(now())
}
```

## MongoDB Schema (Alternative)

```javascript
// EventAttendance Collection
{
  _id: ObjectId,
  ticketCode: String (unique),
  userId: String,
  userName: String,
  userEmail: String,
  eventId: String,
  qrCodeData: String (Base64 encoded),
  status: String (issued|used|expired|cancelled),
  createdAt: Date,
  expiresAt: Date,
  usedAt: Date (nullable),
  verifiedBy: String (nullable),
  verificationDeviceId: String (nullable),
}
```

## Indexes Needed

- `ticketCode` - for quick QR code lookups
- `userId` - for user attendance history
- `eventId` - for event attendance tracking
- `status` - for filtering valid/used codes
- `expiresAt` - for cleanup queries
- Composite unique index on `(userId, eventId)` - one QR per user per event

## Email Template

After QR code generation, send email to user:

```html
<h1>Event Registration Confirmation</h1>
<p>Hi {{userName}},</p>
<p>Your registration for {{eventName}} has been confirmed!</p>

<img src="cid:qrcode" alt="Event QR Code" style="width: 300px; height: 300px;"/>

<p><strong>Ticket Code:</strong> {{ticketCode}}</p>
<p><strong>Event:</strong> {{eventName}}</p>
<p><strong>Date:</strong> {{eventDate}}</p>
<p><strong>Location:</strong> {{eventLocation}}</p>

<p style="color: #666; font-size: 12px;">
  Show this QR code at the event entrance for check-in.
  This ticket is valid until {{expiresAt}}.
</p>
```

## Implementation Notes

1. **QR Code Expiry**: Set to 24-48 hours after event ends for late check-ins
2. **Status Tracking**: Track whether QR was used for attendance verification
3. **Duplicate Prevention**: Use unique constraint on (userId, eventId)
4. **Cleanup**: Regularly archive/delete expired records
5. **Verification**: When scanning, mark as "used" and record timestamp + device
