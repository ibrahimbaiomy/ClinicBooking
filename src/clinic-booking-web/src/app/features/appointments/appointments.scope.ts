import { scopeResolver } from '../../shared/feature/scope-resolver';

export const APPOINTMENTS_SCOPE = 'appointments';

/** Loads the scope file for the active language before the page renders, so no raw keys flash. */
export const appointmentsScopeResolver = scopeResolver(APPOINTMENTS_SCOPE);
