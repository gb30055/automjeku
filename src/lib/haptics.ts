import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import type { CarStatus } from './status';

/** A light tap for selections. Silently does nothing where haptics are unavailable. */
export function tap() {
  if (Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}

/** Success, warning or error feel when a scan result appears. */
export function resultFeedback(status: CarStatus) {
  if (Platform.OS === 'web') return;
  // A fault that is not urgent is neither a success nor a warning.
  if (status === 'monitor') return tap();
  const kind =
    status === 'stop'
      ? Haptics.NotificationFeedbackType.Error
      : status === 'soon'
        ? Haptics.NotificationFeedbackType.Warning
        : Haptics.NotificationFeedbackType.Success;
  Haptics.notificationAsync(kind).catch(() => {});
}
