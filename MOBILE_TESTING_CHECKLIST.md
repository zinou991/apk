# Mobile Testing Checklist - MoneyFlow Pro

## Pre-Testing Setup
- [ ] Build project: `npm run build`
- [ ] Copy to Android: `npm run cap:build`
- [ ] Install on device/emulator: `adb install app-debug.apk`
- [ ] Clear app data before first test: `adb shell pm clear com.moneyflow.app`

---

## 1. UI Responsiveness Tests

### Screen Sizes
- [ ] **Small Phone (360px)** - iPhone SE, Pixel 4a
  - [ ] All text readable without zoom
  - [ ] Buttons are tappable (44px+)
  - [ ] Bottom navigation visible
  - [ ] No horizontal scrolling

- [ ] **Medium Phone (414px)** - iPhone 12, Pixel 5
  - [ ] Layout clean and organized
  - [ ] Cards don't overflow
  - [ ] Input fields properly spaced

- [ ] **Large Phone (480px+)** - Samsung S21, Pixel 6
  - [ ] Dashboard cards layout correct
  - [ ] Spacing proportional
  - [ ] No unused whitespace

- [ ] **Tablet (600px+)** - iPad Mini, Android tablet
  - [ ] Grid layouts adjust to 3+ columns
  - [ ] Better use of screen real estate
  - [ ] Still touch-friendly

### Orientation
- [ ] **Portrait mode** - All pages responsive
- [ ] **Landscape mode** - Content doesn't exceed screen (no scrolling)
- [ ] **Orientation change** - Data persists, layout resets correctly

---

## 2. Component Testing

### Header & Navigation
- [ ] Hamburger menu ☰ is HIDDEN on mobile ✓
- [ ] Logo/Title visible and centered
- [ ] Mobile bottom navigation bar visible
  - [ ] Dashboard icon/label visible
  - [ ] Transactions icon/label visible
  - [ ] Add button (center +) works
  - [ ] Wallets icon/label visible
  - [ ] More menu (⋮) visible
- [ ] No overflow or overlapping elements

### Bottom Navigation
- [ ] All 5 buttons visible (Dashboard, Transactions, Add, Wallets, More)
- [ ] Center Add button raised above bar
- [ ] Icons are clear
- [ ] Tap zones don't overlap
- [ ] Active state highlighted correctly
- [ ] Each tap navigates correctly

### Main Content Area
- [ ] Dashboard displays all cards
- [ ] Cards are readable on small screens
- [ ] Charts/sparklines fit properly
- [ ] Recent transactions list scrolls smoothly

### Buttons
- [ ] All buttons are 44px+ minimum height ✓
- [ ] Button text readable
- [ ] Hover/active states visible
- [ ] No double-tap zoom needed
- [ ] Touch areas don't overlap

### Input Fields
- [ ] 44px+ minimum height ✓
- [ ] Easy to tap/focus
- [ ] Mobile keyboard appears correctly
- [ ] Can type without zooming
- [ ] Auto-fill works (card data, etc.)

### Forms
- [ ] Transaction form buttons arranged vertically on mobile
- [ ] Category picker is swipeable
- [ ] Date picker works on mobile
- [ ] Select dropdowns are touch-friendly
- [ ] Form submission works

---

## 3. Navigation & Routing Tests

### Page Navigation
- [ ] Dashboard → loads correctly
- [ ] Transactions → loads correctly
- [ ] Categories → loads correctly
- [ ] Wallets → loads correctly
- [ ] Bills → loads correctly
- [ ] Settings → loads correctly
- [ ] Analytics → loads correctly
- [ ] Goals → loads correctly
- [ ] Budgets → loads correctly

### Bottom Menu (More) Tests
- [ ] More button opens dropdown ✓
- [ ] Dropdown positioned above
- [ ] All 6 menu items visible
- [ ] Each item navigates to correct page
- [ ] Menu closes on selection
- [ ] Menu closes on route change

### Back Navigation
- [ ] Back button works on Android
- [ ] Navigation stack maintained
- [ ] No data loss on back

