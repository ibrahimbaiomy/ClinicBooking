import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { clinicPermissionInAnyGuard } from '../../core/auth/auth.guard';
import { ClinicPermissions } from '../../core/auth/permissions';
import { APPOINTMENTS_SCOPE, appointmentsScopeResolver } from './appointments.scope';
import { AppointmentsDay } from './day/appointments-day';
import { AppointmentDetail } from './detail/appointment-detail';

/**
 * Lazy routes of the feature (the parent adds authGuard). Guards are UX only: the API decides every call (D66).
 * The day view opens with appointments.read or appointments.book in some clinic (a booker without read sees a
 * note and the Book button, D67); an appointment page loads the appointment, which needs appointments.read.
 */
export const APPOINTMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideTranslocoScope(APPOINTMENTS_SCOPE)],
    resolve: { scope: appointmentsScopeResolver },
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [clinicPermissionInAnyGuard(ClinicPermissions.AppointmentsRead, ClinicPermissions.AppointmentsBook)],
        component: AppointmentsDay,
      },
      {
        path: ':reference',
        canActivate: [clinicPermissionInAnyGuard(ClinicPermissions.AppointmentsRead)],
        component: AppointmentDetail,
      },
    ],
  },
];
