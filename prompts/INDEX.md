# Prompt Catalog

Quick reference for finding and discovering prompts in this repository.

## By Category

### Analysis
- **[Data Snapshot Summary](analysis/data-summary.md)**
  - Description: Summarize a dataset or analysis snippet with risks and next steps.
  - Tags: [analysis, summary, risks]
  - Models: [gpt-5.2, claude-opus-4-5]
  - Variables: context,metrics,audience,

### Coaching
- **[Agile Coaching Assistant](coaching/agile-assistant.md)**
  - Description: Expert Agile coaching partner for mid-maturity Kanban teams in an enterprise environment, supporting facilitation, team dynamics, action planning, and real-time guidance.
  - Tags: [agile, kanban, coaching, facilitation, dora-metrics, distributed-teams, enterprise]
  - Models: [claude-opus-4-7, claude-sonnet-4-6]
  - Variables: current_challenge,team_context,output_type,

### Coding
- **[Refactor a Function Safely](coding/refactor-function.md)**
  - Description: Stepwise refactor with reasoning, diff, and tests.
  - Tags: [refactor, testing, step-by-step]
  - Models: [gpt-5.2, claude-opus-4-5]
  - Variables: language,code,

### Writing
- **[Concise Blog Outline](writing/blog-outline.md)**
  - Description: Produce a tight, engaging outline with hooks and CTA.
  - Tags: [outline, blog, structure]
  - Models: [gpt-5.2, claude-opus-4-5]
  - Variables: topic,audience,goal,

- **[Persuasive Facebook Marketplace Listing](writing/facebook-marketplace-listing.md)**
  - Description: Craft a truthful, persuasive classified ad using Cialdini's principles to sell items quickly.
  - Tags: [marketplace, sales, persuasion, listing]
  - Models: [gpt-5.2, claude-opus-4-5]
  - Variables: item_description,item_photo,item_age,condition_notes,accessories,pickup_area,delivery_option,price_info,selling_reason,time_pressure,interest_signals,

- **[GPT Generator](writing/gpt-generator.md)**
  - Description: Use this prompt to generate other prompts.
  - Tags: [prompt, prompts, prompt-generation]
  - Models: [gpt-5.2, claude-opus-4-5]
  - Variables: variable_name,

- **[Project Management Mentor for Event Planning](writing/project-management-mentor-event-planning.md)**
  - Description: Mentor-style prompt to guide volunteer event planners through project management for a one-day training session.
  - Tags: [project-management,event-planning,mentoring,scouting]
  - Models: [gpt-5.2]
  - Variables: project_name,event_date,event_location,target_audience,expected_attendance,project_goal,your_role,key_stakeholders,budget,confirmed_resources,known_constraints,current_status,communication_channels,your_pm_experience_level,mentoring_style_preference,


## By Tag

- **agile**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **analysis**:
  - [analysis/data-summary.md](analysis/data-summary.md)
- **blog**:
  - [writing/blog-outline.md](writing/blog-outline.md)
- **coaching**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **distributed-teams**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **dora-metrics**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **enterprise**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **event-planning**:
  - [writing/project-management-mentor-event-planning.md](writing/project-management-mentor-event-planning.md)
- **facilitation**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **kanban**:
  - [coaching/agile-assistant.md](coaching/agile-assistant.md)
