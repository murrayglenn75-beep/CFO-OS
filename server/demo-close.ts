import { RECONCILIATION_RECORDS_DATA } from '../src/data';

// Frozen public demo. Browser edits to the illustrative reconciliation view
// do not resolve server-side exceptions or grant financial authority.
export const DEMO_OPEN_CLOSE_EXCEPTIONS = RECONCILIATION_RECORDS_DATA.filter(
  ({ status }) => status !== 'AUTO-MATCHED' && status !== 'RESOLVED-SEPARATE',
).length;
