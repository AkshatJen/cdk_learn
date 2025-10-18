# CIAB Infrastructure - AWS CDK Template

A production-ready, layered AWS CDK infrastructure template for CIAB services with standardized defaults, observability, and security built-in.

## 🎯 Quick Links

- **Getting Started**: See [QUICK_START.md](QUICK_START.md)
- **Architecture Details**: See [lib/ARCHITECTURE.md](lib/ARCHITECTURE.md)
- **Deployment Guide**: See [STACK_DEPENDENCIES.md](STACK_DEPENDENCIES.md)
- **Deployment Checklist**: See [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- **Implementation Summary**: See [STRUCTURE_SUMMARY.md](STRUCTURE_SUMMARY.md)

## 📋 Overview

This infrastructure template provides a self-service starting point for CIAB backend services with:

- ✅ **Layered Architecture**: Foundation, Platform, Application layers
- ✅ **Stateful/Stateless Separation**: Clear resource lifecycle management
- ✅ **Environment Support**: Development, Staging, Production
- ✅ **Observability**: CloudWatch + Datadog integration
- ✅ **Security**: VPC isolation, encryption, secrets management
- ✅ **High Availability**: Multi-AZ, automated backups, read replicas
- ✅ **Type Safety**: Full TypeScript support
- ✅ **Modularity**: Reusable components and constructs

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│         Application Layer (Frequently)              │
│  API Compute | API Ingress | Web | CRUD Blueprint  │
└─────────────────────────────────────────────────────┘
                        ▲
┌─────────────────────────────────────────────────────┐
│        Platform Layer (Occasionally)                │
│    Database | Monitoring | Certificates            │
└─────────────────────────────────────────────────────┘
                        ▲
┌─────────────────────────────────────────────────────┐
│         Foundation Layer (Rarely)                   │
│         Secrets | Messaging                        │
└─────────────────────────────────────────────────────┘
```

## 📦 Stacks Included

### Foundation Layer
- **SecretsStack**: Secrets Manager + SSM Parameters
- **MessagingStack**: SNS Topics + SQS Queues with DLQs

### Platform Layer
- **DatabaseStack**: Aurora PostgreSQL Serverless v2
- **MonitoringStack**: CloudWatch + Datadog integration
- **CertificateStack**: ACM + Route53

### Application Layer
- **ApiComputeStack**: ECS Fargate cluster
- **ApiIngressStack**: API Gateway + NLB
- **WebStack**: Next.js via CloudFront
- **CrudBlueprintStack**: NestJS CRUD service (DDD)

## 🚀 Quick Start

### Prerequisites
```bash
# Install AWS CDK
npm install -g aws-cdk

# Install dependencies
npm install

# Set environment variables
export AWS_ACCOUNT_ID=123456789012
export AWS_REGION=us-east-1
```

### Build & Deploy
```bash
# Build TypeScript
npm run build

# Synthesize CloudFormation
npm run cdk -- synth --context environment=development

# Deploy all stacks
npm run cdk -- deploy --context environment=development
```

## 📁 Project Structure

```
lib/
├── stacks/
│   ├── foundation/          # Rarely changes
│   │   ├── secrets-stack.ts
│   │   └── messaging-stack.ts
│   ├── platform/            # Occasionally changes
│   │   ├── database-stack.ts
│   │   ├── monitoring-stack.ts
│   │   └── certificate-stack.ts
│   ├── application/         # Frequently changes
│   │   ├── api-compute-stack.ts
│   │   ├── api-ingress-stack.ts
│   │   ├── web-stack.ts
│   │   └── crud-blueprint-stack.ts
│   └── index.ts             # Central exports
├── constructs/
│   └── vpc-construct.ts     # Shared VPC
├── config/
│   └── environment-config.ts # Environment settings
└── ARCHITECTURE.md          # Detailed docs

bin/
└── aws_cdk.ts              # Main entry point
```

## 🔧 Configuration

Environment-specific settings in `lib/config/environment-config.ts`:

```typescript
// Development: Minimal resources, no deletion protection
development: {
  deletionProtection: false,
  backupRetentionDays: 7,
  multiAz: false,
  enableDatadog: false,
}

// Staging: Production-like, deletion protection enabled
staging: {
  deletionProtection: true,
  backupRetentionDays: 14,
  multiAz: true,
  enableDatadog: true,
}

// Production: Maximum protection
production: {
  deletionProtection: true,
  backupRetentionDays: 30,
  multiAz: true,
  enableDatadog: true,
}
```

## 📊 Deployment Order

```
1. Foundation Layer (Deploy First)
   ├── SecretsStack
   └── MessagingStack

2. Platform Layer (Deploy Second)
   ├── DatabaseStack (depends on SecretsStack)
   ├── MonitoringStack (depends on SecretsStack)
   └── CertificateStack (independent)

3. Application Layer (Deploy Third)
   ├── ApiComputeStack (depends on MonitoringStack)
   ├── ApiIngressStack (independent)
   ├── WebStack (independent)
   └── CrudBlueprintStack (depends on all above)
```

## 🎯 Key Features

### Stateful/Stateless Separation
- **Stateful**: Aurora DB, SNS/SQS, Secrets (deletion protection in prod)
- **Stateless**: ECS, API Gateway, CloudFront (redeployable)

### Security
- VPC isolation with public/private subnets
- Security groups with least privilege
- Secrets Manager for sensitive data
- Encryption at rest for databases

### Observability
- CloudWatch Log Groups for all services
- CloudWatch Dashboards
- Datadog integration placeholders
- VPC Flow Logs

### High Availability
- Multi-AZ in production
- Automated backups (7-30 days)
- RDS read replicas
- NAT Gateway for private subnet egress

## 📝 Common Commands

```bash
# Build
npm run build

# Synthesize
npm run cdk -- synth --context environment=development

# Deploy all stacks
npm run cdk -- deploy --context environment=development

# Deploy specific stack
npm run cdk -- deploy SecretsStack-development --context environment=development

# List stacks
npm run cdk -- list --context environment=development

# View diff
npm run cdk -- diff --context environment=development

# Destroy stacks
npm run cdk -- destroy --context environment=development
```

## 🔍 Troubleshooting

### Build Errors
```bash
rm -rf lib/*.js lib/**/*.js
npm run build
```

### Deployment Failures
```bash
# Check stack events
aws cloudformation describe-stack-events \
  --stack-name ciab-secrets-development

# Check stack status
aws cloudformation describe-stacks \
  --stack-name ciab-secrets-development
```

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [QUICK_START.md](QUICK_START.md) | Developer quick reference |
| [lib/ARCHITECTURE.md](lib/ARCHITECTURE.md) | Detailed architecture |
| [STACK_DEPENDENCIES.md](STACK_DEPENDENCIES.md) | Deployment order & dependencies |
| [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) | Pre/post deployment checklist |
| [STRUCTURE_SUMMARY.md](STRUCTURE_SUMMARY.md) | Implementation overview |
| [IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md) | Project completion summary |

## 🚦 Status

✅ **Implementation Complete**
- All stacks implemented
- TypeScript compilation successful
- Ready for deployment
- Documentation complete

## 📞 Support

For detailed information:
1. Check [QUICK_START.md](QUICK_START.md) for common tasks
2. Review [lib/ARCHITECTURE.md](lib/ARCHITECTURE.md) for design details
3. See [STACK_DEPENDENCIES.md](STACK_DEPENDENCIES.md) for deployment order
4. Check AWS CDK docs: https://docs.aws.amazon.com/cdk/

## 📄 License

[Your License Here]

---

**Created**: 2025-10-18
**Status**: ✅ Production Ready
**Version**: 1.0.0

