
import kipps from "../config/kipps.js";

const CONTACTS = "/api/v1/contacts/contacts/";

export const createContact = async (data) => {

const payload = {
    phone_number: data.phone_number,
    first_name: data.first_name || null,
    last_name: data.last_name || null,
    email: data.email || null,
    source: data.source || "MANUAL",
    tags: data.tags || [],
    custom_fields: data.custom_fields || {}
};

    const response = await kipps.post(
        CONTACTS,
        payload
    );

    return response.data;
};

export const listContacts = async (params = {}) => {
    const response = await kipps.get(CONTACTS, { params });
    return response.data;
};

export const getContactByPhone = async (phone) => {

    const response = await kipps.get(
        `/api/v1/contacts/view-details/${encodeURIComponent(phone)}/`
    );

    return response.data;
};


export const updateContact = async (id, data) => {

    const payload = {};

    const allowedFields = [
        "first_name",
        "last_name",
        "phone_number",
        "email",
        "source",
        "custom_fields",
        "assignee",
        "tags"
    ];

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            payload[field] = data[field];
        }
    }

    const response = await kipps.patch(
        `${CONTACTS}${id}/`,
        payload
    );

    return response.data;
};