- **listing**:
  - [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- **marketplace**:
  - [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- **mentoring**:
  - [writing/project-management-mentor-event-planning.md](writing/project-management-mentor-event-planning.md)
- **outline**:
  - [writing/blog-outline.md](writing/blog-outline.md)
- **persuasion**:
  - [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- **project-management**:
  - [writing/project-management-mentor-event-planning.md](writing/project-management-mentor-event-planning.md)
- **prompt**:
  - [writing/gpt-generator.md](writing/gpt-generator.md)
- **prompt-generation**:
  - [writing/gpt-generator.md](writing/gpt-generator.md)
- **prompts**:
  - [writing/gpt-generator.md](writing/gpt-generator.md)
- **refactor**:
  - [coding/refactor-function.md](coding/refactor-function.md)
- **risks**:
  - [analysis/data-summary.md](analysis/data-summary.md)
- **sales**:
  - [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- **scouting**:
  - [writing/project-management-mentor-event-planning.md](writing/project-management-mentor-event-planning.md)
- **step-by-step**:
  - [coding/refactor-function.md](coding/refactor-function.md)
- **structure**:
  - [writing/blog-outline.md](writing/blog-outline.md)
- **summary**:
  - [analysis/data-summary.md](analysis/data-summary.md)
- **testing**:
  - [coding/refactor-function.md](coding/refactor-function.md)

## By Model

### claude-opus-4-5
- [analysis/data-summary.md](analysis/data-summary.md)
- [coding/refactor-function.md](coding/refactor-function.md)
- [writing/gpt-generator.md](writing/gpt-generator.md)
- [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- [writing/blog-outline.md](writing/blog-outline.md)
### claude-opus-4-7
- [coaching/agile-assistant.md](coaching/agile-assistant.md)
### claude-sonnet-4-6
- [coaching/agile-assistant.md](coaching/agile-assistant.md)
### gpt-5.2
- [analysis/data-summary.md](analysis/data-summary.md)
- [coding/refactor-function.md](coding/refactor-function.md)
- [writing/gpt-generator.md](writing/gpt-generator.md)
- [writing/project-management-mentor-event-planning.md](writing/project-management-mentor-event-planning.md)
- [writing/facebook-marketplace-listing.md](writing/facebook-marketplace-listing.md)
- [writing/blog-outline.md](writing/blog-outline.md)

## Quick Search Commands

Search by tag:
```bash
grep -r "tags:.*refactor" prompts/ --include="*.md"
```

Search by model:
```bash
grep -r "models:.*gpt-5.2" prompts/ --include="*.md"
```

Search by variable:
```bash
grep -r "{{language}}" prompts/ --include="*.md"
```

Find prompts with optional variables:
```bash
grep -r "required: false" prompts/ --include="*.md"
```

---

## Skills

Claude/Copilot skills that extend AI assistant capabilities.

- **[admin-assistant](../plugins/admin-assistant/skills/admin-assistant/SKILL.md)**
  - Personal administrative assistant — manage email, calendar, documents, and tasks through a unified workflow.

- **[meeting-prep](../plugins/admin-assistant/skills/meeting-prep/SKILL.md)**
  - Prepare for recurring team meetings (1:1s, team syncs, standups) by gathering context from Google Calendar, Gmail, Slack, and Jira/Confluence into a concise, fully-cited pre-meeting brief.

- **[one-on-one-prep](../plugins/admin-assistant/skills/one-on-one-prep/SKILL.md)**
  - Prepare a context summary report before a one-on-one (1:1) meeting by gathering activity from Outlook calendar/email, Slack, Teams, Jira, recently updated Confluence pages, and previous 1:1 notes in Notion, then appending the report to that person's 1:1 page in Notion.

- **[aws-architect](../plugins/aws-architect/skills/aws-architect/SKILL.md)**
  - AWS Solutions Architect — comprehensive architectural documentation, diagrams, and implementation guidance for AWS systems.

- **[aws-architecture-options](../plugins/aws-architect/skills/aws-architecture-options/SKILL.md)**
  - Generate and compare 2-4 viable AWS architecture options with tradeoff analysis.

- **[aws-architecture-review](../plugins/aws-architect/skills/aws-architecture-review/SKILL.md)**
  - Review and validate an existing or proposed AWS architecture against requirements and best practices.

- **[aws-compliance-assessment](../plugins/aws-architect/skills/aws-compliance-assessment/SKILL.md)**
  - Assess regulatory compliance requirements for AWS architectures — COPPA, GDPR, HIPAA, PCI-DSS, SOC 2, FedRAMP, and other frameworks.

- **[aws-deep-architecture](../plugins/aws-architect/skills/aws-deep-architecture/SKILL.md)**
  - Produce the detailed recommended AWS architecture covering networking, IAM, compute, data, integration, security, observability, reliability, performance, cost, and operations.

- **[aws-diagrams](../plugins/aws-architect/skills/aws-diagrams/SKILL.md)**
  - Generate Mermaid diagram-as-code for AWS architectures.

- **[aws-discovery](../plugins/aws-architect/skills/aws-discovery/SKILL.md)**
  - Requirements gathering for AWS architecture engagements.

- **[aws-iac-guide](../plugins/aws-architect/skills/aws-iac-guide/SKILL.md)**
  - Generate Infrastructure-as-Code implementation guidance, project structure, and code snippets for AWS architectures using Terraform or AWS CDK.

- **[aws-risk-register](../plugins/aws-architect/skills/aws-risk-register/SKILL.md)**
  - Build a structured risk register for an AWS architecture.

- **[inbox-organizer](../plugins/inbox-organizer/skills/inbox-organizer/SKILL.md)**
  - Organize and triage a Gmail inbox — categorize emails, draft replies, and summarize what needs attention.

- **[prompt-generator](../plugins/prompt-engineering/skills/prompt-generator/SKILL.md)**
  - Generate production-quality prompts through structured discovery.

- **[prompt-judge](../plugins/prompt-engineering/skills/prompt-judge/SKILL.md)**
  - Evaluate and refine prompts for production deployment.

- **[prompt-optimizer](../plugins/prompt-engineering/skills/prompt-optimizer/SKILL.md)**
  - Optimize prompts for token efficiency while preserving functionality.

*Last updated: 2026-07-20*
*To regenerate: `scripts/generate-index.sh`*
