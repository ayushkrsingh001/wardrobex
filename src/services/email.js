/**
 * EmailJS Service
 * Sends booking confirmation and status update emails.
 * Configure your EmailJS service/template IDs below.
 */
import emailjs from 'emailjs-com';

// TODO: Replace with your actual EmailJS credentials
const SERVICE_ID = 'service_jwrtupj';
const BOOKING_TEMPLATE_ID = 'YOUR_BOOKING_TEMPLATE_ID';
const STATUS_TEMPLATE_ID = 'YOUR_STATUS_TEMPLATE_ID';
const OTP_TEMPLATE_ID = 'template_cgj56io';
const RESET_OTP_TEMPLATE_ID = 'template_hrdsord';
const PUBLIC_KEY = 'gGF6eyo9Jw71GC7bY';

// Initialize EmailJS
emailjs.init(PUBLIC_KEY);

/**
 * Send booking confirmation email to both owner and renter.
 */
export async function sendBookingConfirmation(booking, ownerEmail, renterEmail, listingTitle) {
  try {
    // Send to renter
    await emailjs.send(SERVICE_ID, BOOKING_TEMPLATE_ID, {
      to_email: renterEmail,
      to_name: booking.renterName || 'Renter',
      listing_title: listingTitle,
      start_date: booking.startDate,
      end_date: booking.endDate,
      total_amount: booking.totalAmount,
      deposit: booking.deposit,
      booking_id: booking.id || 'N/A',
      message: 'Your booking has been confirmed! The owner will be in touch soon.'
    });

    // Send to owner
    await emailjs.send(SERVICE_ID, BOOKING_TEMPLATE_ID, {
      to_email: ownerEmail,
      to_name: booking.ownerName || 'Owner',
      listing_title: listingTitle,
      start_date: booking.startDate,
      end_date: booking.endDate,
      total_amount: booking.totalAmount,
      deposit: booking.deposit,
      booking_id: booking.id || 'N/A',
      message: 'You have a new booking request! Please confirm or contact the renter.'
    });
  } catch (error) {
    console.error('Error sending booking email:', error);
    // Don't throw — email failure shouldn't block booking
  }
}

/**
 * Send a booking status update email.
 */
export async function sendStatusUpdateEmail(recipientEmail, recipientName, status, listingTitle, bookingId) {
  try {
    const statusMessages = {
      confirmed: 'Your booking has been confirmed by the owner!',
      active: 'Your rental period has started. Enjoy your outfit!',
      completed: 'Your rental has been completed. Please leave a review!',
      returned: 'The item has been returned successfully. Thank you!',
      cancelled: 'Your booking has been cancelled.'
    };

    await emailjs.send(SERVICE_ID, STATUS_TEMPLATE_ID, {
      to_email: recipientEmail,
      to_name: recipientName,
      listing_title: listingTitle,
      booking_id: bookingId,
      status: status,
      message: statusMessages[status] || `Your booking status has been updated to: ${status}`
    });
  } catch (error) {
    console.error('Error sending status email:', error);
  }
}

/**
 * Send an OTP verification email for Registration.
 */
export async function sendOTPEmail(email, name, otp) {
  try {
    const expiryTime = new Date(new Date().getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const templateParams = {
      to_email: email,
      email: email,
      user_name: name || 'User',
      otp_code: otp,
      time: expiryTime
    };

    console.log("EmailJS Params", templateParams);

    await emailjs.send(
      SERVICE_ID,
      OTP_TEMPLATE_ID,
      templateParams,
      PUBLIC_KEY
    );

    console.log("OTP Email Sent Successfully");
  } catch (error) {
    console.error(error);
    throw new Error("Unable to send verification email. Please try again.");
  }
}

/**
 * Send an OTP verification email for Password Reset.
 */
export async function sendPasswordResetOTPEmail(email, name, otp) {
  try {
    const expiryTime = new Date(new Date().getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const templateParams = {
      to_email: email,
      email: email,
      user_name: name || 'User',
      otp_code: otp,
      time: expiryTime
    };

    console.log("EmailJS Params (Password Reset)", templateParams);

    await emailjs.send(
      SERVICE_ID,
      RESET_OTP_TEMPLATE_ID,
      templateParams,
      PUBLIC_KEY
    );

    console.log("Password Reset OTP Email Sent Successfully");
  } catch (error) {
    console.error(error);
    throw new Error("Unable to send password reset email. Please try again.");
  }
}
