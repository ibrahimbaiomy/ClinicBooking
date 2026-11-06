import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RequestBody, ResponseBody } from './types';

export type Appointment = ResponseBody<'/api/appointments/{reference}', 'get', 200>;
export type AvailableSlots = ResponseBody<'/api/clinics/{clinicId}/doctors/{doctorId}/available-slots', 'get', 200>;
export type Slot = AvailableSlots['slots'][number];
export type BookAppointmentRequest = RequestBody<'/api/clinics/{clinicId}/appointments', 'post'>;
export type RescheduleAppointmentRequest = RequestBody<'/api/appointments/{reference}/reschedule', 'post'>;

/** The status changes that take only the row version (D66). */
export type StatusAction = 'cancel' | 'complete' | 'no-show';

const id = (value: number | string) => encodeURIComponent(String(value));
const clinicUrl = (clinicId: number | string) => `/api/clinics/${id(clinicId)}`;
const appointmentUrl = (reference: string) => `/api/appointments/${encodeURIComponent(reference)}`;

/** One method per Appointments endpoint (D66). Nothing else talks to them. */
@Injectable({ providedIn: 'root' })
export class AppointmentsApi {
  private readonly http = inject(HttpClient);

  /** One Cairo date in one clinic, every status, by start (needs appointments.read there). */
  day(clinicId: number | string, date: string, doctorId?: number | string | null): Observable<Appointment[]> {
    let params = new HttpParams().set('Date', date);
    if (doctorId !== undefined && doctorId !== null && doctorId !== '') {
      params = params.set('DoctorId', String(doctorId));
    }
    return this.http.get<Appointment[]>(`${clinicUrl(clinicId)}/appointments`, { params });
  }

  /** The free slots of one doctor there on one Cairo date (appointments.book or .reschedule there). */
  slots(clinicId: number | string, doctorId: number | string, date: string): Observable<AvailableSlots> {
    return this.http.get<AvailableSlots>(`${clinicUrl(clinicId)}/doctors/${id(doctorId)}/available-slots`, {
      params: new HttpParams().set('Date', date),
    });
  }

  /** 409 slot_taken or patient_overlap (resend with confirmPatientOverlap), 422 for a broken rule. */
  book(clinicId: number | string, request: BookAppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${clinicUrl(clinicId)}/appointments`, request);
  }

  get(reference: string): Observable<Appointment> {
    return this.http.get<Appointment>(appointmentUrl(reference));
  }

  reschedule(reference: string, request: RescheduleAppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${appointmentUrl(reference)}/reschedule`, request);
  }

  /** Cancel (before the start), complete or no-show (after it), with the row version (D66). */
  changeStatus(reference: string, action: StatusAction, rowVersion: string): Observable<Appointment> {
    return this.http.post<Appointment>(`${appointmentUrl(reference)}/${action}`, { rowVersion });
  }
}
