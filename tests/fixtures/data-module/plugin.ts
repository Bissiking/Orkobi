import type { DataGuestSdk, DataBatch } from '@orkobi/sdk-data';
/** Independently built module: only the public SDK contract, no Core/SQL/context imports. */
export const execute = (sdk: DataGuestSdk, input: Readonly<Record<string, unknown>>) =>
  sdk.oda.execute(input.batch as DataBatch);