---

## 4. Key Feature Tests

### Dashboard
- [ ] Total balance displays correctly
- [ ] Monthly income shows correct total
- [ ] Monthly expenses shows correct total
- [ ] Wallet count is accurate
- [ ] Recent activity list shows latest transactions
- [ ] Quick action buttons: Add, Bills, Wallets work
- [ ] Sparkline chart displays correctly

### Transactions
- [ ] All transactions load
- [ ] Search functionality works
- [ ] Tap transaction → shows Edit/Delete buttons
- [ ] Edit button → opens form with prefilled data
- [ ] Delete button → shows confirmation
- [ ] New transaction adds to list
- [ ] Undo snackbar appears
- [ ] Infinite scroll loads more transactions
- [ ] Date grouping (Today/Yesterday/dates) works

### Settings
- [ ] Theme selector works (all 6 themes)
- [ ] Theme changes apply immediately
- [ ] Currency selector has all options
- [ ] Currency change updates all amounts
- [ ] Data export works (can download file)
- [ ] Data import works (can select file)
- [ ] Reset data shows confirmation dialogs
- [ ] Reminders section displays

### Reminders (NEW FEATURE)
- [ ] Settings → Reminders tab visible
- [ ] Quick preset reminders clickable
- [ ] Custom reminder form fills correctly
- [ ] Time picker works
- [ ] Frequency selector works
- [ ] Save reminder works
- [ ] Reminder appears in list
- [ ] Toggle reminder on/off works
- [ ] Delete reminder works
- [ ] Custom reminders with:
  - [ ] Daily frequency
  - [ ] Weekly frequency + day selection
  - [ ] Monthly frequency + date selection

---

## 5. Notification Tests (NEW FEATURE)

### Notification Permission
- [ ] App prompts for notification permission ✓
- [ ] Permission grant works
- [ ] Permission deny is handled gracefully

### Notification Delivery
- [ ] Create daily reminder at 9:00 AM
- [ ] Wait for notification (if within 5 min, force test)
- [ ] Notification appears in notification center
- [ ] Notification has app icon
- [ ] Notification title is correct
- [ ] Notification body is correct
- [ ] Tap notification → opens app

### Test Each Reminder Type
- [ ] **Daily**: Set for next hour, verify triggers
- [ ] **Weekly**: Select multiple days, verify
- [ ] **Monthly**: Set for specific date, verify
- [ ] **Custom**: One-time reminder works

### Notification Triggering
- [ ] Keep app running → notification appears at scheduled time
- [ ] Close app → notification still appears
- [ ] Restart app → notifications still scheduled
- [ ] Multiple reminders → all trigger at correct times

---

## 6. Data Management Tests

### Add Transaction
- [ ] Can add income transaction
- [ ] Can add expense transaction
- [ ] Amount field accepts decimals
- [ ] Category selector works
- [ ] Date picker works
- [ ] Wallet selector works
- [ ] Description field optional
- [ ] Transaction appears in list immediately
- [ ] Totals update immediately

### Edit Transaction
- [ ] Tap transaction → Edit button appears
- [ ] Edit form opens with existing data
- [ ] All fields editable
- [ ] Changes save correctly
- [ ] List updates without reload

### Delete Transaction
- [ ] Delete shows confirmation
- [ ] Confirm delete works
- [ ] Undo appears
- [ ] Undo restores transaction
- [ ] Multiple quick deletes work

### Search
- [ ] Search by category name
- [ ] Search by description
- [ ] Search is case-insensitive
- [ ] Clear search shows all
- [ ] Search works across all transactions

---

## 7. Offline & Performance Tests

### Data Persistence
- [ ] Add transaction
- [ ] Force-close app
- [ ] Reopen app → transaction still there ✓
- [ ] Works without internet connection ✓

### Loading Performance
- [ ] Dashboard loads < 2 seconds
- [ ] Transactions page loads < 2 seconds
- [ ] Page transitions are smooth
- [ ] Scrolling is smooth (60fps)
- [ ] No stuttering or lag

