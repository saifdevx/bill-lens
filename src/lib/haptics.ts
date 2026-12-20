/** A light buzz when results appear. iPhones and laptops don't support it and stay still. */
export function buzz() {
  // Browsers refuse, and log an error, before the first tap
  if ("vibrate" in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(30);
}
