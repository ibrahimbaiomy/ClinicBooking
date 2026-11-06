import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { clinicPermissionInAnyGuard } from '../../core/auth/auth.guard';
import { ClinicPermissions } from '../../core/auth/permissions';
import { APPOINTMENTS_SCOPE, appointmentsScopeResolver } from './appointments.scope';
import { AppointmentBook } from './book/appointment-book';
import { AppointmentsDay } from './day/appointments-day';
import { AppointmentDetail } from './detail/appointment-detail';
import { AppointmentReschedule } from './reschedule/appointment-reschedule';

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
        // Choosing a patient needs patients.read too: without it the page says so (D67).
        path: 'new',
        canActivate: [clinicPermissionInAnyGuard(ClinicPermissions.AppointmentsBook)],
        component: AppointmentBook,
      },
      {
        // The page loads the appointment first, which needs appointments.read (D67).
        path: ':reference/reschedule',
        canActivate: [clinicPermissionInAnyGuard(ClinicPermissions.AppointmentsReschedule)],
        component: AppointmentReschedule,
      },
      {
        path: ':reference',
        canActivate: [clinicPermissionInAnyGuard(ClinicPermissions.AppointmentsRead)],
        component: AppointmentDetail,
      },
    ],
  },
];
