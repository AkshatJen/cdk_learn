# CIAB Infrastructure - Quick Start Guide

## Project Structure

The infrastructure is organized into three layers:

```
Foundation Layer (Rarely changes)
├── Secrets Stack - Secrets Manager + SSM Parameters
└── Messaging Stack - SNS Topics + SQS Queues

Platform Layer (Occasionally changes)
├── Database Stack - Aurora PostgreSQL Serverless v2
├── Monitoring Stack - CloudWatch + Datadog
└── Certificate Stack - ACM + Route53

Application Layer (Frequently changes)
├── API Compute Stack - ECS Fargate cluster
├── API Ingress Stack - API Gateway + NLB
├── Web Stack - Next.js via CloudFront
└── CRUD Blueprint Stack - NestJS CRUD service
```

## Getting Started

### 1. Build the Project

```bash
npm run build
```

### 2. Synthesize CloudFormation Templates

```bash
# Development
npm run cdk -- synth --context environment=development

# Staging
npm run cdk -- synth --context environment=staging

# Production
npm run cdk -- synth --context environment=production
```

### 3. Deploy Stacks

```bash
# Deploy all stacks for development
npm run cdk -- deploy --context environment=development

# Deploy specific stack
npm run cdk -- deploy SecretsStack-development --context environment=development

# Deploy with approval requirement (for staging/production)
npm run cdk -- deploy --context environment=staging --require-approval=any-change
```

### 4. View Stack Outputs

```bash
# List all stacks
npm run cdk -- list --context environment=development

# View specific stack details
aws cloudformation describe-stacks --stack-name ciab-secrets-development
```

## Common Tasks

### Add a New Stack

1. Create a new file in `lib/stacks/{layer}/your-stack.ts`
2. Extend `cdk.Stack` and implement your resources
3. Export the stack from `lib/stacks/index.ts`
4. Instantiate in `bin/aws_cdk.ts` with proper dependencies

### Modify Environment Configuration

Edit `lib/config/environment-config.ts`:

```typescript
const configs: Record<string, EnvironmentConfig> = {
  development: {
    // Your settings
  },
  staging: {
    // Your settings
  },
  production: {
    // Your settings
  },
};
```

### Access Stack Outputs

Outputs are exported with stack names:

```bash
# Get database endpoint
aws cloudformation describe-stacks \
  --stack-name ciab-database-development \
  --query 'Stacks[0].Outputs[?OutputKey==`ClusterEndpoint`].OutputValue' \
  --output text
```

### View Stack Dependencies

```bash
# Visualize stack dependencies
npm run cdk -- graph --context environment=development
```

## Environment Variables

Set these before deploying:

```bash
export AWS_ACCOUNT_ID=123456789012
export AWS_REGION=us-east-1
export HOSTED_ZONE_ID=Z1234567890ABC  # Optional, for certificate stack
```

## Deployment Workflow

### Development (Local Testing)

```bash
npm run build
npm run cdk -- deploy --context environment=development
```

### Staging (Pre-Production)

```bash
npm run build
npm run cdk -- deploy --context environment=staging --require-approval=any-change
```

### Production (Requires Approval)

```bash
npm run build
npm run cdk -- deploy --context environment=production --require-approval=any-change
```

## Troubleshooting

### Build Errors

```bash
# Clean and rebuild
rm -rf lib/*.js lib/**/*.js
npm run build
```

### Stack Deployment Fails

```bash
# Check stack events
aws cloudformation describe-stack-events \
  --stack-name ciab-secrets-development \
  --query 'StackEvents[0:10]'

# Rollback on failure
aws cloudformation cancel-update-stack \
  --stack-name ciab-secrets-development
```

### View Stack Resources

```bash
aws cloudformation list-stack-resources \
  --stack-name ciab-secrets-development
```

## Key Files

| File | Purpose |
|------|---------|
| `bin/aws_cdk.ts` | Main entry point, orchestrates all stacks |
| `lib/stacks/index.ts` | Central export point for all stacks |
| `lib/config/environment-config.ts` | Environment-specific configurations |
| `lib/constructs/vpc-construct.ts` | Shared VPC construct |
| `lib/ARCHITECTURE.md` | Detailed architecture documentation |

## Stack Naming Convention

All stacks follow this naming pattern:

```
ciab-{layer}-{environment}
```

Examples:
- `ciab-secrets-development`
- `ciab-database-staging`
- `ciab-api-compute-production`

## Outputs and Exports

Each stack exports key values for cross-stack references:

```bash
# View all exports
aws cloudformation list-exports
```

## Testing

```bash
# Run unit tests
npm run test

# Watch mode
npm run test -- --watch
```

## Useful Commands

```bash
# List all stacks
npm run cdk -- list --context environment=development

# Diff current vs deployed
npm run cdk -- diff --context environment=development

# Destroy stacks (careful!)
npm run cdk -- destroy --context environment=development

# Get stack status
aws cloudformation describe-stacks --stack-name ciab-secrets-development
```

## Documentation

- **Architecture Details**: See `lib/ARCHITECTURE.md`
- **Implementation Summary**: See `STRUCTURE_SUMMARY.md`
- **This Guide**: `QUICK_START.md`

## Support

For issues or questions:
1. Check `lib/ARCHITECTURE.md` for design details
2. Review stack implementations in `lib/stacks/`
3. Check AWS CDK documentation: https://docs.aws.amazon.com/cdk/

## Next Steps

1. Deploy foundation layer (Secrets + Messaging)
2. Deploy platform layer (Database + Monitoring + Certificates)
3. Deploy application layer (API + Web + CRUD Blueprint)
4. Configure Datadog integration
5. Set up CI/CD workflows

