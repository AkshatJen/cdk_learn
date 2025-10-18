import * as cdk from 'aws-cdk-lib';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';

export interface DatabaseStackProps extends cdk.StackProps {
  environment: string;
  vpc: ec2.Vpc;
  dbSecretArn: string;
}

/**
 * Platform Layer: Database Stack
 *
 * Provides Aurora PostgreSQL Serverless v2 database.
 * - VPC-integrated for security
 * - Deletion protection in production
 * - Secrets Manager integration for credentials
 * - Automated backups and monitoring
 *
 * Stateful resource - critical data persistence, deletion protection required for production.
 */
export class DatabaseStack extends cdk.Stack {
  public readonly cluster: rds.DatabaseCluster;
  public readonly clusterEndpoint: string;
  public readonly clusterReadEndpoint: string;
  public readonly clusterResourceId: string;

  constructor(scope: Construct, id: string, props: DatabaseStackProps) {
    super(scope, id, props);

    const environment = props.environment;
    const isProd = environment === 'production';

    // Retrieve the secret created in SecretsStack
    const dbSecret = secretsmanager.Secret.fromSecretPartialArn(
      this,
      'DbSecret',
      props.dbSecretArn
    );

    // Security group for database
    const dbSecurityGroup = new ec2.SecurityGroup(this, 'DbSecurityGroup', {
      vpc: props.vpc,
      description: `Security group for Aurora database - ${environment}`,
      allowAllOutbound: true,
    });

    // Allow inbound from application security group (will be added by application stack)
    dbSecurityGroup.addIngressRule(
      ec2.Peer.ipv4(props.vpc.vpcCidrBlock),
      ec2.Port.tcp(5432),
      'Allow PostgreSQL from VPC'
    );

    // Aurora PostgreSQL Serverless v2 Cluster
    this.cluster = new rds.DatabaseCluster(this, 'AuroraCluster', {
      engine: rds.DatabaseClusterEngine.auroraPostgres({
        version: rds.AuroraPostgresEngineVersion.VER_16_1,
      }),
      credentials: rds.Credentials.fromSecret(dbSecret),
      writer: rds.ClusterInstance.serverlessV2('writer', {
        publiclyAccessible: false,
      }),
      readers: [
        rds.ClusterInstance.serverlessV2('reader1', {
          publiclyAccessible: false,
        }),
      ],
      vpc: props.vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
      },
      securityGroups: [dbSecurityGroup],
      backup: {
        retention: cdk.Duration.days(isProd ? 30 : 7),
        preferredWindow: '03:00-04:00',
      },
      deletionProtection: isProd,
      storageEncrypted: true,
      defaultDatabaseName: 'ciabdb',
      removalPolicy: isProd
        ? cdk.RemovalPolicy.RETAIN
        : cdk.RemovalPolicy.DESTROY,
      cloudwatchLogsExports: ['postgresql'],
    });

    this.clusterEndpoint = this.cluster.clusterEndpoint.hostname;
    this.clusterReadEndpoint =
      this.cluster.clusterReadEndpoint?.hostname || this.clusterEndpoint;
    this.clusterResourceId = this.cluster.clusterResourceIdentifier;

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'ClusterEndpoint', {
      value: this.clusterEndpoint,
      exportName: `${this.stackName}-ClusterEndpoint`,
      description: 'Aurora Cluster Write Endpoint',
    });

    new cdk.CfnOutput(this, 'ClusterReadEndpoint', {
      value: this.clusterReadEndpoint,
      exportName: `${this.stackName}-ClusterReadEndpoint`,
      description: 'Aurora Cluster Read Endpoint',
    });

    new cdk.CfnOutput(this, 'ClusterResourceId', {
      value: this.clusterResourceId,
      exportName: `${this.stackName}-ClusterResourceId`,
      description: 'Aurora Cluster Resource ID',
    });

    new cdk.CfnOutput(this, 'DbSecurityGroupId', {
      value: dbSecurityGroup.securityGroupId,
      exportName: `${this.stackName}-DbSecurityGroupId`,
      description: 'Database Security Group ID',
    });
  }
}
