// Limits shared by the contact form and the route that sends it.

export const CONTACT_LIMITS = { name: 60, email: 254, topic: 60, message: 1500 };
export const isEmail = (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v);
