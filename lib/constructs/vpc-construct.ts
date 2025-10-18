import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';

export interface VpcConstructProps {
  environment: string;
  cidrBlock?: string;
  maxAzs?: number;
}

/**
 * Shared VPC Construct
 *
 * Provides a reusable VPC configuration for all stacks.
 * - Public and private subnets across multiple AZs
 * - NAT Gateway for private subnet egress
 * - VPC Flow Logs for monitoring
 */
export class VpcConstruct extends Construct {
  public readonly vpc: ec2.Vpc;

  constructor(scope: Construct, id: string, props: VpcConstructProps) {
    super(scope, id);

    const environment = props.environment;
    const cidrBlock = props.cidrBlock || '10.0.0.0/16';
    const maxAzs = props.maxAzs || 2;

    this.vpc = new ec2.Vpc(this, 'Vpc', {
      vpcName: `ciab-vpc-${environment}`,
      cidr: cidrBlock,
      maxAzs,
      natGateways: 1,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: 'Public',
          subnetType: ec2.SubnetType.PUBLIC,
        },
        {
          cidrMask: 24,
          name: 'Private',
          subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
        },
      ],
      enableDnsHostnames: true,
      enableDnsSupport: true,
    });

    // VPC Flow Logs
    new ec2.FlowLog(this, 'VpcFlowLog', {
      resourceType: ec2.FlowLogResourceType.fromVpc(this.vpc),
      trafficType: ec2.FlowLogTrafficType.ALL,
      destination: ec2.FlowLogDestination.toCloudWatchLogs(),
    });
  }
}
