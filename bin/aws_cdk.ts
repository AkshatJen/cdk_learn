#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { getEnvironmentConfig } from '../lib/config/environment-config';
import {
  VpcStack,
  SecretsStack,
  MessagingStack,
  DatabaseStack,
  MonitoringStack,
  CertificateStack,
  ApiComputeStack,
  ApiIngressStack,
  WebStack,
  CrudBlueprintStack,
} from '../lib/stacks';

const app = new cdk.App();

// Get environment from context or default to 'development'
const environment = app.node.tryGetContext('environment') || 'development';
const config = getEnvironmentConfig(environment);

const env = {
  account: config.account,
  region: config.region,
};

// ============ Foundation Layer ============
// Secrets Stack - manages runtime secrets and config parameters
const secretsStack = new SecretsStack(app, `SecretsStack-${environment}`, {
  environment,
  env,
  stackName: `ciab-secrets-${environment}`,
});

// Messaging Stack - SNS topics and SQS queues
const messagingStack = new MessagingStack(
  app,
  `MessagingStack-${environment}`,
  {
    environment,
    env,
    stackName: `ciab-messaging-${environment}`,
  }
);

// ============ Shared Infrastructure ============
// VPC Stack - shared across all stacks
const vpcStack = new VpcStack(app, `VpcStack-${environment}`, {
  environment,
  cidrBlock: config.vpcCidr,
  env,
  stackName: `ciab-vpc-${environment}`,
});

// ============ Platform Layer ============
// Database Stack - Aurora PostgreSQL Serverless v2
const databaseStack = new DatabaseStack(app, `DatabaseStack-${environment}`, {
  environment,
  vpc: vpcStack.vpc,
  dbSecretArn: secretsStack.dbSecretArn,
  env,
  stackName: `ciab-database-${environment}`,
});
databaseStack.addDependency(secretsStack);
databaseStack.addDependency(vpcStack);

// Monitoring Stack - CloudWatch and Datadog integration
const monitoringStack = new MonitoringStack(
  app,
  `MonitoringStack-${environment}`,
  {
    environment,
    datadogApiKeyParameterName: secretsStack.datadogApiKeyParameterName,
    env,
    stackName: `ciab-monitoring-${environment}`,
  }
);
monitoringStack.addDependency(secretsStack);

// Certificate Stack - ACM and Route53
const certificateStack = new CertificateStack(
  app,
  `CertificateStack-${environment}`,
  {
    environment,
    domainName: config.domainName,
    hostedZoneId: config.hostedZoneId,
    env,
    stackName: `ciab-certificate-${environment}`,
  }
);

// ============ Application Layer ============
// API Compute Stack - ECS cluster
const apiComputeStack = new ApiComputeStack(
  app,
  `ApiComputeStack-${environment}`,
  {
    environment,
    vpc: vpcStack.vpc,
    apiLogGroupName: monitoringStack.apiLogGroup.logGroupName,
    env,
    stackName: `ciab-api-compute-${environment}`,
  }
);
apiComputeStack.addDependency(monitoringStack);
apiComputeStack.addDependency(vpcStack);

// API Ingress Stack - API Gateway and NLB
const apiIngressStack = new ApiIngressStack(
  app,
  `ApiIngressStack-${environment}`,
  {
    environment,
    vpc: vpcStack.vpc,
    env,
    stackName: `ciab-api-ingress-${environment}`,
  }
);
apiIngressStack.addDependency(vpcStack);

// Web Stack - Next.js via CloudFront
const webStack = new WebStack(app, `WebStack-${environment}`, {
  environment,
  env,
  stackName: `ciab-web-${environment}`,
});

// CRUD Blueprint Stack - NestJS CRUD service
const crudBlueprintStack = new CrudBlueprintStack(
  app,
  `CrudBlueprintStack-${environment}`,
  {
    environment,
    vpc: vpcStack.vpc,
    cluster: apiComputeStack.cluster,
    dbEndpoint: databaseStack.clusterEndpoint,
    dbSecretArn: secretsStack.dbSecretArn,
    orderEventsTopicArn: messagingStack.orderEventsTopic.topicArn,
    userEventsTopicArn: messagingStack.userEventsTopic.topicArn,
    orderProcessingQueueUrl: messagingStack.orderProcessingQueue.queueUrl,
    orderProcessingQueueArn: messagingStack.orderProcessingQueue.queueArn,
    notificationQueueUrl: messagingStack.notificationQueue.queueUrl,
    notificationQueueArn: messagingStack.notificationQueue.queueArn,
    env,
    stackName: `ciab-crud-blueprint-${environment}`,
  }
);
crudBlueprintStack.addDependency(apiComputeStack);
crudBlueprintStack.addDependency(databaseStack);
crudBlueprintStack.addDependency(messagingStack);
crudBlueprintStack.addDependency(vpcStack);

app.synth();
