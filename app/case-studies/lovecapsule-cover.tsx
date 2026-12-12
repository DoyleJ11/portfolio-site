import phone from "../assets/lovecapsule-phone-mockup.webp";
import coast from "../assets/lovecapsule-coast.webp";
import { RetroMedia } from "../effects/retro/retro-media";

export function LoveCapsuleCover() {
  return (
    <RetroMedia className="lovecapsule-cover">
      <img
        className="lovecapsule-cover-backdrop"
        src={coast}
        alt=""
        width={1672}
        height={941}
      />
      <img
        className="lovecapsule-cover-phone"
        data-transition-luma
        src={phone}
        alt="LoveCapsule’s anniversary countdown and reveal history shown on a smartphone."
        width={454}
        height={932}
      />
    </RetroMedia>
  );
}
