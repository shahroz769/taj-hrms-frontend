/** Canonical routes for ZKTeco / biometric device module */
export const BIOMETRIC_ROUTES = {
  list: "/setups/biometric-devices",
  register: "/setups/biometric-devices/register",
  logs: "/setups/biometric-devices/logs",
  unmatchedPins: "/setups/biometric-devices/unmatched-pins",
  detail: (id) => `/setups/biometric-devices/${id}`,
};
