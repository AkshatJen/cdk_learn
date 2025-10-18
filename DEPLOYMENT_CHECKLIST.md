# CIAB Infrastructure - Deployment Checklist

## Pre-Deployment Checklist

### Environment Setup
- [ ] AWS Account created and configured
- [ ] AWS CLI installed and configured
- [ ] AWS CDK CLI installed (`npm install -g aws-cdk`)
- [ ] Node.js 18+ installed
- [ ] npm or yarn package manager available
- [ ] Git repository initialized

### AWS Permissions
- [ ] IAM user/role has CloudFormation permissions
- [ ] IAM user/role has EC2 permissions (VPC, security groups)
- [ ] IAM user/role has RDS permissions
- [ ] IAM user/role has ECS permissions
- [ ] IAM user/role has S3 permissions
- [ ] IAM user/role has CloudWatch permissions
- [ ] IAM user/role has Secrets Manager permissions
- [ ] IAM user/role has SNS/SQS permissions
- [ ] IAM user/role has ACM permissions
- [ ] IAM user/role has Route53 permissions (if using custom domain)

### Environment Variables
- [ ] `AWS_ACCOUNT_ID` set
- [ ] `AWS_REGION` set (e.g., us-east-1)
- [ ] `HOSTED_ZONE_ID` set (if using custom domain)

### Project Setup
- [ ] Repository cloned
- [ ] `npm install` completed
- [ ] `npm run build` successful
- [ ] No TypeScript errors
- [ ] All tests passing (if applicable)

## Development Environment Deployment

### Phase 1: Foundation Layer
- [ ] Review `lib/stacks/foundation/secrets-stack.ts`
- [ ] Review `lib/stacks/foundation/messaging-stack.ts`
- [ ] Deploy SecretsStack
  ```bash
  npm run cdk -- deploy SecretsStack-development --context environment=development
  ```
- [ ] Verify SecretsStack outputs
- [ ] Deploy MessagingStack
  ```bash
  npm run cdk -- deploy MessagingStack-development --context environment=development
  ```
- [ ] Verify MessagingStack outputs

### Phase 2: Platform Layer
- [ ] Review `lib/stacks/platform/database-stack.ts`
- [ ] Review `lib/stacks/platform/monitoring-stack.ts`
- [ ] Review `lib/stacks/platform/certificate-stack.ts`
- [ ] Deploy DatabaseStack
  ```bash
  npm run cdk -- deploy DatabaseStack-development --context environment=development
  ```
- [ ] Verify database is accessible
- [ ] Deploy MonitoringStack
  ```bash
  npm run cdk -- deploy MonitoringStack-development --context environment=development
  ```
- [ ] Verify CloudWatch Log Groups created
- [ ] Deploy CertificateStack (optional for dev)
  ```bash
  npm run cdk -- deploy CertificateStack-development --context environment=development
  ```

### Phase 3: Application Layer
- [ ] Review `lib/stacks/application/api-compute-stack.ts`
- [ ] Review `lib/stacks/application/api-ingress-stack.ts`
- [ ] Review `lib/stacks/application/web-stack.ts`
- [ ] Review `lib/stacks/application/crud-blueprint-stack.ts`
- [ ] Deploy ApiComputeStack
  ```bash
  npm run cdk -- deploy ApiComputeStack-development --context environment=development
  ```
- [ ] Verify ECS cluster created
- [ ] Deploy ApiIngressStack
  ```bash
  npm run cdk -- deploy ApiIngressStack-development --context environment=development
  ```
- [ ] Verify API Gateway endpoint
- [ ] Deploy WebStack
  ```bash
  npm run cdk -- deploy WebStack-development --context environment=development
  ```
- [ ] Verify S3 bucket and CloudFront distribution
- [ ] Deploy CrudBlueprintStack
  ```bash
  npm run cdk -- deploy CrudBlueprintStack-development --context environment=development
  ```
- [ ] Verify ECS service running

### Post-Deployment Verification (Dev)
- [ ] All stacks deployed successfully
- [ ] No failed resources
- [ ] CloudWatch logs accessible
- [ ] Database connectivity verified
- [ ] API Gateway responding to health check
- [ ] S3 bucket accessible
- [ ] CloudFront distribution working

## Staging Environment Deployment

