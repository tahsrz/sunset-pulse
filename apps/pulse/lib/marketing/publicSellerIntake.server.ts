import 'server-only';

/** Public seller capture stays closed unless an operator explicitly opts in. */
export function isPublicSellerIntakeEnabled() {
  return process.env.PULSE_PUBLIC_SELLER_INTAKE_ENABLED === 'true';
}