### Memory & Battery
- [ ] App doesn't heat device noticeably
- [ ] No significant battery drain (< 2% per hour idle)
- [ ] App doesn't crash after 5min+ use
- [ ] Long lists scroll smoothly

---

## 8. Touch & Keyboard Tests

### Touch Interactions
- [ ] All buttons tappable (44px target zone)
- [ ] No "fat finger" errors
- [ ] Long-press doesn't zoom
- [ ] Double-tap doesn't zoom
- [ ] Pinch zoom works (if enabled)
- [ ] Swipe navigation works

### Mobile Keyboard
- [ ] Text input → keyboard appears
- [ ] Keyboard properly covers input (doesn't hide it)
- [ ] Return/Done key closes keyboard
- [ ] Number input → number keyboard appears
- [ ] Date input → date picker appears
- [ ] All keyboard types appropriate

### Input Validation
- [ ] Amount field rejects invalid input
- [ ] Date validation works
- [ ] Required fields enforced
- [ ] Error messages appear
- [ ] Error messages dismissible

---

## 9. Device-Specific Tests

### Small Phone (360px)
- [ ] No horizontal scrolling
- [ ] All text readable
- [ ] All buttons accessible

### Large Phone (480px+)
- [ ] Use of space is optimal
- [ ] Not too much wasted space
- [ ] Content properly scaled

### Tablet (600px+)
- [ ] Multi-column layouts used
- [ ] Master-detail view if applicable
- [ ] Proper split-screen layout

### Different Android Versions
- [ ] Android 11 (API 30)
- [ ] Android 12 (API 31)
- [ ] Android 13 (API 32)
- [ ] Android 14 (API 33+)

### Different Browsers (if PWA tested)
- [ ] Chrome Android
- [ ] Firefox Android
- [ ] Samsung Internet
- [ ] Edge Mobile

---

## 10. Accessibility Tests

### Touch Targets
- [ ] All interactive elements 44px+ ✓
- [ ] Elements not overlapping
- [ ] Proper spacing between buttons

### Readability
- [ ] Text has sufficient contrast
- [ ] Font sizes adequate (min 12px body text)
- [ ] Color not sole indicator of state
- [ ] Error messages clear

### Keyboard Navigation
- [ ] Tab navigation works
- [ ] Focus indicators visible
- [ ] Can access all features via keyboard

### Screen Reader (if available)
- [ ] Labels are descriptive
- [ ] Icons have alt text
- [ ] Form labels associated with inputs

---

## 11. Edge Cases & Error Handling

### Error States
- [ ] Add transaction with 0 amount → shows error
- [ ] Delete → shows confirmation (prevents accidental delete)
- [ ] Network error → handled gracefully
- [ ] Fetch failure → shows retry option

### Empty States
- [ ] Empty transactions list shows message
- [ ] Empty wallets list shows message
- [ ] Empty categories list shows message

### Boundary Cases
- [ ] Large numbers display correctly (millions)
- [ ] Very long descriptions truncate/wrap
- [ ] Many transactions load without freezing
- [ ] Rapid clicks don't cause errors
- [ ] Very quick navigation doesn't break

### Low Resources
- [ ] Works on low-memory device
- [ ] Doesn't slow down other apps
- [ ] Can close app and reopen others

---

## 12. Final Checks

Before declaring ready for release:

- [ ] All critical features working
- [ ] No crashes on normal usage
- [ ] Notifications functional
- [ ] Responsive on all tested sizes
- [ ] Offline functionality works
- [ ] Data persists correctly
- [ ] Performance acceptable
- [ ] No console errors
- [ ] No memory leaks
- [ ] APK signature valid
- [ ] App stores/launches correctly
- [ ] Permissions requested properly
- [ ] Terms/Privacy compliant

---

## Test Environment Details
- **Testing Date**: _______________
- **Device Model**: _______________
- **Android Version**: _______________
- **App Version**: 2.0.5
- **Tester Name**: _______________
- **Notes**: _______________

---

## Known Limitations / Workarounds
(To be filled in after testing)

