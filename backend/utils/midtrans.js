import crypto from 'crypto';

export function getMidtransConfig() {
  const isProduction =
    String(process.env.MIDTRANS_IS_PRODUCTION || 'false').toLowerCase() === 'true';
  const serverKey = String(process.env.MIDTRANS_SERVER_KEY || '').trim();
  const clientKey = String(process.env.MIDTRANS_CLIENT_KEY || '').trim();
  const signatureSecretKey = String(
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY || ''
  ).trim();
  const merchantId = String(process.env.MIDTRANS_MERCHANT_ID || '').trim();

  const snapBaseUrl = isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
  const coreApiBaseUrl = isProduction
    ? 'https://api.midtrans.com/v2'
    : 'https://api.sandbox.midtrans.com/v2';

  return {
    isProduction,
    enabled: Boolean(serverKey && clientKey),
    serverKey,
    clientKey,
    signatureSecretKey: signatureSecretKey || serverKey,
    merchantId,
    snapBaseUrl,
    coreApiBaseUrl,
  };
}

function buildBasicAuthHeader(serverKey) {
  const encoded = Buffer.from(`${serverKey}:`).toString('base64');
  return `Basic ${encoded}`;
}

export async function createMidtransSnapTransaction({
  midtransOrderId,
  grossAmount,
  customer,
  packageName,
  totalHours,
}) {
  const cfg = getMidtransConfig();
  if (!cfg.enabled) {
    throw Object.assign(
      new Error('Kredensial Midtrans belum diisi di backend/.env.'),
      { statusCode: 503 }
    );
  }

  const payload = {
    transaction_details: {
      order_id: midtransOrderId,
      gross_amount: Math.round(Number(grossAmount)),
    },
    credit_card: {
      secure: true,
    },
    item_details: [
      {
        id: 'photo-session',
        price: Math.round(Number(grossAmount) / Math.max(1, Number(totalHours))),
        quantity: Math.max(1, Number(totalHours)),
        name: String(packageName || 'Sesi Foto Etherna Story').slice(0, 50),
      },
    ],
    customer_details: {
      first_name: String(customer?.name || 'Pelanggan').slice(0, 50),
      email: String(customer?.email || ''),
      phone: String(customer?.phone || ''),
    },
  };

  const response = await fetch(cfg.snapBaseUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: buildBasicAuthHeader(cfg.serverKey),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok || !data?.token) {
    const errMsg =
      (Array.isArray(data?.error_messages) && data.error_messages.join(', ')) ||
      data?.status_message ||
      'Gagal membuat transaksi Midtrans Snap.';
    throw Object.assign(new Error(errMsg), { statusCode: 502 });
  }

  return {
    snapToken: data.token,
    redirectUrl: data.redirect_url || '',
    clientKey: cfg.clientKey,
    isProduction: cfg.isProduction,
  };
}

export async function getMidtransTransactionStatus(midtransOrderId) {
  const cfg = getMidtransConfig();
  if (!cfg.enabled) {
    throw Object.assign(
      new Error('Kredensial Midtrans belum diisi di backend/.env.'),
      { statusCode: 503 }
    );
  }

  const response = await fetch(
    `${cfg.coreApiBaseUrl}/${encodeURIComponent(midtransOrderId)}/status`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: buildBasicAuthHeader(cfg.serverKey),
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw Object.assign(
      new Error(data?.status_message || 'Gagal memeriksa status transaksi Midtrans.'),
      { statusCode: response.status === 404 ? 404 : 502 }
    );
  }
  return data;
}

export function verifyMidtransSignature({
  orderId,
  statusCode,
  grossAmount,
  signatureKey,
}) {
  const cfg = getMidtransConfig();
  if (!cfg.signatureSecretKey || !signatureKey) return false;

  const raw = `${orderId}${statusCode}${grossAmount}${cfg.signatureSecretKey}`;
  const expected = crypto.createHash('sha512').update(raw).digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(String(signatureKey), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function mapMidtransStatusToBooking(transactionStatus, fraudStatus) {
  const status = String(transactionStatus || '').toLowerCase();
  const fraud = String(fraudStatus || '').toLowerCase();

  if (status === 'capture') {
    if (fraud === 'challenge') return 'unpaid';
    return 'confirmed';
  }
  if (status === 'settlement') {
    return 'confirmed';
  }
  if (status === 'pending') {
    return 'unpaid';
  }
  if (status === 'expire' || status === 'cancel' || status === 'deny') {
    return 'expired';
  }
  return null;
}
