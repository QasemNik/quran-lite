# Quran Lite — Project Instructions

## 1. Project Overview

Quran Lite is a multi-platform Quran project consisting of two independent applications:

- **Desktop:** An offline-first Quran reader built with Electron, React, TypeScript, and Vite.
- **Web:** A mobile-first Quran website built with Next.js, React, and TypeScript.

The applications have different interfaces, features, data requirements, and deployment targets. They must remain independently buildable and deployable.

## 2. Architecture Principles

- Keep Desktop and Web applications independent.
- Do not import application-specific code directly from one application into another.
- Share only genuinely reusable business logic and data structures through `shared/`.
- Do not place Web-specific features in the shared core.
- Do not introduce unnecessary abstractions, dependencies, or architectural complexity.
- Keep application-specific UI, state management, and platform integrations separate.

## Multi-Platform Architecture

- Design the repository to support independent Desktop, Web, and future Mobile applications.
- Keep each application independently buildable, testable, and deployable.
- Keep shared business logic and data structures platform-independent.
- Do not introduce platform-specific APIs into shared packages.
- Do not assume that UI components are reusable across React DOM and React Native.
- Keep platform-specific storage, navigation, audio, filesystem, and native integrations inside their respective applications or platform adapters.
- Prefer Expo and React Native for future mobile development, subject to compatibility evaluation.
- Do not create the mobile application or install mobile dependencies until explicitly requested.
- Ensure architectural decisions do not unnecessarily prevent future Android and iOS support.

## 3. Desktop Application

- Preserve existing Desktop functionality and behavior unless explicitly requested otherwise.
- Maintain Electron security practices.
- Preserve offline functionality.
- Avoid introducing unnecessary network dependencies.
- Do not break existing Windows packaging, releases, or update mechanisms.
- Test Desktop-specific changes independently.

## 4. Web Application

- Use Next.js App Router.
- Design mobile-first and support responsive layouts.
- Keep Web-specific features and components inside `apps/web`.
- Separate browser-side and server-side code.
- Do not introduce a backend dependency unless the feature requires one.
- Keep deployment independent from Desktop.

## 5. Shared Quran Core

The shared core may contain reusable functionality such as:

- Quran data types and structures
- Surah and ayah references
- Text normalization
- Reusable Quran search logic
- Framework-independent Quran utilities

The shared core must not depend on Electron, Next.js, React UI components, browser storage, or application-specific APIs.

## 6. Quran Data Integrity

- Preserve the integrity of Quranic text.
- Use documented and verifiable data sources.
- Respect the original licensing terms of datasets and fonts.
- Never silently modify Quranic text to fix display or search problems.
- Keep source data, normalization, and presentation logic separate.

## 7. Development Rules

- Use TypeScript consistently.
- Prefer small, maintainable modules.
- Avoid duplicating existing functionality without a clear reason.
- Add or update tests for behavior changes.
- Run relevant tests and builds before considering a task complete.
- Do not remove existing features without explicit approval.
- Explain architectural changes and their impact before making large structural modifications.

## 8. Migration Rules

- Do not move or restructure the existing Desktop application all at once.
- Introduce the Web application incrementally.
- Extract shared functionality only after identifying and testing its boundaries.
- Preserve existing Desktop behavior throughout migration.
- Update architecture documentation when structural decisions change.

## 9. Dependencies, Compatibility, and Package Management

- Use actively maintained, stable, and secure versions of dependencies.
- Prefer the latest stable versions that are compatible with the project's existing technology stack.
- **Compatibility must always be verified before installing, updating, replacing, or removing any dependency.**
- Check compatibility with the project's framework versions, runtime, build tools, TypeScript version, operating systems, and other installed packages.
- Never upgrade a package solely because a newer version is available. Check for compatibility first and then use the highest version if it was.
- Never intentionally introduce outdated, deprecated, abandoned, or known-vulnerable packages.
- Do not install packages with known unresolved security vulnerabilities.
- Before adding a dependency, evaluate whether existing dependencies or native platform APIs can provide the required functionality.
- Check package maintenance status, release history, security advisories, compatibility, and license before introducing new dependencies.
- Avoid unnecessary dependencies and duplicate packages that provide overlapping functionality.
- Do not use prerelease, beta, alpha, or release-candidate versions in production unless explicitly approved.
- Keep dependency versions and lockfiles consistent.
- Review and resolve dependency security warnings whenever practical.
- Before major dependency upgrades, review official migration guides, breaking changes, peer dependencies, and compatibility requirements.
- After dependency changes, run relevant tests, type checks, linting, and production builds.
- Do not remove or replace a dependency until its usage and potential indirect dependencies have been verified.

