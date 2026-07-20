---
name: one-on-one-prep
description: Prepare a context summary report before a one-on-one (1:1) meeting by gathering activity from Outlook calendar/email, Slack, Teams, Jira, recently updated Confluence pages, and previous 1:1 notes in Notion, then appending the report to that person's 1:1 page in Notion. Use this whenever the user asks to prep for a 1:1, prep for a meeting with a specific person, "what should I talk to this person about", "brief me before my 1:1", or when a scheduled task asks to scan tomorrow's calendar for one-on-ones and generate prep reports — even if the user doesn't say "1:1" but names a single colleague and an upcoming meeting. Requires the Microsoft 365, Slack, Atlassian, and Notion connectors.
---

# One-on-One Meeting Prep

Generate a per-person prep report before each 1:1 meeting, sourced from every connected system, and deliver it as an appended section on that person's 1:1 notes page in Notion.

Two entry modes:

- **Scheduled mode** (daily evening run): find tomorrow's 1:1s on the Outlook calendar and produce one report per meeting.
- **Ad-hoc mode**: the user names a person ("prep me for my 1:1 with Avantika"). Skip calendar discovery, treat the named person as the subject, and use the next matching calendar event for the meeting date if one exists. If the name is ambiguous (a first name matching multiple people in Slack/directory lookups), present the plausible internal candidates and ask which one — never guess an identity from a first name alone.

## Step 1 — Find qualifying meetings (scheduled mode)

Query the Outlook calendar (Microsoft 365 connector) for events in the target window: **the next calendar day**, midnight to midnight in the user's timezone.

An event qualifies as a 1:1 when ALL of these hold:

- Exactly 2 attendees: the user plus one other person. Count required + optional attendees; ignore rooms/resources.
- The other attendee's email is on the user's company domain. Derive the company domain from the user's own address on the event — do not hardcode it. External meetings (vendors, candidates, partners) are out of scope; skip them silently.
- The event is not cancelled and the user has not declined it.

Title does not matter — do not filter on it. If the same person appears in two qualifying events in the window, produce one combined report.

If zero meetings qualify, end the run with a one-line summary saying so. Do not fabricate a report.

## Step 2 — Resolve the person's identity across systems

The other attendee's **email address from the calendar event is the canonical key**. From it, resolve:

- **Slack**: look up the user by email to get their Slack user ID and display name.
- **Jira**: look up the accountId by email for assignee/reporter queries.
- **Teams / Outlook mail**: the email address is used directly.
- **Confluence**: use the resolved Atlassian accountId as contributor.
- **Notion**: match by display name (Notion search is name-based, not email-based).

If a lookup fails in one system, note it and continue — never guess an identity. A report with a "Slack unavailable" note is better than a report about the wrong person.

## Step 3 — Determine the lookback window

Scan activity **since the person's last 1:1 with the user**, determined by the first of these that succeeds:

1. The date of the most recent prep section previously appended to their Notion 1:1 page (Step 6 leaves a dated heading precisely so this is findable).
2. The most recent past occurrence of the same recurring calendar event.
3. Fallback: 14 days.

Cap the window at 30 days even if the last 1:1 was longer ago — beyond that, summarize at a higher level rather than exhaustively.

## Step 4 — Gather context from every source

Run these searches per person. Empty results are fine; record "no activity found" rather than padding. Distinguish clearly between *no activity found* and *source unavailable/errored* — never present an error as an absence.

**Notion (previous 1:1 notes)** — Search for pages whose title contains the person's name, preferring titles that also contain "1:1", "1-1", or "one on one". Read the most recent 1–3 matching pages. Extract: open action items (unchecked to-dos, "next steps", anything owed by either party), topics discussed, and unresolved threads. Notion pages here are loose and inconsistently structured — read content, don't assume a schema.

**Jira (Atlassian)** — Issues where the person is assignee or reporter, filtered on activity in the window. Use `resolutiondate` for completed-work queries (not `updated`, which overcounts). Handle the `description` field defensively: it may be a plain string or an ADF dict. Paginate with `nextPageToken` when present. Capture: recently resolved issues, in-progress work, anything blocked or flagged, and issues where the *user* is a watcher/mentioned (likely "waiting on me" items).

**Slack** — Search messages from and mentioning the person in the window, and paginate results until the window start date is reached — a single results page typically covers only the most recent days, which silently truncates the scan. Full-window coverage matters most for the "waiting on me" pass; if pagination is cut short for any reason, state the actual dates covered in Sources & gaps rather than implying the full window was scanned. Prioritize: threads where they @-mentioned the user or asked the user a question that has no reply from the user (these are "waiting on me"), announcements they made, and discussions showing blockers or escalations. Use permalinks for anything cited.

