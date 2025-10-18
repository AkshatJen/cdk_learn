import * as cdk from 'aws-cdk-lib';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

export interface SecretsStackProps extends cdk.StackProps {
  environment: string;
}

/**
 * Foundation Layer: Secrets Stack
 * 
 * Manages runtime secrets and configuration parameters.
 * - Secrets Manager for sensitive data (API keys, DB credentials)
 * - Systems Manager Parameter Store for non-sensitive config
 * 
 * Stateful resource - rarely changes, deletion protection recommended for production.
 */
export class SecretsStack extends cdk.Stack {
  public readonly dbSecretArn: string;
  public readonly apiKeyParameterName: string;
  public readonly datadogApiKeyParameterName: string;

  constructor(scope: Construct, id: string, props: SecretsStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // Database credentials secret
    const dbSecret = new secretsmanager.Secret(this, 'DbSecret', {
      description: `Database credentials for ${environment}`,
      secretName: `/ciab/${environment}/db/credentials`,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          username: 'postgres',
        }),
        generateStringKey: 'password',
        passwordLength: 32,
        excludeCharacters: '"@/\\',
      },
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    this.dbSecretArn = dbSecret.secretArn;

    // API Key parameter (placeholder)
    const apiKeyParam = new ssm.StringParameter(this, 'ApiKeyParameter', {
      parameterName: `/ciab/${environment}/api/key`,
      stringValue: 'PLACEHOLDER_API_KEY',
      description: 'API Key for external services',
      tier: ssm.ParameterTier.STANDARD,
    });

    this.apiKeyParameterName = apiKeyParam.parameterName;

    // Datadog API Key parameter
    const datadogApiKeyParam = new ssm.StringParameter(this, 'DatadogApiKeyParameter', {
      parameterName: `/ciab/${environment}/datadog/api-key`,
      stringValue: 'PLACEHOLDER_DATADOG_API_KEY',
      description: 'Datadog API Key for monitoring',
      tier: ssm.ParameterTier.STANDARD,
    });

    this.datadogApiKeyParameterName = datadogApiKeyParam.parameterName;

    // Output stack references
    new cdk.CfnOutput(this, 'DbSecretArn', {
      value: this.dbSecretArn,
      exportName: `${this.stackName}-DbSecretArn`,
      description: 'ARN of database credentials secret',
    });

    new cdk.CfnOutput(this, 'ApiKeyParameterName', {
      value: this.apiKeyParameterName,
      exportName: `${this.stackName}-ApiKeyParameterName`,
      description: 'Name of API Key parameter',
    });

    new cdk.CfnOutput(this, 'DatadogApiKeyParameterName', {
      value: this.datadogApiKeyParameterName,
      exportName: `${this.stackName}-DatadogApiKeyParameterName`,
      description: 'Name of Datadog API Key parameter',
    });
  }
}

