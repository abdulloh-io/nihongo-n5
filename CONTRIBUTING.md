# Contributing

Thanks for helping improve Nihongo N5.

## Before opening a pull request

1. Keep the app dependency-free and offline-capable unless there is a strong, documented reason not to.
2. Run `node tests/validate-course.js` after editing course content.
3. Test the affected page in a current Chromium-based browser and Firefox, in all three interface languages.
4. Keep exercise IDs unique, verify answer keys and audio paths, and include typed/reading/listening practice where it fits.
5. Write original examples and explanations. Do not commit scans or reproduce textbook exercises, dialogues, or audio. Describe curriculum references accurately and keep the independence disclaimer.
6. Preserve the existing licenses and third-party attribution. See `CONTENT-LICENSE` and `THIRD-PARTY-NOTICES.md`.

## Code style

Use plain JavaScript with small functions, explicit data fields, and no runtime package dependencies. Avoid minifying source files. Prefer readable, localized content and meaningful test IDs.
