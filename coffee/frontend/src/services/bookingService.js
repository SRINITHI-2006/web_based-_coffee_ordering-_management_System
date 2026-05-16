import api from "./api";

/**
 * Create a new table booking.
 * Sends tableNumber (not tableId) as backend BookingService expects tableNumber.
 */
export async function createBooking(token, { tableNumber, bookingDatetime, durationHours, partySize }) {
  const { data } = await api.post("/bookings/book", {
    tableNumber,
    bookingDatetime,
    durationHours,
    partySize,
  });
  return data;
}

/**
 * Update an existing booking.
 * FIX: Removed tableId from payload — backend updateBooking does not accept or use tableId.
 * Only bookingDatetime, durationHours, partySize are accepted.
 */
export async function updateBooking(token, bookingId, { bookingDatetime, durationHours, partySize }) {
  const { data } = await api.put(`/bookings/${bookingId}`, {
    bookingDatetime,
    durationHours,
    partySize,
  });
  return data;
}

/**
 * Cancel a booking by ID.
 */
export async function cancelBooking(token, bookingId) {
  const { data } = await api.delete(`/bookings/${bookingId}`);
  return data;
}

/**
 * Get all bookings for the currently logged-in customer.
 */
export async function getMyBookings(token) {
  const { data } = await api.get("/bookings");
  return data;
}