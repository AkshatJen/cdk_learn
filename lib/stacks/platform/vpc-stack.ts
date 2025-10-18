import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';
import { VpcConstruct } from '../../constructs/vpc-construct';

export interface VpcStackProps extends cdk.StackProps {
  environment: string;
  cidrBlock?: string;
}

/**
 * Platform Layer: VPC Stack
 *
 * Provides a shared VPC for all infrastructure.
 * - Public and private subnets across multiple AZs
 * - NAT Gateway for private subnet egress
 * - VPC Flow Logs for monitoring
 *
 * Stateful resource - critical networking infrastructure.
 */
export class VpcStack extends cdk.Stack {
  public readonly vpc: ec2.Vpc;

  constructor(scope: Construct, id: string, props: VpcStackProps) {
    super(scope, id, props);

    const vpcConstruct = new VpcConstruct(this, 'VpcConstruct', {
      environment: props.environment,
      cidrBlock: props.cidrBlock,
    });

    this.vpc = vpcConstruct.vpc;
  }
}

