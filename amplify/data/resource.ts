import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * Data schema: a simple Note model backed by DynamoDB via AppSync.
 * allow.owner() restricts each record to the signed-in user who created it,
 * so the "database + login" requirement of the activity is satisfied.
 */
const schema = a.schema({
  Note: a
    .model({
      content: a.string().required(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
