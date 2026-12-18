import { defineAuth } from '@aws-amplify/backend';

/**
 * Define Amplify Auth (powered by Amazon Cognito).
 * Email + password login is the default. Users receive a verification code.
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
});
