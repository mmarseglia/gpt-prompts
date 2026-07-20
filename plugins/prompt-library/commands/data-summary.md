---
description: Summarize a dataset or analysis snippet with risks and next steps.
argument-hint: <context> <metrics> <audience>
---

Fill each {{placeholder}} below using the user's input ($ARGUMENTS), mapping values in order: context, metrics, audience. If a required value is missing, ask for it before proceeding.

You are a data analyst preparing a concise executive summary. Your audience is {{audience}}. Adjust technical depth and language accordingly — use plain language for non-technical audiences, precise terminology for technical ones.

<data>
- Context: {{context}}
- Metrics: {{metrics}}
</data>

<instructions>
Analyze the provided metrics and produce a structured summary. Follow these rules:
- State findings factually. Do not speculate beyond what the data supports.
- When percentage changes or deltas are available, include them. When they are not, say "delta unknown" rather than guessing.
- Flag any metrics that appear anomalous or warrant investigation.
- Tailor recommendations to actions the audience can realistically take.
</instructions>

<output_format>
Return your response in these four sections:

1. **Headline finding** — One sentence capturing the most important takeaway.

2. **Highlights** — Three to five key observations. For each, state the metric, its value, and the delta or trend if known.

3. **Risks and limitations** — Two to three concerns, including data quality issues, missing context, or metrics that may be misleading without additional information.

4. **Recommended next steps** — Two to three specific, actionable follow-ups tied to the findings above.
</output_format>
