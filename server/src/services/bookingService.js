
import {
    getContactByPhone,
    updateContact
} from "./contactService.js";

// Temporary in-memory booking storage
const bookings = [];

// Available service-centre time slots
const TIME_SLOTS = [
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM"
];

export const getAvailableSlots = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new Error("Invalid date format. Use YYYY-MM-DD");
    }

    const [year, month, day] = date.split("-").map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (
        selectedDate.getFullYear() !== year ||
        selectedDate.getMonth() !== month - 1 ||
        selectedDate.getDate() !== day
    ) {
        throw new Error("Invalid calendar date");
    }

    if (selectedDate.getDay() === 0) {
        return [];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        throw new Error("Cannot book an appointment in the past");
    }

    return TIME_SLOTS.filter(time =>
        !bookings.some(booking =>
            booking.date === date &&
            booking.time === time &&
            booking.status === "BOOKED"
        )
    );
};

export const bookAppointment = async (data) => {
    const { phone_number, date, time } = data;

    if (!phone_number || !date || !time) {
        throw new Error("Phone number, date and time are required");
    }

    const availableSlots = getAvailableSlots(date);

    if (!availableSlots.includes(time)) {
        throw new Error("Selected time slot is unavailable");
    }

    // Find customer in Kipps
    const contact = await getContactByPhone(phone_number);

    const contactId = contact.id ?? contact.data?.id;

    if (!contactId) {
        throw new Error("Customer contact not found in Kipps");
    }

    const appointment = {
        id: crypto.randomUUID(),
        contact_id: contactId,
        phone_number,
        date,
        time,
        status: "BOOKED",
        created_at: new Date().toISOString()
    };

    // Save appointment locally
    bookings.push(appointment);

    // Preserve existing vehicle custom fields
    const existingFields =
        contact.custom_fields || contact.data?.custom_fields || {};

    await updateContact(contactId, {
        custom_fields: {
            ...existingFields,
            "Appointment Date": date,
            "Appointment Time": time,
            "Service Status": "Booked"
        }
    });

    return appointment;
};

export const getAllBookings = () => {
    return bookings;
};
