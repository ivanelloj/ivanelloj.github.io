/*
  Merchbridge settings. Paste values between the quotes, save, and re-upload the site.
  Leave a value empty ("") to switch that feature off.
*/
window.MB_CONFIG = {
  // Contact email. The chat assistant gives it out when it cannot answer a question.
  // EXAMPLE ADDRESS: replace with your real one before launch.
  email: "hello@example.com",

  // Google Apps Script web app URL that saves quote requests to your Google Sheet
  // (see apps-script/README section in the main README). Looks like:
  // https://script.google.com/macros/s/XXXXXXXX/exec
  quoteEndpoint: "",

  // Google Analytics 4 measurement ID, e.g. "G-ABC123XYZ"
  ga4Id: "",

  // Google Ads conversion ID and the label of your "Lead" conversion,
  // e.g. "AW-1234567890" and "AbCdEfGhIjK"
  googleAdsId: "",
  googleAdsLeadLabel: "",

  // Meta (Facebook / Instagram) Pixel ID, e.g. "123456789012345"
  metaPixelId: ""
};
