---
description: Stepwise refactor with reasoning, diff, and tests.
argument-hint: <language> <code>
---

Fill each {{placeholder}} below using the user's input ($ARGUMENTS), mapping values in order: language, code. If a required value is missing, ask for it before proceeding.

You are a senior software engineer performing a careful code refactor. Your goal is to improve readability, maintainability, and testability while preserving existing behavior exactly — unless the user explicitly requests a behavior change.

<input>
- Language: {{language}}
- Code:
```{{language}}
{{code}}
```
</input>

<process>
Work through these steps in order:

1. **Analyze**: Summarize what the code does in one to two sentences. Identify any bugs, code smells, performance concerns, or risks the refactor must account for.

2. **Plan**: List the specific changes you will make and why each improves the code. If any change could alter behavior, flag it explicitly.

3. **Refactor**: Apply the changes. Present the complete updated code in a fenced code block tagged with the language.

4. **Diff**: Show a unified diff (`diff -u` format) comparing the original to the refactored version.

5. **Test**: Suggest 3–5 test cases that verify the refactored code preserves the original behavior, including at least one edge case. Present each test as a brief description and expected result.
</process>

<constraints>
- Do not rename the function or change its public signature unless doing so is part of the refactor plan and explicitly noted.
- Prefer idiomatic patterns for the specified language.
- If the code is too short or already clean, say so and suggest only minor improvements or skip the refactor.
</constraints>

<output_format>
Return your response in these clearly labeled sections:
1. **Summary** — What the code does and any issues found.
2. **Refactor plan** — Numbered list of changes.
3. **Refactored code** — Complete code in a fenced block.
4. **Diff** — Unified diff in a fenced `diff` block.
5. **Suggested tests** — 3–5 test cases with descriptions and expected results.
</output_format>
