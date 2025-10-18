import * as cdk from 'aws-cdk-lib';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export interface CrudBlueprintStackProps extends cdk.StackProps {
  environment: string;
  vpc: ec2.Vpc;
  cluster: ecs.Cluster;
  dbEndpoint: string;
  dbSecretArn: string;
  orderEventsTopicArn: string;
  userEventsTopicArn: string;
  orderProcessingQueueUrl: string;
  orderProcessingQueueArn: string;
  notificationQueueUrl: string;
  notificationQueueArn: string;
}

/**
 * Application Layer: CRUD Blueprint Stack
 *
 * Demonstrates Domain-Driven Design principles with a NestJS CRUD service.
 * - ECS Fargate task definition
 * - Integration with Aurora PostgreSQL
 * - SNS/SQS messaging integration
 * - Datadog monitoring integration
 *
 * Stateless resource - can be redeployed frequently.
 */
export class CrudBlueprintStack extends cdk.Stack {
  public readonly taskDefinition: ecs.FargateTaskDefinition;
  public readonly service: ecs.FargateService;

  constructor(scope: Construct, id: string, props: CrudBlueprintStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ Task Execution Role ============
    const executionRole = new iam.Role(this, 'ExecutionRole', {
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName(
          'service-role/AmazonECSTaskExecutionRolePolicy'
        ),
      ],
    });

    // ============ Task Role ============
    const taskRole = new iam.Role(this, 'TaskRole', {
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
    });

    // Grant permissions to access secrets
    taskRole.addToPrincipalPolicy(
      new iam.PolicyStatement({
        actions: ['secretsmanager:GetSecretValue'],
        resources: [props.dbSecretArn],
      })
    );

    // Grant permissions to publish to SNS topics
    taskRole.addToPrincipalPolicy(
      new iam.PolicyStatement({
        actions: ['sns:Publish'],
        resources: [props.orderEventsTopicArn, props.userEventsTopicArn],
      })
    );

    // Grant permissions to consume from SQS queues
    taskRole.addToPrincipalPolicy(
      new iam.PolicyStatement({
        actions: [
          'sqs:ReceiveMessage',
          'sqs:DeleteMessage',
          'sqs:GetQueueAttributes',
        ],
        resources: [props.orderProcessingQueueArn, props.notificationQueueArn],
      })
    );

    // ============ Task Definition ============
    this.taskDefinition = new ecs.FargateTaskDefinition(
      this,
      'CrudBlueprintTaskDef',
      {
        memoryLimitMiB: 512,
        cpu: 256,
        executionRole,
        taskRole,
      }
    );

    // Add container (placeholder - actual image would be provided)
    this.taskDefinition.addContainer('CrudBlueprintContainer', {
      image: ecs.ContainerImage.fromRegistry('nginx:latest'),
      logging: ecs.LogDriver.awsLogs({
        streamPrefix: 'crud-blueprint',
      }),
      environment: {
        ENVIRONMENT: environment,
        DB_HOST: props.dbEndpoint,
        ORDER_EVENTS_TOPIC_ARN: props.orderEventsTopicArn,
        USER_EVENTS_TOPIC_ARN: props.userEventsTopicArn,
        ORDER_PROCESSING_QUEUE_URL: props.orderProcessingQueueUrl,
        NOTIFICATION_QUEUE_URL: props.notificationQueueUrl,
      },
    });

    // ============ Fargate Service ============
    this.service = new ecs.FargateService(this, 'CrudBlueprintService', {
      cluster: props.cluster,
      taskDefinition: this.taskDefinition,
      desiredCount: 1,
      serviceName: `ciab-crud-blueprint-${environment}`,
      assignPublicIp: false,
    });

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'ServiceName', {
      value: this.service.serviceName,
      exportName: `${this.stackName}-ServiceName`,
      description: 'ECS Service Name',
    });

    new cdk.CfnOutput(this, 'ServiceArn', {
      value: this.service.serviceArn,
      exportName: `${this.stackName}-ServiceArn`,
      description: 'ECS Service ARN',
    });

    new cdk.CfnOutput(this, 'TaskDefinitionArn', {
      value: this.taskDefinition.taskDefinitionArn,
      exportName: `${this.stackName}-TaskDefinitionArn`,
      description: 'ECS Task Definition ARN',
    });
  }
}
