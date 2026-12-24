import { ADSENSE_PUBLISHER_ID } from "../../lib/adsense-account";
import AdSenseUnit from "./AdSenseUnit";

import {
  normalizePublisherId,
  getAdSlot,
  isAdvertisingReady,
  type AdPlacement,
} from "../../lib/advertising";

import { getPublicSettings } from "../../lib/public-settings";

type Props = {
  placement: AdPlacement;
  className?: string;
};

export default async function Advertisement({
  placement,
  className = "",
}: Props) {
  if (!isAdvertisingReady()) {
    return null;
  }

  const settings = await getPublicSettings();

  if (!settings.ads_enabled) {
    return null;
  }

  const publisherId = normalizePublisherId(
    settings.adsense_publisher_id
  );

  const slotId = getAdSlot(placement);

  if (publisherId !== ADSENSE_PUBLISHER_ID || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`kloptic-advertisement ${className}`}
      data-placement={placement}
    >
      <span className="kloptic-advertisement-label">
        ADVERTISEMENT
      </span>

      <AdSenseUnit
        key={`${publisherId}-${slotId}`}
        publisherId={publisherId}
        slotId={slotId}
      />
    </aside>
  );
}
