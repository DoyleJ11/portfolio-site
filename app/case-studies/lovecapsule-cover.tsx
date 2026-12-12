import phone from "../assets/lovecapsule-phone-mockup.png";
import coast from "../assets/lovecapsule-coast.png";
import { RetroMedia } from "../effects/retro/retro-media";

export function LoveCapsuleCover() {
  return (
    <RetroMedia className="lovecapsule-cover">
      <img
        className="lovecapsule-cover-backdrop"
        src={coast}
        alt=""
        width={2112}
        height={1080}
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
