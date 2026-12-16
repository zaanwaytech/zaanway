# FIXVIL — MANUAL TESTING CHECKLIST

Follow this ordered sequence using **your own authorised test numbers** (never real customer numbers).

| # | Test Case | Action | Expected Result | Where to Verify | Failure Indicator | Requires Live Meta? |
| :- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Email/password registration | Sign up with new email & password on `/signup` | User + Business created; redirected to `/onboarding` | MongoDB `users`, `businesses` | Auto-login without signup or duplicate Business | No (Local/Prod) |
| 2 | Google registration | Click Continue with Google with a new Google account | User created; redirected to `/onboarding` | `/onboarding`, MongoDB `users` | Redirected to `/dashboard` without Business | No (Needs Google OAuth) |
| 3 | Google login | Log in with existing Google account | Redirected directly to `/dashboard` | `/dashboard` | Redirected to `/onboarding` or wrong Business | No |
| 4 | Logout & re-login | Click Logout, then sign in with a different account | Session cleared; second account sees only its own Business | `/dashboard` | Stale Business name/data from previous account | No |
| 5 | Dashboard routing | Open `/dashboard` in incognito without logging in | Redirected to `/login` | Browser URL | Dashboard renders or `localStorage` bypasses auth | No |
| 6 | Standard WhatsApp connection | Select **New Dedicated API Number** in `/onboarding` and complete Meta Embedded Signup | `connectionType: STANDARD_CLOUD_API`, `onboardingStatus: completed` | MongoDB `businesses`, `/dashboard` | Marked connected if popup closed/cancelled | **Yes** |
| 7 | Coexistence connection | Select **Existing WhatsApp Business App** in `/onboarding` and complete Meta Embedded Signup | `connectionType: WHATSAPP_BUSINESS_APP_COEXISTENCE`, `coexistenceStatus: active`, phone app stays logged in | MongoDB `businesses`, WhatsApp Business App | Phone app logged out or `/register` called | **Yes** |
| 8 | Incoming WhatsApp message | Send `"Hi"` from a test phone to the connected number | Webhook receives message; Conversation created/updated | `/dashboard/inbox`, `conversations` | 401 signature error or no message saved | **Yes** |
| 9 | Automated reply | Send `"Hi"` to trigger published flow | Customer receives automated reply; `messagesSentCount` increments by 1 | Test phone, `businesses.messagesSentCount` | No reply or quota not incremented | **Yes** |
| 10 | Business App outgoing echo | Send a message directly from the WhatsApp Business mobile app | Stored in `/dashboard/inbox` as outgoing; **no** bot reply; quota **not** incremented | `/dashboard/inbox`, `businesses.messagesSentCount` | Bot replies to your own echo or quota increments | **Yes** |
| 11 | History & contact sync | Approve history/contact sync during Coexistence onboarding | `syncStatus.history` / `contacts` updates; no automated replies sent | MongoDB `businesses`, `contacts`, `conversations` | Bot sends replies to historical messages | **Yes** |
| 12 | Clinic booking flow | Walk through Clinic flow (Doctor → Date → Time → Details → Confirm) | Booking saved in MongoDB; confirmation sent | `bookings`, test phone | Duplicate booking or broken step | **Yes** |
| 13 | Turf booking flow | Walk through Turf flow (Pitch → Date → Time → Confirm) | Booking saved in MongoDB; confirmation sent | `bookings`, test phone | Duplicate booking or broken step | **Yes** |
| 14 | Ecommerce product & order flow | Walk through Ecommerce flow (Category → Product → Qty → Confirm) | Order saved in MongoDB; confirmation sent | `orders`, test phone | Wrong price or duplicate order | **Yes** |
| 15 | Manual inbox reply | Reply to a customer from `/dashboard/inbox` | Customer receives message; Safety Gate logs `allowed` | Test phone, `safetyauditlogs` | Message fails or bypasses Safety Gate | **Yes** |
| 16 | Image sending | Trigger a flow step with an image | Customer receives image; Safety Gate logs `allowed` | Test phone, `safetyauditlogs` | Image fails or bypasses Safety Gate | **Yes** |
| 17 | Buttons and lists | Trigger flow steps with interactive buttons and list menus | Customer receives buttons/list; Safety Gate logs `allowed` | Test phone, `safetyauditlogs` | Interactive message fails | **Yes** |
| 18 | Appointment reminders | Call `/api/cron/reminders` with `Authorization: Bearer <CRON_SECRET>` | Reminder sent once; `reminderSent: true`; scoped to booking's Business | `bookings`, test phone | Duplicate reminder or wrong Business address | **Yes** (or mocked) |
| 19 | STOP / UNSUBSCRIBE | Send `"STOP"` from test phone | `Contact.optedOut = true`; subsequent sends blocked | `contacts`, `safetyauditlogs` | Bot replies after STOP | **Yes** |
| 20 | Sending pause | Set `sendingPaused: true` on Business in MongoDB and try sending | Send blocked with pause reason; incoming webhooks still work | `safetyauditlogs`, API response | Message still sends | No (Local/Prod) |
| 21 | Message quota | Set `messagesSentCount: 2500` on Business and try sending | Send blocked with quota exhausted error | API response | Message 2,501 sends | No (Local/Prod) |
| 22 | Two-tenant isolation | Log in as Customer A and request Customer B's `businessId` | 401/403/empty; Customer A never sees Customer B's data | API responses | Customer B's data returned | No |
