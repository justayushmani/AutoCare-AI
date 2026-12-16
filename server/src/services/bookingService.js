
import axios from "axios";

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

// Calculate follow-up date (one day before appointment)
const getFollowUpDate = (date) => {
    const [year, month, day] = date.split("-").map(Number);

    const reminderDate = new Date(
        Date.UTC(year, month - 1, day - 1)
    );

    let followUpDate = reminderDate.toISOString().split("T")[0];

    const today = new Date();
    const todayDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (followUpDate < todayDate) {
        followUpDate = todayDate;
    }

    return followUpDate;
};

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

    // Calculate follow-up date
    const followUpDate = getFollowUpDate(date);

    const appointment = {
        id: crypto.randomUUID(),
        contact_id: contactId,
        phone_number,
        date,
        time,
        follow_up_date: followUpDate,
        status: "BOOKED",
        created_at: new Date().toISOString()
    };

    // Preserve existing vehicle custom fields
    const existingFields =
        contact.custom_fields || contact.data?.custom_fields || {};

    // Update appointment details in Kipps CMS
    await updateContact(contactId, {
        custom_fields: {
            ...existingFields,
            "Appointment Date": date,
            "Appointment Time": time,
            "Follow-up Date": followUpDate,
            "Service Status": "Booked"
        }
    });

    // Save appointment locally
    bookings.push(appointment);

    // Trigger Kipps follow-up workflow when enabled
    let followUpTriggered = false;

    if (process.env.KIPPS_FOLLOWUP_ENABLED === "true") {
        try {
            const firstName =
                contact.first_name ?? contact.data?.first_name ?? "";

            const lastName =
                contact.last_name ?? contact.data?.last_name ?? "";

            const email =
                contact.email ?? contact.data?.email ?? "";

            await axios.post(
                process.env.KIPPS_FOLLOWUP_WEBHOOK_URL,
                {
                    phone: phone_number,
                    first_name: firstName,
                    last_name: lastName,
                    email,
                    appointment_date: date,
                    appointment_time: time,
                    follow_up_date: followUpDate
                },
                {
                    headers: {
                        Authorization:
                            `Api-Key ${process.env.KIPPS_WORKFLOW_API_KEY}`,
                        "Content-Type": "application/json"
                    },
                    timeout: 15000
                }
            );

            followUpTriggered = true;
            console.log("Kipps follow-up workflow triggered");

        } catch (error) {
            console.error(
                "Kipps follow-up trigger failed:",
                error.response?.data || error.message
            );
        }
    }

    return {
        ...appointment,
        follow_up_triggered: followUpTriggered
    };
};

export const getAllBookings = () => {
    return bookings;
};
