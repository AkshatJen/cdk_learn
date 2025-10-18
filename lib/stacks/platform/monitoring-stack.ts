import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';

export interface MonitoringStackProps extends cdk.StackProps {
  environment: string;
  datadogApiKeyParameterName: string;
}

/**
 * Platform Layer: Monitoring Stack
 * 
 * Provides observability infrastructure with Datadog integration.
 * - CloudWatch Log Groups for centralized logging
 * - CloudWatch Dashboards for visualization
 * - Datadog integration for metrics, logs, and RUM
 * - Alert configuration placeholders
 * 
 * Stateless resource - can be redeployed frequently.
 */
export class MonitoringStack extends cdk.Stack {
  public readonly apiLogGroup: logs.LogGroup;
  public readonly databaseLogGroup: logs.LogGroup;
  public readonly applicationLogGroup: logs.LogGroup;
  public readonly dashboard: cloudwatch.Dashboard;

  constructor(scope: Construct, id: string, props: MonitoringStackProps) {
    super(scope, id, props);

    const environment = props.environment;

    // ============ Log Groups ============
    this.apiLogGroup = new logs.LogGroup(this, 'ApiLogGroup', {
      logGroupName: `/ciab/${environment}/api`,
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    this.databaseLogGroup = new logs.LogGroup(this, 'DatabaseLogGroup', {
      logGroupName: `/ciab/${environment}/database`,
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    this.applicationLogGroup = new logs.LogGroup(this, 'ApplicationLogGroup', {
      logGroupName: `/ciab/${environment}/application`,
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ============ CloudWatch Dashboard ============
    this.dashboard = new cloudwatch.Dashboard(this, 'CiabDashboard', {
      dashboardName: `ciab-${environment}-dashboard`,
    });

    // Add placeholder widgets
    this.dashboard.addWidgets(
      new cloudwatch.TextWidget({
        markdown: `# CIAB Infrastructure - ${environment.toUpperCase()}`,
        width: 24,
        height: 1,
      })
    );

    this.dashboard.addWidgets(
      new cloudwatch.TextWidget({
        markdown: '## Observability Status\n- **Logs**: CloudWatch Logs\n- **Metrics**: CloudWatch Metrics\n- **Traces**: Datadog APM\n- **RUM**: Datadog RUM',
        width: 12,
        height: 4,
      }),
      new cloudwatch.TextWidget({
        markdown: '## Key Resources\n- API Log Group: ' + this.apiLogGroup.logGroupName + '\n- Database Log Group: ' + this.databaseLogGroup.logGroupName + '\n- Application Log Group: ' + this.applicationLogGroup.logGroupName,
        width: 12,
        height: 4,
      })
    );

    // ============ Outputs ============
    new cdk.CfnOutput(this, 'ApiLogGroupName', {
      value: this.apiLogGroup.logGroupName,
      exportName: `${this.stackName}-ApiLogGroupName`,
      description: 'API Log Group Name',
    });

    new cdk.CfnOutput(this, 'DatabaseLogGroupName', {
      value: this.databaseLogGroup.logGroupName,
      exportName: `${this.stackName}-DatabaseLogGroupName`,
      description: 'Database Log Group Name',
    });

    new cdk.CfnOutput(this, 'ApplicationLogGroupName', {
      value: this.applicationLogGroup.logGroupName,
      exportName: `${this.stackName}-ApplicationLogGroupName`,
      description: 'Application Log Group Name',
    });

    new cdk.CfnOutput(this, 'DashboardUrl', {
      value: `https://console.aws.amazon.com/cloudwatch/home?region=${this.region}#dashboards:name=${this.dashboard.dashboardName}`,
      exportName: `${this.stackName}-DashboardUrl`,
      description: 'CloudWatch Dashboard URL',
    });
  }
}

