import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';

/**
 * The backend entrypoint. Amplify deploys these resources during the build:
 * - Amazon Cognito user pool (login)
 * - AWS AppSync API + DynamoDB table (hosted database)
 */
defineBackend({
  auth,
  data,
});
