import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import { Construct } from 'constructs';

export interface ApiIngressStackProps extends cdk.StackProps {
  environment: string;
  vpc: ec2.Vpc;
}

/**
 * Application Layer: API Ingress Stack
 *
 * Provides API Gateway and load balancing for API services.
 * - API Gateway for REST API endpoints
 * - Network Load Balancer for VPC Link
 * - Separated from compute for independent scaling
 *
 * Stateless resource - can be redeployed frequently.
 */
export class ApiIngressStack extends cdk.Stack {
  public readonly api: apigateway.RestApi;
  public readonly nlb: elbv2.NetworkLoadBalancer;

  constructor(scope: Construct, id: string, props: ApiIngressStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ Network Load Balancer ============
    this.nlb = new elbv2.NetworkLoadBalancer(this, 'ApiNlb', {
      vpc: props.vpc,
      internetFacing: false,
      loadBalancerName: `ciab-api-nlb-${environment}`,
    });

    // ============ API Gateway ============
    this.api = new apigateway.RestApi(this, 'ApiGateway', {
      restApiName: `ciab-api-${environment}`,
      description: `CIAB API Gateway - ${environment}`,
      cloudWatchRole: true,
      deployOptions: {
        stageName: environment,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
        metricsEnabled: true,
      },
    });

    // Add a placeholder resource
    const healthResource = this.api.root.addResource('health');
    healthResource.addMethod(
      'GET',
      new apigateway.MockIntegration({
        integrationResponses: [
          {
            statusCode: '200',
            responseTemplates: {
              'application/json': '{"status": "healthy"}',
            },
          },
        ],
      }),
      {
        methodResponses: [{ statusCode: '200' }],
      }
    );

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: this.api.url,
      exportName: `${this.stackName}-ApiEndpoint`,
      description: 'API Gateway Endpoint URL',
    });

    new cdk.CfnOutput(this, 'ApiId', {
      value: this.api.restApiId,
      exportName: `${this.stackName}-ApiId`,
      description: 'API Gateway ID',
    });

    new cdk.CfnOutput(this, 'NlbArn', {
      value: this.nlb.loadBalancerArn,
      exportName: `${this.stackName}-NlbArn`,
      description: 'Network Load Balancer ARN',
    });

    new cdk.CfnOutput(this, 'NlbDnsName', {
      value: this.nlb.loadBalancerDnsName,
      exportName: `${this.stackName}-NlbDnsName`,
      description: 'Network Load Balancer DNS Name',
    });
  }
}
