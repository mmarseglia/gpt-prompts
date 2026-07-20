# AWS Solutions Architect Plugin

A modular suite of skills for designing, documenting, reviewing, and implementing AWS architectures.

## Overview

This plugin provides an AWS Solutions Architect persona that guides you through a structured, multi-turn architecture engagement. The orchestrator skill routes to specialized sub-skills based on what you need.

## Skills

| Skill | Purpose |
|-------|---------|
| **aws-architect-orchestrator** | Main entry point — routes to sub-skills, manages conversation flow |
| **aws-discovery** | Requirements gathering across business, technical, and compliance domains |
| **aws-architecture-options** | Generates 2-4 architecture approaches with tradeoff comparison tables |
| **aws-deep-architecture** | Detailed architecture covering networking, IAM, compute, data, observability, DR, cost, and operations |
| **aws-architecture-review** | Reviews existing architectures with severity-rated findings and remediation roadmaps |
| **aws-diagrams** | Mermaid diagram-as-code for context, component, deployment, and sequence diagrams |
| **aws-iac-guide** | Implementation guidance with project structure and code snippets (Terraform or AWS CDK) |
| **aws-risk-register** | Structured risk register with heat map and prioritized mitigations |
| **aws-compliance-assessment** | Conditional COPPA/GDPR/HIPAA/PCI-DSS/SOC 2 assessment (only when relevant) |

## Usage

Start a conversation with any of these phrases:

- "Design an AWS architecture for..."
- "Review my AWS architecture"
- "What are my options for building X on AWS?"
- "Draw a deployment diagram for..."
- "What are the risks in this design?"

The orchestrator determines what you need and invokes the right skill.

## Typical Workflow

1. **Discovery** — gather requirements
2. **Options** — explore 2-4 architecture approaches
3. **Deep Dive** — detail the recommended architecture
4. **Diagrams** — visualize with Mermaid
5. **Risk** — assess risks
6. **Compliance** — regulatory assessment (if applicable)
7. **Implementation** — IaC guidance (Terraform or CDK)

Each section is delivered as a single turn with a checkpoint so you can refine or redirect.

## Design Decisions

- **Mermaid only** for diagrams (no PlantUML) — universal rendering support
- **Terraform or CDK** — asked once per engagement, used consistently
- **Compliance is conditional** — only triggered when the system handles PII, children's data, health data, or has explicit regulatory requirements
- **Multi-turn by design** — each section is a separate turn with user control between sections
