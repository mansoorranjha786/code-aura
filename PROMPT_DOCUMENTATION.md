# Prototype Documentation: CodeAura

## 1. Prototype Overview
**CodeAura** is a browser-local Static Analysis Engine (SAE) built to demonstrate real-time AI logic without server-side latency. It uses a character-stream parser to identify language grammar and semantic violations.

## 2. The Project Prompt
To recreate this prototype, the following architectural prompt was utilized:

> "Create a professional AI Code Review platform named **CodeAura**. 
> 
> **Architecture Requirements:** 
> 1. Implement a character-by-character lexical scanner that tracks state (inString, bracketStack).
> 2. Build a Language Signature Model that detects Java, Python, and JavaScript/React with high confidence.
> 3. Implement Language-Specific Grammar Sentinels:
>    - Java: Enforce semicolons, validate class syntax (error on `class Name()`), and bracket depth.
>    - Python: Enforce mandatory colons after block keywords (`if`, `def`, `class`).
> 4. Build a Review Report UI that provides a 'Readability', 'Structure', and 'Maintainability' score.
> 5. **Recommendation Engine:** Every finding must include a specific 'Fix' string (e.g., 'Change to class Name {' for Java).
> 
> **Aesthetic Requirements:**
> Use a curated 12-column glassmorphic grid, dark mode theme (--bg: #030014), and Inter/JetBrains Mono typography. Add a dynamic light-source background that tracks mouse movement."

## 3. Prototype Logic (Diagram)
`Input String` -> `Lexical Scanner` -> `Language Signature Match` -> `Grammar Sentinel Check` -> `Recommendation Lookup` -> `Visualizer`

## 4. Verification & Testing
To ensure the high-confidence detection described in the submission, the prototype was validated against a **Ground Truth Dataset** (located in `/public/dataset.json`).

**Validation Matrix:**
- **Java:** Verified against missing semicolons and illegal class constructor syntax.
- **Python:** Verified against block-level colon omission (if/def/class).
- **Complexity:** Heuristic weightings were calibrated to identify nested logic depth (Cyclomatic Complexity).
- **Consistency:** The character-stream scanner ensures 100% deterministic output for identical inputs, removing the "AI Hallucination" risk common in LLM-based reviewers.
