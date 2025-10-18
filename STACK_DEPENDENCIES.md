# CIAB Stack Dependencies and Deployment Order

## Dependency Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                    FOUNDATION LAYER                             │
│                  (Deploy First - Rarely Changes)                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────┐             │
│  │  SecretsStack    │         │ MessagingStack   │             │
│  │  ✓ DB Secrets    │         │ ✓ SNS Topics     │             │
│  │  ✓ API Keys      │         │ ✓ SQS Queues     │             │
│  │  ✓ Datadog Key   │         │ ✓ DLQs           │             │
│  └────────┬─────────┘         └────────┬─────────┘             │
│           │                            │                       │
│           └────────────┬───────────────┘                       │
│                        │                                       │
└────────────────────────┼───────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PLATFORM LAYER                               │
│              (Deploy Second - Occasionally Changes)             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │ DatabaseStack    │  │ MonitoringStack  │  │CertificateS. │ │
│  │ ✓ Aurora DB      │  │ ✓ CloudWatch Logs│  │ ✓ ACM Cert   │ │
│  │ ✓ VPC Integration│  │ ✓ Dashboards     │  │ ✓ Route53    │ │
│  │ ✓ Backups        │  │ ✓ Datadog Config │  │              │ │
│  └────────┬─────────┘  └────────┬─────────┘  └──────────────┘ │
│           │                     │                              │
│           └─────────────┬───────┘                              │
│                         │                                      │
└─────────────────────────┼──────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                  APPLICATION LAYER                              │
│            (Deploy Third - Frequently Changes)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │ ApiComputeStack  │  │ ApiIngressStack  │  │  WebStack    │ │
│  │ ✓ ECS Cluster    │  │ ✓ API Gateway    │  │ ✓ S3 Bucket  │ │
│  │ ✓ Fargate        │  │ ✓ NLB            │  │ ✓ CloudFront │ │
│  └────────┬─────────┘  └──────────────────┘  └──────────────┘ │
│           │                                                    │
│           └────────────────┬─────────────────────────────────┐ │
│                            │                                 │ │
│                            ▼                                 │ │
│                  ┌──────────────────────┐                    │ │
│                  │ CrudBlueprintStack   │                    │ │
│                  │ ✓ NestJS Service     │                    │ │
│                  │ ✓ DB Integration     │                    │ │
│                  │ ✓ Messaging          │                    │ │
│                  │ ✓ Datadog Monitoring │                    │ │
│                  └──────────────────────┘                    │ │
│                                                              │ │
└──────────────────────────────────────────────────────────────┘ │
```

## Deployment Order

### Phase 1: Foundation Layer (Deploy First)

**Step 1.1: Deploy SecretsStack**
```bash
npm run cdk -- deploy SecretsStack-{environment} --context environment={environment}
```
- Creates Secrets Manager secret for DB credentials
- Creates SSM Parameters for API keys and Datadog API key
- Exports: `dbSecretArn`, `apiKeyParameterName`, `datadogApiKeyParameterName`

**Step 1.2: Deploy MessagingStack**
```bash
npm run cdk -- deploy MessagingStack-{environment} --context environment={environment}
```
- Creates SNS topics for events
- Creates SQS queues with DLQs
- Exports: Topic ARNs and Queue URLs

### Phase 2: Platform Layer (Deploy Second)

**Step 2.1: Deploy DatabaseStack**
```bash
npm run cdk -- deploy DatabaseStack-{environment} --context environment={environment}
```
- Depends on: SecretsStack
- Creates Aurora PostgreSQL Serverless v2 cluster
- Exports: `clusterEndpoint`, `clusterReadEndpoint`, `clusterResourceId`

**Step 2.2: Deploy MonitoringStack**
```bash
npm run cdk -- deploy MonitoringStack-{environment} --context environment={environment}
```
- Depends on: SecretsStack
- Creates CloudWatch Log Groups
- Creates CloudWatch Dashboard
- Exports: Log group names and dashboard URL

**Step 2.3: Deploy CertificateStack**
```bash
npm run cdk -- deploy CertificateStack-{environment} --context environment={environment}
```
- Independent (no dependencies)
- Creates ACM certificate
- Exports: Certificate ARN and Hosted Zone ID

### Phase 3: Application Layer (Deploy Third)

**Step 3.1: Deploy ApiComputeStack**
```bash
npm run cdk -- deploy ApiComputeStack-{environment} --context environment={environment}
```
- Depends on: MonitoringStack
- Creates ECS Fargate cluster
- Exports: Cluster name and ARN

**Step 3.2: Deploy ApiIngressStack**
```bash
npm run cdk -- deploy ApiIngressStack-{environment} --context environment={environment}
```
- Independent (no dependencies)
- Creates API Gateway and NLB
- Exports: API endpoint and NLB details

**Step 3.3: Deploy WebStack**
```bash
npm run cdk -- deploy WebStack-{environment} --context environment={environment}
```
- Independent (no dependencies)
- Creates S3 bucket and CloudFront distribution
- Exports: Bucket name and distribution domain

**Step 3.4: Deploy CrudBlueprintStack**
```bash
npm run cdk -- deploy CrudBlueprintStack-{environment} --context environment={environment}
```
- Depends on: ApiComputeStack, DatabaseStack, MessagingStack
- Creates ECS Fargate service with NestJS CRUD app
- Exports: Service name and ARN

## Deploy All at Once

To deploy all stacks in the correct order:

```bash
npm run cdk -- deploy --context environment={environment}
```

CDK will automatically handle the dependency order.

## Dependency Details

### SecretsStack Dependencies
- **None** (Foundation layer, no dependencies)

### MessagingStack Dependencies
- **None** (Foundation layer, no dependencies)

### DatabaseStack Dependencies
- **SecretsStack** (needs DB credentials secret)

### MonitoringStack Dependencies
- **SecretsStack** (needs Datadog API key parameter)

### CertificateStack Dependencies
- **None** (Independent)

### ApiComputeStack Dependencies
- **MonitoringStack** (needs log group name)

### ApiIngressStack Dependencies
- **None** (Independent)

### WebStack Dependencies
- **None** (Independent)

### CrudBlueprintStack Dependencies
- **ApiComputeStack** (needs ECS cluster)
- **DatabaseStack** (needs DB endpoint and secret)
- **MessagingStack** (needs SNS topics and SQS queues)

## Shared Infrastructure

**VpcConstruct** (Shared across all stacks)
- Created automatically when needed
- Provides VPC with public/private subnets
- Used by: DatabaseStack, ApiComputeStack, CrudBlueprintStack

## Rollback Strategy

If deployment fails:

1. **Foundation Layer Failure**
   - Fix the issue in the stack
   - Redeploy the failed stack
   - Platform and Application layers will be unaffected

2. **Platform Layer Failure**
   - Fix the issue in the stack
   - Redeploy the failed stack
   - Application layer may need redeployment if dependencies changed

3. **Application Layer Failure**
   - Fix the issue in the stack
   - Redeploy the failed stack
   - Foundation and Platform layers are unaffected

## Deletion Order (Reverse)

To safely delete stacks:

```bash
# Delete in reverse order
npm run cdk -- destroy CrudBlueprintStack-{environment}
npm run cdk -- destroy WebStack-{environment}
npm run cdk -- destroy ApiIngressStack-{environment}
npm run cdk -- destroy ApiComputeStack-{environment}
npm run cdk -- destroy CertificateStack-{environment}
npm run cdk -- destroy MonitoringStack-{environment}
npm run cdk -- destroy DatabaseStack-{environment}
npm run cdk -- destroy MessagingStack-{environment}
npm run cdk -- destroy SecretsStack-{environment}
```

Or delete all at once (CDK handles reverse order):

```bash
npm run cdk -- destroy --context environment={environment}
```

## Cross-Stack References

Stacks communicate via:

1. **Stack Outputs**: Exported values available to other stacks
2. **Environment Variables**: Passed through stack properties
3. **AWS Resources**: Direct references to AWS resources

Example:
```typescript
// CrudBlueprintStack receives outputs from other stacks
const crudBlueprintStack = new CrudBlueprintStack(app, 'CrudBlueprintStack', {
  dbEndpoint: databaseStack.clusterEndpoint,
  dbSecretArn: secretsStack.dbSecretArn,
  orderEventsTopicArn: messagingStack.orderEventsTopic.topicArn,
  // ... more properties
});
```

## Environment-Specific Deployment

Each environment has its own stack instances:

```
Development:
- ciab-secrets-development
- ciab-messaging-development
- ciab-database-development
- ciab-monitoring-development
- ciab-certificate-development
- ciab-api-compute-development
- ciab-api-ingress-development
- ciab-web-development
- ciab-crud-blueprint-development

Staging:
- ciab-secrets-staging
- ciab-messaging-staging
- ... (same pattern)

Production:
- ciab-secrets-production
- ciab-messaging-production
- ... (same pattern)
```

## Monitoring Deployment Progress

```bash
# Watch stack events
aws cloudformation describe-stack-events \
  --stack-name ciab-secrets-development \
  --query 'StackEvents[0:20]'

# Check stack status
aws cloudformation describe-stacks \
  --stack-name ciab-secrets-development \
  --query 'Stacks[0].StackStatus'
```