## 10. Clean Code, Component Architecture, and Code Cleanup

- Follow Clean Code principles and established software engineering practices.
- Write readable, maintainable, reusable, and well-structured code.
- Follow the Single Responsibility Principle (SRP).
- Keep components focused on a single responsibility.
- Prefer small, modular, reusable components over large monolithic components.
- Avoid components exceeding approximately 300 - 400 lines whenever practical. Treat this as a guideline, not an absolute limit.
- When a component becomes too large, consider extracting reusable UI elements, hooks, utilities, or business logic into separate modules.
- Avoid unnecessary code duplication, deeply nested conditionals, and overly complex functions.
- Use meaningful and consistent names for variables, functions, components, and files.
- Keep business logic separate from presentation and platform-specific code.
- Do not introduce abstractions that add complexity without providing a clear benefit.
- Comments should explain complex decisions and non-obvious behavior, not repeat 
what the code already expresses.

### Reusable Components and Code
- Design components, hooks, utilities, and modules to be reusable whenever there is a genuine need for reuse.
- Before creating a new component or utility, check whether an existing implementation can be reused or extended.
- Avoid duplicating UI elements, business logic, validation rules, and common functionality across the project.
- Extract repeated patterns into shared components, hooks, or utilities when doing so improves maintainability.
- Design components with clear responsibilities, well-defined props, and minimal dependencies.
- Avoid tightly coupling reusable components to a specific page, feature, or application.
- Keep shared components configurable through appropriate props rather than duplicating them for slightly different use cases.
- Place reusable code at the appropriate scope: feature-level, application-level, or shared-package level.
- Do not force reuse when two implementations have genuinely different responsibilities or requirements.
- Ensure that changes to shared components do not unintentionally break other parts of the application.

### Continuous Unused Code Cleanup

- **During every development task, inspect the affected code and related modules for unused or obsolete code.**
- Identify and remove code that is confirmed to be unnecessary, including:
  - Unused components and UI elements.
  - Unused functions, methods, hooks, and utilities.
  - Unused variables, imports, constants, and types.
  - Unused state variables, state setters, and obsolete state management logic.
  - Unused dependencies and packages.
  - Obsolete files, styles, assets, and configuration.
  - Duplicate implementations and abandoned code paths.
- Before removing anything, verify that it is not used through dynamic imports, reflection, routing, configuration, generated code, external integrations, or platform-specific entry points.
- Do not retain confirmed dead code merely because it existed before the current task.
- Remove obsolete code when it is safe to do so, even if removing it is not the primary purpose of the task.
- Do not delete code merely because its usage is not immediately obvious. Investigate first.
- Do not remove functionality, user data, compatibility requirements, or potentially intentional extension points without sufficient evidence.
- After cleanup, run relevant tests, type checks, linting, and builds to detect regressions.
- **Report every meaningful cleanup in the final task summary**, including what was removed and why.
- If potentially unused code cannot be safely removed, report its location, why its usage is uncertain, and what further verification is needed.

## 11. Modern and Non-Deprecated APIs

- Prefer modern, officially supported APIs and recommended development patterns.
- Never intentionally introduce deprecated functions, methods, interfaces, components, or configuration options.
- Check official documentation before adopting unfamiliar APIs.
- Replace deprecated APIs with supported alternatives when modifying existing code, provided compatibility is preserved.
- Do not suppress TypeScript errors, compiler warnings, or lint warnings merely to hide problems.
- Avoid `any` and unsafe type assertions unless there is a documented and justified reason.
- Do not use obsolete syntax, abandoned libraries, or unsupported framework patterns.

## 12. Unicode, Internationalization, and Text Integrity

