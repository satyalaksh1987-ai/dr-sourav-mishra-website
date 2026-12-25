function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return json({ error: "Please submit a valid subscription request." }, 400);
  }

  // Quietly discard automated submissions caught by the honeypot field.
  if (String(body?.website || "").trim()) {
    return json({ success: true, message: "Thank you for your interest." });
  }
  if (body?.consent !== true) {
    return json({ error: "Please confirm consent before subscribing." }, 400);
  }

  const email = String(body?.email || "").trim().toLowerCase();
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const apiKey = context.env.BREVO_API_KEY;
  const listId = Number(context.env.BREVO_LIST_ID);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    return json({ error: "Newsletter service is not configured." }, 503);
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ email, listIds: [listId], updateEnabled: true })
    });

    if (response.status === 201 || response.status === 204) {
      return json({ success: true, message: "You have been subscribed successfully." });
    }

    if (response.status === 409) {
      return json({ success: true, message: "Your email is already registered." });
    }

    return json({
      error: response.status === 400
        ? "This email address could not be added. Please check it and try again."
        : "Subscription could not be completed. Please try again later."
    }, 502);
  } catch {
    return json({ error: "Unable to connect to the newsletter service." }, 502);
  }
}
