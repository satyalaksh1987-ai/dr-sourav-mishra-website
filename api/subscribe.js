module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  // Quietly discard automated submissions caught by the honeypot field.
  if (String(body.website || '').trim()) {
    return res.status(200).json({ success: true, message: 'Thank you for your interest.' });
  }
  if (body.consent !== true) {
    return res.status(400).json({ error: 'Please confirm consent before subscribing.' });
  }

  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    return res.status(503).json({ error: 'Newsletter service is not configured.' });
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ email, listIds: [listId], updateEnabled: true })
    });

    if (response.status === 201 || response.status === 204) {
      return res.status(200).json({ success: true, message: 'You have been subscribed successfully.' });
    }

    const result = await response.json().catch(() => ({}));
    console.error('Brevo subscription error:', response.status, result);

    if (response.status === 409) {
      return res.status(200).json({ success: true, message: 'Your email is already registered.' });
    }

    return res.status(502).json({
      error: response.status === 400
        ? 'This email address could not be added. Please check it and try again.'
        : 'Subscription could not be completed. Please try again later.'
    });
  } catch (error) {
    console.error('Newsletter connection error:', String(error).slice(0, 300));
    return res.status(502).json({ error: 'Unable to connect to the newsletter service.' });
  }
};