**Outlook email** — Search the user's mailbox for threads to/from the person in the window. Flag unanswered emails from them to the user as "waiting on me". Capture subjects and one-line gists, not full bodies.

**Teams** — Search chats and channel messages involving the person in the window, same priorities as Slack. If Teams access isn't available in the run, mark the section "source unavailable".

**Confluence** — CQL for pages the person created or edited in the window (contributor = accountId, lastmodified >= window start). Capture page titles, spaces, and links; skim only the ones that look decision- or status-relevant.

## Step 5 — Compose the report

Same structure for every person regardless of relationship (direct report, manager, peer, IC). Plain markdown. Every referenced item must carry an inline link (Jira key linked to the issue, Slack/Teams permalinks, Confluence page links, Notion page links). No claim without a source link — if there's no link, it doesn't go in the report.

ALWAYS use this exact template:

```markdown
## 1:1 Prep — <Meeting date> (generated <run date>)

<Executive summary: exactly one paragraph, 4–8 sentences. What's the state of
this person's world since the last 1:1, the single most important thing to
discuss, and anything the user owes them.>

### Open action items from last 1:1
<Unresolved items from previous Notion notes, each attributed as "you owe" or
"they owe", with a link to the source note. If prior notes had none, say so.>

### Recent work activity
<Grouped by source or theme, whichever reads better: resolved and in-progress
Jira work, Confluence pages authored/edited, notable Slack/Teams/email threads.
Lead with outcomes, not raw activity lists.>

### Blocked / waiting on you
<Anything where they are blocked, or explicitly waiting on the user: unanswered
Slack/Teams messages and emails directed at the user, Jira issues flagged or
mentioning the user. This section is the highest-value part of the report — be
thorough here even if brief elsewhere.>

### Suggested talking points
<3–6 bullets. Derive from the sections above: unresolved threads, wins worth
acknowledging, risks worth probing. Frame as questions or openers the user can
actually say. Do not invent topics with no grounding in the gathered data.>

### Sources & gaps
<One line per source: scanned window and result count, or "unavailable" with
the error. This keeps the report honest and auditable.>
```

## Step 6 — Deliver to Notion

Append the report to **the person's most recent 1:1 note page** in Notion.

Confident-match rule — a page qualifies when its title contains the person's name (first name alone counts) AND any of:

- the title also contains "1:1", "1-1", "1x1", or "one on one" (case-insensitive);
- the page body contains dated 1:1 headings for this pairing (e.g. "One on One: <user> | <name>", "1:1 — <date>"), which is common when pages are titled with just the person's name;
- the page lives in a personal-CRM or people database and its content is meeting notes with this person;
- this skill previously created or appended to the page for this person.

Fetch the candidate and read its body before deciding — title alone is not sufficient evidence in either direction. A page that merely mentions the person (project docs, shared notes) is NOT a match — appending to the wrong page is worse than creating a new one.

- Confident match → append the report as a new section at the **top** of the page body (most recent first), under the dated heading from the template.
- No confident match → create a new page titled `1:1 – <Full Name>`, append the report there, and use that page for all future runs.

Never overwrite or edit existing content on the page; append only.

## Step 7 — Run summary

After all meetings are processed, output a short run summary in the task/chat output: each person, a link to the Notion page updated or created, and any source gaps or identity-resolution failures. This is what the user sees from the scheduled run, so make gaps loud, not buried.

## Scheduled task setup (one-time, done by the user — not by this skill)

Skills cannot contain schedules. Create the schedule once via `/schedule` in Cowork or the Scheduled page, with this prompt:

> Use /one-on-one-prep in scheduled mode: scan my Outlook calendar for tomorrow's one-on-one meetings and generate a prep report for each, delivering to Notion per the skill.

Cadence: daily, evening (e.g., 6:00 PM local) so reports cover the next day's meetings. Scheduled tasks run remotely against account connectors only — confirm Microsoft 365, Slack, Atlassian, and Notion are connected at the account level, or those sections will come back empty.

## Operational gotchas

- Calendar attendee lists sometimes include the organizer twice or include a room resource — dedupe by email before counting attendees.
- Recurring 1:1s: query the expanded instance view of the calendar, not the series master, or tomorrow's occurrence won't appear.
- Slack email lookup fails for users with hidden emails; fall back to searching the display name and confirm via profile before attributing messages.
- Jira JQL date filters use the instance timezone; when computing "since last 1:1", widen the window by one day rather than risk missing edge activity.
- Notion search relevance is weak: fetch more candidates than needed (10+) and apply the confident-match rule yourself rather than trusting rank order.
- If the person had no activity anywhere in the window, still deliver the report — the exec summary should say so plainly. Silence from a direct report is itself a talking point.
