import Enquiry, { enquiryTypes } from "../models/Enquiry.js";

function validateEnquiry(body) {
  const errors = {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const type = typeof body.type === "string" ? body.type.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    errors.name = "Name must be between 2 and 100 characters";
  }

  if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
    errors.phone = "Enter a valid phone number";
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!enquiryTypes.includes(type)) {
    errors.type = "Select a valid enquiry type";
  }

  if (message.length > 1000) {
    errors.message = "Message must be 1000 characters or fewer";
  }

  return {
    errors,
    enquiry: { name, phone, email, type, message }
  };
}

export async function createEnquiry(request, response, next) {
  const { errors, enquiry } = validateEnquiry(request.body || {});

  if (Object.keys(errors).length > 0) {
    response.status(400).json({
      message: "Please correct the highlighted fields",
      errors
    });
    return;
  }

  try {
    const savedEnquiry = await Enquiry.create(enquiry);
    response.status(201).json({
      message: "Your enquiry has been submitted successfully",
      enquiry: {
        id: savedEnquiry.id,
        name: savedEnquiry.name,
        type: savedEnquiry.type,
        createdAt: savedEnquiry.createdAt
      }
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      response.status(400).json({
        message: "Please correct the highlighted fields",
        errors: Object.fromEntries(
          Object.entries(error.errors).map(([field, fieldError]) => [field, fieldError.message])
        )
      });
      return;
    }

    next(error);
  }
}

export async function listEnquiries(_request, response, next) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
    response.status(200).json({ enquiries });
  } catch (error) {
    next(error);
  }
}
