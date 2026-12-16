import { LAB_HARDWARE_CORE } from "./lab-hardware-core";
import { LAB_HARDWARE_FIRMWARE } from "./lab-hardware-firmware";
import { LAB_HARDWARE_PHYSICAL } from "./lab-hardware-physical";
import { LAB_HARDWARE_EXTRA } from "./lab-hardware-extra";
import { LAB_HARDWARE_FOUNDATIONS } from "./lab-hardware-foundations";
import { PHYSICS_LAB_HARDWARE } from "./labs-physics-pack";
import { FOUNDATIONS_C_LAB_HARDWARE } from "./labs-foundations-c";
import { HARDWARE_C_LAB_HARDWARE } from "./labs-hardware-c";

export const LAB_HARDWARE = [
  ...LAB_HARDWARE_CORE,
  ...LAB_HARDWARE_FIRMWARE,
  ...LAB_HARDWARE_PHYSICAL,
  ...LAB_HARDWARE_EXTRA,
  ...LAB_HARDWARE_FOUNDATIONS,
  ...PHYSICS_LAB_HARDWARE,
  ...FOUNDATIONS_C_LAB_HARDWARE,
  ...HARDWARE_C_LAB_HARDWARE,
];

export function labHardware(labId) {
  return LAB_HARDWARE.find((h) => h.labId === labId) || null;
}

export function labsUsingGear(gearId) {
  return LAB_HARDWARE.filter(
    (h) => h.kit.includes(gearId) || (h.optional || []).includes(gearId)
  ).map((h) => ({ labId: h.labId, required: h.kit.includes(gearId) }));
}