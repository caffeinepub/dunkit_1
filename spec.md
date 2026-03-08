# DunkiT

## Current State
Previous build attempt failed to compile. Starting fresh with a clean implementation.

## Requested Changes (Diff)

### Add
- Login page with username/password fields for two hardcoded users: Jordan (jordan@2020) and Gal (gal@2020)
- Profile settings page: change username and password, persisted in backend
- One-on-one chat interface between Jordan and Gal (each sees the other's chat automatically)
- Text messaging with emoji support
- Image and video upload/sending (HD quality via blob storage)
- Voice note recording and playback
- End-to-end encrypted message storage (client-side encryption before storing on backend)
- Auto-delete messages older than 7 days (TTL enforced on backend)
- Manual "delete all chats forever" option
- Logout button
- Cyan and white color theme, WhatsApp-style UI

### Modify
- Nothing (fresh build)

### Remove
- Nothing (fresh build)

## Implementation Plan
1. Backend canister:
   - Two user accounts stored: Jordan and Gal with hashed passwords
   - Update username/password endpoints (authenticated)
   - Send message endpoint: stores encrypted message blob with timestamp and sender ID
   - Get messages endpoint: returns all messages within 7-day window
   - Delete all messages endpoint
   - Background or on-read pruning of messages older than 7 days
   - Blob attachment references stored alongside messages (actual files via blob-storage component)

2. Frontend:
   - Login page: username + password form, error handling
   - After login: route to chat view
   - Chat view: message bubbles (sent/received), timestamp display, scroll to bottom
   - Message input bar: text input, emoji picker, image/video upload button, voice note record button, send button
   - Voice note: browser MediaRecorder API, record/stop/send, playback inline
   - Image/video preview before send
   - Settings page: change username, change password, delete all chats, logout
   - Client-side AES encryption of message content before sending to backend, decryption on receive
   - Cyan/white WhatsApp-like theme
