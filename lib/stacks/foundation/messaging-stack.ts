import * as cdk from 'aws-cdk-lib';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { SqsSubscription } from 'aws-cdk-lib/aws-sns-subscriptions';
import { Construct } from 'constructs';

export interface MessagingStackProps extends cdk.StackProps {
  environment: string;
}

/**
 * Foundation Layer: Messaging Stack
 *
 * Provides reliable async communication infrastructure.
 * - SNS topics for event publishing
 * - SQS queues with Dead Letter Queues (DLQs) for reliable processing
 *
 * Stateful resource - rarely changes, deletion protection recommended for production.
 */
export class MessagingStack extends cdk.Stack {
  public readonly orderEventsTopic: sns.Topic;
  public readonly userEventsTopic: sns.Topic;
  public readonly orderProcessingQueue: sqs.Queue;
  public readonly orderProcessingDlq: sqs.Queue;
  public readonly notificationQueue: sqs.Queue;
  public readonly notificationDlq: sqs.Queue;

  constructor(scope: Construct, id: string, props: MessagingStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ SNS Topics ============
    this.orderEventsTopic = new sns.Topic(this, 'OrderEventsTopic', {
      displayName: `Order Events - ${environment}`,
      topicName: `ciab-order-events-${environment}`,
    });

    this.userEventsTopic = new sns.Topic(this, 'UserEventsTopic', {
      displayName: `User Events - ${environment}`,
      topicName: `ciab-user-events-${environment}`,
    });

    // ============ SQS Queues with DLQs ============
    // Order Processing Queue
    this.orderProcessingDlq = new sqs.Queue(this, 'OrderProcessingDlq', {
      queueName: `ciab-order-processing-dlq-${environment}`,
      retentionPeriod: cdk.Duration.days(14),
    });

    this.orderProcessingQueue = new sqs.Queue(this, 'OrderProcessingQueue', {
      queueName: `ciab-order-processing-${environment}`,
      visibilityTimeout: cdk.Duration.seconds(300),
      retentionPeriod: cdk.Duration.days(4),
      deadLetterQueue: {
        queue: this.orderProcessingDlq,
        maxReceiveCount: 3,
      },
    });

    // Notification Queue
    this.notificationDlq = new sqs.Queue(this, 'NotificationDlq', {
      queueName: `ciab-notification-dlq-${environment}`,
      retentionPeriod: cdk.Duration.days(14),
    });

    this.notificationQueue = new sqs.Queue(this, 'NotificationQueue', {
      queueName: `ciab-notification-${environment}`,
      visibilityTimeout: cdk.Duration.seconds(60),
      retentionPeriod: cdk.Duration.days(4),
      deadLetterQueue: {
        queue: this.notificationDlq,
        maxReceiveCount: 3,
      },
    });

    // ============ Topic Subscriptions ============
    this.orderEventsTopic.addSubscription(
      new SqsSubscription(this.orderProcessingQueue)
    );

    this.userEventsTopic.addSubscription(
      new SqsSubscription(this.notificationQueue)
    );

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'OrderEventsTopicArn', {
      value: this.orderEventsTopic.topicArn,
      exportName: `${this.stackName}-OrderEventsTopicArn`,
      description: 'ARN of Order Events SNS Topic',
    });

    new cdk.CfnOutput(this, 'UserEventsTopicArn', {
      value: this.userEventsTopic.topicArn,
      exportName: `${this.stackName}-UserEventsTopicArn`,
      description: 'ARN of User Events SNS Topic',
    });

    new cdk.CfnOutput(this, 'OrderProcessingQueueUrl', {
      value: this.orderProcessingQueue.queueUrl,
      exportName: `${this.stackName}-OrderProcessingQueueUrl`,
      description: 'URL of Order Processing SQS Queue',
    });

    new cdk.CfnOutput(this, 'OrderProcessingQueueArn', {
      value: this.orderProcessingQueue.queueArn,
      exportName: `${this.stackName}-OrderProcessingQueueArn`,
      description: 'ARN of Order Processing SQS Queue',
    });

    new cdk.CfnOutput(this, 'NotificationQueueUrl', {
      value: this.notificationQueue.queueUrl,
      exportName: `${this.stackName}-NotificationQueueUrl`,
      description: 'URL of Notification SQS Queue',
    });

    new cdk.CfnOutput(this, 'NotificationQueueArn', {
      value: this.notificationQueue.queueArn,
      exportName: `${this.stackName}-NotificationQueueArn`,
      description: 'ARN of Notification SQS Queue',
    });
  }
}