### Pre-Staging Checklist
- [ ] Code reviewed and approved
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Staging AWS account configured
- [ ] Staging environment variables set
- [ ] Backup strategy defined
- [ ] Disaster recovery plan documented

### Staging Deployment
- [ ] Deploy all stacks with approval requirement
  ```bash
  npm run cdk -- deploy --context environment=staging --require-approval=any-change
  ```
- [ ] Review and approve all changes
- [ ] Monitor deployment progress
- [ ] Verify all stacks deployed successfully

### Staging Verification
- [ ] All resources created
- [ ] Database backups configured (14 days)
- [ ] Multi-AZ enabled
- [ ] Deletion protection enabled
- [ ] CloudWatch dashboards accessible
- [ ] Datadog integration configured
- [ ] SSL certificate valid
- [ ] DNS records configured
- [ ] Load testing completed
- [ ] Security scan completed

## Production Environment Deployment

### Pre-Production Checklist
- [ ] Staging environment validated
- [ ] Performance testing completed
- [ ] Security audit passed
- [ ] Cost analysis completed
- [ ] Runbooks created
- [ ] On-call procedures established
- [ ] Rollback plan documented
- [ ] Change management approval obtained
- [ ] Maintenance window scheduled
- [ ] Stakeholders notified

### Production Deployment
- [ ] Deploy all stacks with approval requirement
  ```bash
  npm run cdk -- deploy --context environment=production --require-approval=any-change
  ```
- [ ] Review all changes carefully
- [ ] Approve deployment
- [ ] Monitor deployment closely
- [ ] Have rollback plan ready

### Production Verification
- [ ] All resources created
- [ ] Database backups configured (30 days)
- [ ] Multi-AZ enabled
- [ ] Deletion protection enabled
- [ ] High availability verified
- [ ] Disaster recovery tested
- [ ] Monitoring and alerts active
- [ ] Datadog dashboards configured
- [ ] SSL certificate valid and renewed
- [ ] DNS records propagated
- [ ] Load balancing working
- [ ] Auto-scaling policies active
- [ ] Backup and restore tested

## Post-Deployment Tasks

### Immediate (Day 1)
- [ ] Monitor all stacks for errors
- [ ] Check CloudWatch logs for issues
- [ ] Verify all services responding
- [ ] Test critical workflows
- [ ] Document any issues found

### Short Term (Week 1)
- [ ] Set up monitoring alerts
- [ ] Configure Datadog dashboards
- [ ] Create operational runbooks
- [ ] Train operations team
- [ ] Document known issues

### Medium Term (Month 1)
- [ ] Review and optimize costs
- [ ] Analyze performance metrics
- [ ] Conduct security audit
- [ ] Update documentation
- [ ] Plan improvements

### Long Term (Ongoing)
- [ ] Regular backup testing
- [ ] Disaster recovery drills
- [ ] Security updates
- [ ] Performance optimization
- [ ] Capacity planning

## Troubleshooting

### Deployment Failures
- [ ] Check AWS CloudFormation events
- [ ] Review stack creation logs
- [ ] Verify IAM permissions
- [ ] Check resource quotas
- [ ] Review error messages

### Stack Rollback
- [ ] Identify failed resource
- [ ] Fix the issue
- [ ] Redeploy the stack
- [ ] Verify fix successful

### Resource Issues
- [ ] Check CloudWatch logs
- [ ] Verify security groups
- [ ] Check IAM roles
- [ ] Verify network connectivity
- [ ] Review resource configuration

## Rollback Procedure

If deployment fails or issues arise:

1. [ ] Identify the problem
2. [ ] Stop ongoing deployment
3. [ ] Assess impact
4. [ ] Decide on rollback vs. fix
5. [ ] If rollback needed:
   ```bash
   npm run cdk -- destroy --context environment={env}
   ```
6. [ ] Verify rollback successful
7. [ ] Document incident
8. [ ] Plan remediation

## Sign-Off

- [ ] Development deployment verified by: _________________ Date: _______
- [ ] Staging deployment verified by: _________________ Date: _______
- [ ] Production deployment verified by: _________________ Date: _______

## Notes

```
[Space for deployment notes and observations]
```

---

**Deployment Date**: _______________
**Deployed By**: _______________
**Approved By**: _______________
**Status**: ☐ In Progress ☐ Complete ☐ Rolled Back

