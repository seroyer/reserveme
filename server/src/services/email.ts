import nodemailer from 'nodemailer';
import type { ReservationWithDetails } from '@reserveme/shared';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: process.env.SMTP_USER && process.env.SMTP_PASSWORD ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  } : undefined
});

export async function sendReservationConfirmation(
  reservation: ReservationWithDetails
): Promise<void> {
  if (!process.env.SMTP_USER) {
    console.log('Email not configured, skipping notification');
    return;
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@reserveme.com',
    to: reservation.user.email,
    subject: `Reservation Confirmed: ${reservation.hardware.name}`,
    html: `
      <h2>Reservation Confirmed</h2>
      <p>Hello ${reservation.user.name},</p>
      <p>Your reservation has been confirmed:</p>
      <ul>
        <li><strong>Hardware:</strong> ${reservation.hardware.name}</li>
        <li><strong>Start:</strong> ${formatDate(reservation.startDate)}</li>
        <li><strong>End:</strong> ${formatDate(reservation.endDate)}</li>
        ${reservation.notes ? `<li><strong>Notes:</strong> ${reservation.notes}</li>` : ''}
      </ul>
      <p>Thank you for using ReserveMe!</p>
    `
  });
}

export async function sendReservationReminder(
  reservation: ReservationWithDetails
): Promise<void> {
  if (!process.env.SMTP_USER) {
    return;
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@reserveme.com',
    to: reservation.user.email,
    subject: `Reminder: Upcoming Reservation - ${reservation.hardware.name}`,
    html: `
      <h2>Reservation Reminder</h2>
      <p>Hello ${reservation.user.name},</p>
      <p>This is a reminder about your upcoming reservation:</p>
      <ul>
        <li><strong>Hardware:</strong> ${reservation.hardware.name}</li>
        <li><strong>Start:</strong> ${formatDate(reservation.startDate)}</li>
        <li><strong>End:</strong> ${formatDate(reservation.endDate)}</li>
      </ul>
      <p>Please ensure you return the hardware on time.</p>
      <p>Thank you!</p>
    `
  });
}
