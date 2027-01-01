interface CheckoutEnv {
  STRIPE_SECRET_KEY?: string;
}

export const onRequestPost: (...args: any[]) => any = async (context: any) => {
  const secret = (context.env as CheckoutEnv).STRIPE_SECRET_KEY;
  if (!secret) {
    return Response.json(
      { error: 'Online checkout is not enabled. Please contact HAIR URBANE for a quote or custom order.' },
      { status: 503 }
    );
  }
  return Response.json(
    { error: 'Online checkout is not available for HAIR URBANE hair systems. Please submit a quote request via /contact/.' },
    { status: 503 }
  );
};

export const onRequest: (...args: any[]) => any = async (context: any) => {
  const { request } = context;
  return Response.json({ error: `Method ${request.method} not allowed. Use POST.` }, { status: 405 });
};
