// Cross-platform haptic feedback helper:
// - Android / Chrome: navigator.vibrate()
// - iPhone (iOS Safari 17.4+): triggers native Taptic Engine via a hidden <input type="checkbox" switch>

let iosSwitchLabel: HTMLLabelElement | null = null;

function ensureIosSwitchElement(): HTMLLabelElement | null {
  if (typeof document === 'undefined') {
    return null;
  }
  if (iosSwitchLabel && document.body.contains(iosSwitchLabel)) {
    return iosSwitchLabel;
  }

  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.position = 'fixed';
  label.style.top = '-9999px';
  label.style.left = '-9999px';
  label.style.width = '1px';
  label.style.height = '1px';
  label.style.opacity = '0';
  label.style.pointerEvents = 'none';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.tabIndex = -1;

  label.appendChild(input);
  document.body.appendChild(label);
  iosSwitchLabel = label;
  return label;
}

export function triggerHapticFeedback(): void {
  if (typeof window === 'undefined') {
    return;
  }

  // 1. Standard Vibration API (Android Chrome, Firefox, etc.)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([26, 30, 18]);
    }
  } catch {
    // Ignore unsupported vibration errors silently
  }

  // 2. iOS Safari Taptic Engine switch feedback (must run inside a user tap handler)
  try {
    const label = ensureIosSwitchElement();
    if (label) {
      const prev = document.activeElement as HTMLElement | null;
      label.click();
      if (prev && typeof prev.focus === 'function') {
        prev.focus({preventScroll: true});
      }
    }
  } catch {
    // Ignore silently
  }
}
