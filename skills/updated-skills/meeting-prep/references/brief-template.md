# Pre-Meeting Brief Template

Exact output structure for the brief. Keep total length to one screen (~300–400 words). Every bullet that states a fact ends with a markdown link to its source.

## Template

```markdown
# Prep: {Meeting title} — {Day, time}

**TL;DR:** {1–3 bullets: what to absolutely know walking in}

## Logistics
- {Time, duration, location or conferencing link}
- Attendees: {names, noting declines/tentatives}

## Since last meeting ({date of last occurrence})
- {Change, decision, or event} ([source](link))

## Open items
- {Action item, blocked ticket, or unanswered question} — owner: {name} ([source](link))

## Suggested talking points
1. {Highest-priority item to raise, phrased as the user would say it}

## Questions to ask
- {Question surfaced by the gathered context}

## Sources
- Calendar: [event](link)
- Gmail: {n} threads searched, {m} read ([most relevant](link))
- Jira: {query summary}, {n} issues ([query](link))
- Slack: {channels/DMs checked} ([permalink](link))
- Confluence: [pages read](link)
- Empty or unavailable: {list}
```

## Rules

- TL;DR comes first, maximum 3 bullets.
- "Since last meeting" contains only items new within the scoped window.
- Talking points are suggestions phrased in the user's voice, ordered by priority.
- The Sources section is mandatory — including what was searched and found empty or unavailable. Searched-but-empty is information.
- Flag staleness: if the newest item found predates the window, say so rather than presenting old news as current.
- Omit a section entirely (except TL;DR and Sources) when there is nothing to put in it.

## Worked example

Fictional and trimmed; real briefs follow the same shape.

```markdown
# Prep: Weekly 1:1 — Sarah ⇄ Mike — Thu 2:00pm

**TL;DR:**
- Sarah's deploy-pipeline ticket has been blocked 3 days on a security review ([PROJ-142](https://example.atlassian.net/browse/PROJ-142))
- She asked twice in Slack about the Q3 on-call schedule — still unanswered ([thread](https://example.slack.com/archives/C123/p456))

## Logistics
- Thu 2:00–2:30pm, Zoom ([event](https://calendar.google.com/event?eid=abc))
- Attendees: Sarah Chen (accepted)

## Since last meeting (Jun 4)
- PROJ-142 moved In Progress → Blocked ([PROJ-142](https://example.atlassian.net/browse/PROJ-142))
- Platform migration date announced for Jul 1 ([email](https://mail.google.com/mail/u/0/#inbox/xyz))

## Open items
- Q3 on-call schedule question — owner: Mike ([Slack](https://example.slack.com/archives/C123/p456))

## Suggested talking points
1. Unblock PROJ-142 — who owns the security review, and what do they need?
2. Answer the on-call question, or commit to a date for the schedule.

## Questions to ask
- Does the Jul 1 migration affect her current sprint commitments?

## Sources
- Calendar: [1:1 event](https://calendar.google.com/event?eid=abc)
- Gmail: 4 threads searched, 2 read ([most relevant](https://mail.google.com/mail/u/0/#inbox/xyz))
- Jira: assignee=sarah updated>=-7d, 3 issues ([query](https://example.atlassian.net/issues/?jql=...))
- Slack: #team-platform + DMs ([thread](https://example.slack.com/archives/C123/p456))
- Confluence: [last 1:1 notes](https://example.atlassian.net/wiki/spaces/TEAM/pages/123)
- Empty: no new Confluence pages in window
```
