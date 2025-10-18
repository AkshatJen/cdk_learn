import * as cdk from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Construct } from 'constructs';

export interface CertificateStackProps extends cdk.StackProps {
  environment: string;
  domainName?: string;
  hostedZoneId?: string;
}

/**
 * Platform Layer: Certificate Stack
 *
 * Manages SSL/TLS certificates and domain configuration.
 * - ACM certificates for HTTPS
 * - Route53 DNS records (if hosted zone provided)
 * - Support for staging and production domains
 *
 * Stateful resource - certificates have long lifespans, deletion protection recommended.
 */
export class CertificateStack extends cdk.Stack {
  public readonly certificate?: acm.Certificate;
  public readonly hostedZone?: route53.IHostedZone;

  constructor(scope: Construct, id: string, props: CertificateStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ ACM Certificate ============
    if (props.domainName) {
      this.certificate = new acm.Certificate(this, 'Certificate', {
        domainName: props.domainName,
        validation: acm.CertificateValidation.fromDns(),
        subjectAlternativeNames: [
          `*.${props.domainName}`,
          `api.${props.domainName}`,
          `web.${props.domainName}`,
        ],
      });

      new cdk.CfnOutput(this, 'CertificateArn', {
        value: this.certificate.certificateArn,
        exportName: `${this.stackName}-CertificateArn`,
        description: 'ACM Certificate ARN',
      });
    }

    // ============ Route53 Hosted Zone ============
    if (props.hostedZoneId) {
      this.hostedZone = route53.HostedZone.fromHostedZoneAttributes(
        this,
        'HostedZone',
        {
          hostedZoneId: props.hostedZoneId,
          zoneName: props.domainName || 'example.com',
        }
      );

      new cdk.CfnOutput(this, 'HostedZoneId', {
        value: this.hostedZone.hostedZoneId,
        exportName: `${this.stackName}-HostedZoneId`,
        description: 'Route53 Hosted Zone ID',
      });
    }

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'Environment', {
      value: environment,
      exportName: `${this.stackName}-Environment`,
      description: 'Deployment Environment',
    });

    if (props.domainName) {
      new cdk.CfnOutput(this, 'DomainName', {
        value: props.domainName,
        exportName: `${this.stackName}-DomainName`,
        description: 'Primary Domain Name',
      });
    }
  }
}