- Preserve UTF-8 encoding across source files, JSON, databases, and text resources.
- Never introduce corrupted, incorrectly encoded, or garbled multilingual text.
- Pay particular attention to Arabic, Persian, and other right-to-left (RTL) languages.
- Verify that Arabic and Persian characters, diacritics, combining marks, and Quranic Unicode characters are preserved correctly.
- Never replace unknown or unsupported characters with question marks (`????`) or other placeholder characters.
- Avoid unsafe string transformations that may alter Arabic or Persian text.
- Use Unicode-aware text processing and normalization where appropriate.
- Preserve the distinction between Quranic source text and normalized search representations.
- Verify that source files and generated resources do not contain mojibake or unintended replacement characters (`�`).
- Test multilingual text rendering, copying, searching, and storage whenever relevant.
- Ensure that RTL directionality, punctuation, numerals, and mixed Arabic/Latin text are handled correctly.
- Do not modify Quranic text, diacritics, or orthography without an explicit and verified requirement.

## 13. Code Quality Verification

- Run relevant formatters, linters, TypeScript checks, tests, and production builds after significant changes.
- Resolve newly introduced errors and warnings before considering a task complete.
- Review changes for unnecessary complexity, duplicated code, security risks, and regressions.
- Verify that existing application functionality remains intact.
- Report any checks that could not be executed and explain why.
- Include a concise summary of modified files, removed unused code, dependency changes, tests performed, and any remaining issues in the final report.


## 14. Code Comments and Documentation

- Write clear, meaningful, and technically accurate comments wherever they improve code understanding.
- Explain why complex logic, algorithms, business rules, security decisions, and non-obvious implementations exist.
- Add JSDoc or TSDoc documentation to public APIs, reusable utilities, exported modules, and complex functions when appropriate.
- Keep comments concise and avoid comments that merely repeat the code.
- Update or remove outdated and misleading comments whenever the implementation changes.
- Use English for source-code comments and technical API documentation unless localization is explicitly required.
- Do not use comments as a substitute for readable code, meaningful naming, or proper architecture.

## 15. Git Commit and Push Restrictions

- All Git commit messages must be written in English.
- Follow the Conventional Commits format whenever practical.

  Examples:
  - `feat(web): add advanced Quran search`
  - `fix(desktop): preserve Arabic diacritics`
  - `refactor(core): extract text normalization`
  - `docs: update project architecture`
  - `test(search): add Arabic normalization tests`

- Use concise, descriptive commit messages in the imperative mood.
- Prefer commit subject lines shorter than 72 characters.
- Never use vague messages such as `update`, `changes`, or `fix stuff`.
- Do not create Git commits automatically.
- Do not execute `git commit`, `git push`, or any equivalent operation that publishes or records changes in the repository unless the user explicitly requests that specific action.
- Do not automatically push changes to GitHub or any other remote repository.
- Do not amend, rebase, reset, force-push, or rewrite existing Git history without explicit authorization.
- You may inspect Git status, review diffs, and prepare suggested commit messages without creating commits.
- When requested to commit, verify the intended changes and use an English commit message.

## 16. Mandatory Markdown Documentation Updates

- **Whenever any change is made to the repository, review the relevant Markdown (`.md`) documentation and update it when necessary.**
- Documentation review is mandatory for every development task, including code changes, component changes, dependency updates, configuration changes, refactoring, bug fixes, and feature additions.
- Keep `README.md`, `AGENTS.md`, architecture documents, development guides, and other relevant Markdown files consistent with the actual implementation.
- Update documentation whenever the repository structure, functionality, dependencies, configuration, installation, build process, testing, or deployment instructions change.
- Update existing documentation rather than creating duplicate documents covering the same subject.
- Do not make unnecessary documentation changes when existing documentation is already accurate.
- Never describe planned or incomplete functionality as implemented.
- Clearly distinguish implemented features, planned features, and known limitations.
- Verify file paths, commands, examples, and references before documenting them.
- Review Markdown formatting and links after making documentation changes.
- Include the Markdown files reviewed and updated (or explain why no update was necessary) in the final task report.

## 17. Multi-Model and Multi-Agent Consistency

- Follow the existing architecture and coding standards,
  regardless of the active AI model or coding agent.
- Review project documentation, current changes, and
  existing implementations before modifying code.
- Preserve previous architectural decisions unless
  explicitly authorized to change them.
- Do not rewrite working code solely because another
  model prefers a different implementation.
- Reuse existing components, utilities, and services.
- Preserve unfinished work and document pending tasks
  before handing them over to another agent.
- Never run concurrent modifications on the same files
  without explicit coordination.
- Run relevant tests, lint, and type checks after changes.
- Protect Quranic text integrity and Unicode characters.
- Never commit or push changes without explicit approval.