# Contributing to QueueLess

Thank you for contributing to **QueueLess – Smart Appointment & Queue Management System**!

## Workflow
1. Fork or branch from `main` using a descriptive name:
   - `feat/<short-name>` for new features
   - `fix/<short-name>` for bug fixes
   - `docs/<short-name>` for documentation updates
2. Keep commits small, focused, and written using conventional prefixes (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`).
3. Verify JavaScript syntax before committing:
   ```powershell
   node --check js/data.js
   node --check js/store.js
   node --check js/api-adapter.js
   ```
4. Test live cross-tab sync across `customer.html`, `provider.html`, and `display.html`.
5. Open a pull request describing what changed and how it was tested.
