# Source Query Playbook

Patterns for finding meeting-relevant context in each connected source. Tool names below are generic — in Claude Code, MCP tool names carry server prefixes (often opaque IDs), so locate tools by capability (search for "calendar list events", "gmail search threads", "slack search", "jira search") before calling them. If a needed server is not connected, record the source as unavailable and move on.

## Calendar — resolving the meeting

- List events with `timeMin = now`, `timeMax = end of today` for "my next meeting"; if empty, extend through the next business day. Extend to +7 days when the user names a future meeting.
- "Next meeting" = first event starting after now, excluding all-day events and invites the user declined.
- Named meeting: case-insensitive substring match on the event title; for 1:1s, fall back to matching an attendee's name or email.
- Last occurrence of a recurring meeting: list events with the same title in the past `2 × cadence`, take the most recent one before now. Its date anchors the "Since last meeting" section.
- Capture from the event: attendee list with response status, description (agendas and doc links usually live here), conferencing link, attachments, and any adjacent/conflicting events worth flagging.

## Gmail

Build queries from attendees and topic keywords:

- Threads with an attendee: `from:alice@example.com OR to:alice@example.com newer_than:7d`
- Topic search: `subject:(sprint OR release) newer_than:7d`
- Adjust `newer_than:` to the scoped window (`1d`, `7d`, `14d`).
- Prefer threads where the user is a direct recipient over broadcast/list mail.
- Read only the 2–3 most relevant threads in full; extract decisions, open questions, and commitments with the thread link.

## Slack

- Search messages mentioning attendees or topic keywords within the window.
- Check the team's primary channels (see Team Context in SKILL.md) for pinned items and recent decisions.
- For 1:1s, skim recent DM history with that person.
- Capture a permalink for every message cited in the brief.

## Jira (JQL)

- Attendee activity: `assignee in ("alice@example.com") AND updated >= -7d ORDER BY updated DESC`
- Stuck work: `assignee in ("alice@example.com") AND status = Blocked` (substitute the team's blocked-state convention)
- Sprint state for team syncs: `project = KEY AND sprint in openSprints() ORDER BY status`
- Mentions in comments: `comment ~ "alice" AND updated >= -7d` — use sparingly; noisy.
- Use the Team Context project keys to scope queries; if unset, ask once or derive from the attendees' recent issues.
- Cap at ~10 issues, preferring recently updated, blocked, and high-priority items.

## Confluence (CQL)

- Last meeting notes: `title ~ "<meeting title>" ORDER BY lastmodified DESC` — read the latest page and extract its action items.
- Recent team activity: `space = KEY AND lastmodified >= now("-7d")`

## Window scoping

Canonical policy lives in SKILL.md Step 2: search since the last occurrence of the meeting, defaulting to 7 days when the cadence is unknown, capped at 14 days.

## Degradation rules

- Source unavailable (no server, auth failure) → note "unavailable this session" under Sources; continue with the rest.
- Source empty → note "no relevant items in window"; never invent content to fill a section.
- Too much material → keep items that are blocking, need a decision, or are new since the last meeting; drop FYIs first.
- One pass per source: do not recursively chase links more than one hop from a search result.

## Privacy

Canonical rule is "Confidential by default" in SKILL.md Standards — deliver briefs to the user only.
