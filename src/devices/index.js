// -----------------------------------------------------------------------------
// Device registry. Each device type lives in its own file and exposes:
//   - key, deviceExternalId(gladys, config), buildDevice(gladys, config)
//     (every feature carries name, min, max, read_only and has_feedback);
//   - onPoll(gladys, config)  (optional): periodic read;
//   - actions                 (optional): manifest action handlers;
//   - sceneTriggers           (optional): manifest `scene_triggers` it fires.
// -----------------------------------------------------------------------------

import { priceSensor } from './priceSensor.js';

export const DEVICE_BLUEPRINTS = [priceSensor];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Route a device (onPoll...) to its blueprint, from its external_id. */
export function findBlueprintByDevice(gladys, device, config) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys, config) === device.external_id);
}
