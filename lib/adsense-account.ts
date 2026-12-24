// Public publisher identifier, not a secret. Keep all verification methods aligned.
// If the account changes, update this value and the admin advertising settings together.
export const ADSENSE_PUBLISHER_ID = "ca-pub-5538597986839023";
export const ADSENSE_SELLER_ID = ADSENSE_PUBLISHER_ID.replace(/^ca-/, "");
export const ADS_TXT_LINE = `google.com, ${ADSENSE_SELLER_ID}, DIRECT, f08c47fec0942fa0`;
