# @cptn-fizzbin/dialog-ctrl

Promise-based dialog controllers for React. A dialog is declared where it is used, so it inherits that spot's React
context, and its opener awaits the result: `const confirmed = await ctrl.open()`.

The package is headless: it manages open state, results, remounting and browser-back handling, and leaves the dialog
UI (MUI, Radix, plain HTML) to the caller.

The app-facing guide, with examples, is `docs/ui/dialog.md` in the repository.
