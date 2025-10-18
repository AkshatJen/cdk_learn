import * as cdk from 'aws-cdk-lib';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';

export interface ApiComputeStackProps extends cdk.StackProps {
  environment: string;
  vpc: ec2.Vpc;
  apiLogGroupName: string;
}

/**
 * Application Layer: API Compute Stack
 *
 * Provides ECS Fargate cluster for API services.
 * - ECS cluster for container orchestration
 * - CloudWatch log integration
 * - Auto-scaling configuration
 *
 * Stateless resource - can be redeployed frequently.
 */
export class ApiComputeStack extends cdk.Stack {
  public readonly cluster: ecs.Cluster;
  public readonly logGroup: logs.LogGroup;

  constructor(scope: Construct, id: string, props: ApiComputeStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ Log Group ============
    this.logGroup = logs.LogGroup.fromLogGroupName(
      this,
      'ApiLogGroup',
      props.apiLogGroupName
    ) as logs.LogGroup;

    // ============ ECS Cluster ============
    this.cluster = new ecs.Cluster(this, 'ApiCluster', {
      vpc: props.vpc,
      clusterName: `ciab-api-${environment}`,
      containerInsights: true,
    });

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'ClusterName', {
      value: this.cluster.clusterName,
      exportName: `${this.stackName}-ClusterName`,
      description: 'ECS Cluster Name',
    });

    new cdk.CfnOutput(this, 'ClusterArn', {
      value: this.cluster.clusterArn,
      exportName: `${this.stackName}-ClusterArn`,
      description: 'ECS Cluster ARN',
    });

    new cdk.CfnOutput(this, 'LogGroupName', {
      value: this.logGroup.logGroupName,
      exportName: `${this.stackName}-LogGroupName`,
      description: 'CloudWatch Log Group Name',
    });
  }
}
