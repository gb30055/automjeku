import { Image, type ImageSourcePropType } from 'react-native';

import type { CarSystem } from '../lib/systems';

const ICONS: Record<CarSystem, ImageSourcePropType> = {
  engine: require('../../assets/systems/engine.png'),
  catalyst: require('../../assets/systems/catalyst.png'),
  dpf: require('../../assets/systems/dpf.png'),
  cooling: require('../../assets/systems/cooling.png'),
  fuel: require('../../assets/systems/fuel.png'),
  ignition: require('../../assets/systems/ignition.png'),
  electrical: require('../../assets/systems/electrical.png'),
  transmission: require('../../assets/systems/transmission.png'),
  brakes: require('../../assets/systems/brakes.png'),
  sensors: require('../../assets/systems/sensors.png'),
  emissions: require('../../assets/systems/emissions.png'),
  hybrid: require('../../assets/systems/hybrid.png'),
};

/** The 3D icon of a car system. Decorative: the system name is always shown next to it. */
export function SystemIcon({ system, size = 44 }: { system: CarSystem; size?: number }) {
  return (
    <Image
      source={ICONS[system]}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessible={false}
    />
  );
}
