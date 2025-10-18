# CIAB Infrastructure Architecture

This document describes the layered AWS CDK infrastructure template for CIAB services.

## Overview

The infrastructure is organized into three layers based on lifecycle and risk profile:

```
+------------------------------------------------------+
|                 Application Layer                    |
|  - API Compute (ECS ⚡)   - API Ingress (APIGW ⚡)     |
|  - Web (Next.js ⚡)       - CRUD Blueprint (DDD ⚡)    |
+------------------------------------------------------+
+------------------------------------------------------+
|                  Platform Layer                      |
|  - Database (Aurora PostgreSQL 🔒)                   |
|  - Monitoring (Datadog dashboards + Slack ⚡)        |
|  - Certificate/Domain (ACM/Route53 🔒)              |
+------------------------------------------------------+
+------------------------------------------------------+
|                  Foundation Layer                    |
|  - Secrets (Secrets Manager 🔒, Params ⚡)            |
|  - Messaging (SNS/SQS + DLQs 🔒)                     |
+------------------------------------------------------+

Legend: 🔒 = Stateful, ⚡ = Stateless
```

## Directory Structure

```
lib/
├── stacks/
│   ├── index.ts                          # Central export point
│   ├── foundation/
│   │   ├── secrets-stack.ts              # Secrets Manager + SSM Parameters
│   │   └── messaging-stack.ts            # SNS Topics + SQS Queues with DLQs
│   ├── platform/
│   │   ├── database-stack.ts             # Aurora PostgreSQL Serverless v2
│   │   ├── monitoring-stack.ts           # CloudWatch + Datadog integration
│   │   └── certificate-stack.ts          # ACM + Route53
│   └── application/
│       ├── api-compute-stack.ts          # ECS Fargate cluster
│       ├── api-ingress-stack.ts          # API Gateway + NLB
│       ├── web-stack.ts                  # Next.js via CloudFront
│       └── crud-blueprint-stack.ts       # NestJS CRUD service (DDD)
├── constructs/
│   └── vpc-construct.ts                  # Shared VPC with public/private subnets
├── config/
│   └── environment-config.ts             # Environment-specific configurations
└── ARCHITECTURE.md                       # This file
```

## Layer Descriptions

### Foundation Layer (Rarely Changes)

**Secrets Stack**
- AWS Secrets Manager for sensitive data (DB credentials, API keys)
- AWS Systems Manager Parameter Store for non-sensitive config
- Stateful resource with deletion protection in production

**Messaging Stack**
- SNS Topics for event publishing (OrderEvents, UserEvents)
- SQS Queues with Dead Letter Queues (DLQs) for reliable processing
- Stateful resource with deletion protection in production

### Platform Layer (Occasionally Changes)

**Database Stack**
- Aurora PostgreSQL Serverless v2 cluster
- VPC-integrated with security groups
- Automated backups (7 days dev, 30 days prod)
- Deletion protection in production
- Multi-AZ in production

**Monitoring Stack**
- CloudWatch Log Groups for centralized logging
- CloudWatch Dashboards for visualization
- Datadog integration placeholders
- Log retention: 7 days dev, 30 days prod

**Certificate Stack**
- AWS Certificate Manager (ACM) for SSL/TLS
- Route53 integration for DNS
- Support for staging and production domains

### Application Layer (Frequently Changes)

**API Compute Stack**
- ECS Fargate cluster for container orchestration
- CloudWatch Logs integration
- Auto-scaling configuration ready

**API Ingress Stack**
- API Gateway for REST API endpoints
- Network Load Balancer (NLB) for VPC Link
- Separated from compute for independent scaling

**Web Stack**
- S3 bucket for static assets
- CloudFront distribution for CDN
- Placeholder for Next.js deployment

**CRUD Blueprint Stack**
- NestJS CRUD service demonstrating Domain-Driven Design
- ECS Fargate task definition
- Integration with Aurora PostgreSQL
- SNS/SQS messaging integration
- Datadog monitoring integration

## Shared Infrastructure

**VPC Construct**
- Public and private subnets across multiple AZs
- NAT Gateway for private subnet egress
- VPC Flow Logs for monitoring
- Shared across all stacks

## Deployment

### Prerequisites
- AWS Account with appropriate permissions
- AWS CDK CLI installed
- Environment variables: `AWS_ACCOUNT_ID`, `AWS_REGION`

### Deploy by Environment

```bash
# Development
npm run cdk -- deploy --context environment=development

# Staging (requires approval)
npm run cdk -- deploy --context environment=staging --require-approval=any-change

# Production (requires approval)
npm run cdk -- deploy --context environment=production --require-approval=any-change
```

### Stack Dependencies

```
SecretsStack
├── DatabaseStack
├── MonitoringStack
└── CrudBlueprintStack

MessagingStack
└── CrudBlueprintStack

ApiComputeStack
├── MonitoringStack
└── CrudBlueprintStack

CertificateStack (independent)
ApiIngressStack (independent)
WebStack (independent)
```

## Configuration

Environment-specific configurations are defined in `lib/config/environment-config.ts`:

- **Development**: Minimal resources, no deletion protection, 7-day backups
- **Staging**: Production-like, deletion protection enabled, 14-day backups
- **Production**: Maximum protection, multi-AZ, 30-day backups, Datadog enabled

## Key Design Principles

1. **Lifecycle-aligned stacks**: Foundation, Platform, Application
2. **Runtime config/secrets**: Resolved at runtime, never at synth
3. **Loose coupling**: Stacks interact via parameters/secrets, not direct references
4. **Least privilege IAM**: Tight permissions and security group rules
5. **Observability-first**: Datadog dashboards, alerts, RUM included by default
6. **Test coverage required**: All new infra work must include tests

## Next Steps

1. Implement CI/CD workflows (GitHub Actions)
2. Add Datadog integration for logs and metrics
3. Implement RUM integration for web telemetry
4. Add integration tests for database connectivity
5. Add health check endpoints for API services
6. Implement log forwarding to Datadog
7. Create Datadog dashboards and alerts

