# CodeAura Project Submission

### **1. Prototype Logic & Prompt Strategy**
The CodeAura prototype was built using a **"Semantic Sentinel"** logic framework. The core instruction focused on creating a browser-side analysis engine capable of:
*   **Language Signatures:** Identifying 6+ programming languages (Java, Python, JS, C++, SQL, HTML/CSS) via regex-based syntax profiling.
*   **Grammar Sentinels:** A character-by-character lexical scanner that tracks string literals and bracket depth to detect critical syntax errors.
*   **Actionable Insights:** Mapping every warning to a specific code-correction recommendation using a lookup table of semantic violations (e.g., terminal semicolons in Java vs. block colons in Python).

### **2. Dataset Information**
*   **Logic Model:** CodeAura uses a **Heuristic Logic Engine** rather than a pre-trained LLM for core processing. This ensures 100% privacy and real-time performance.
*   **Public Dataset Link:** [View CodeAura Validation Dataset](https://code-aura-example.vercel.app/dataset.json) (Note: Replace with your actual deployment link)
*   **Validation Suite:** Included in the `/public/dataset.json` file, featuring edge cases for Java, Python, and React grammar.

### **3. 100-Word Summary**
**CodeAura** is a premium AI-powered code review platform designed to elevate software quality through real-time semantic analysis. Unlike traditional linters, CodeAura employs a multi-phase "Semantic Precision" engine that identifies programming languages, validates syntax grammar (e.g., terminal semicolons, block colons), and calculates cyclomatic complexity. Our approach focuses on **Actionable Insights**, providing users with specific code recommendations for every detected issue. Built with a high-performance React frontend and a glassmorphic aesthetic, CodeAura transforms code auditing into a dynamic, educational experience that helps developers catch critical errors before deployment.
