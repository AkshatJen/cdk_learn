/**
 * Environment Configuration
 *
 * Centralized configuration for different deployment environments.
 * Supports: development, staging, production
 */

export interface EnvironmentConfig {
  environment: string;
  account: string;
  region: string;
  vpcCidr: string;
  domainName?: string;
  hostedZoneId?: string;
  enableDatadog: boolean;
  datadogSite?: string;
  deletionProtection: boolean;
  backupRetentionDays: number;
  multiAz: boolean;
  logRetentionDays: number;
}

const configs: Record<string, EnvironmentConfig> = {
  development: {
    environment: 'development',
    account: process.env.AWS_ACCOUNT_ID || '337909753004',
    region: process.env.AWS_REGION || 'us-west-1',
    vpcCidr: '10.0.0.0/16',
    enableDatadog: false,
    deletionProtection: false,
    backupRetentionDays: 7,
    multiAz: false,
    logRetentionDays: 7,
  },
  staging: {
    environment: 'staging',
    account: process.env.AWS_ACCOUNT_ID || '123456789012',
    region: process.env.AWS_REGION || 'us-east-1',
    vpcCidr: '10.1.0.0/16',
    domainName: 'staging.example.com',
    hostedZoneId: process.env.HOSTED_ZONE_ID,
    enableDatadog: true,
    datadogSite: 'datadoghq.com',
    deletionProtection: true,
    backupRetentionDays: 14,
    multiAz: true,
    logRetentionDays: 14,
  },
  production: {
    environment: 'production',
    account: process.env.AWS_ACCOUNT_ID || '123456789012',
    region: process.env.AWS_REGION || 'us-east-1',
    vpcCidr: '10.2.0.0/16',
    domainName: 'api.example.com',
    hostedZoneId: process.env.HOSTED_ZONE_ID,
    enableDatadog: true,
    datadogSite: 'datadoghq.com',
    deletionProtection: true,
    backupRetentionDays: 30,
    multiAz: true,
    logRetentionDays: 30,
  },
};

export function getEnvironmentConfig(environment: string): EnvironmentConfig {
  const config = configs[environment];
  if (!config) {
    throw new Error(
      `Unknown environment: ${environment}. Supported: ${Object.keys(
        configs
      ).join(', ')}`
    );
  }
  return config;
}

export function getAllEnvironments(): string[] {
  return Object.keys(configs);
}
