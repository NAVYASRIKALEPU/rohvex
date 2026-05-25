import { useEffect } from 'react';

interface ShortcutConfig {
  [key: string]: () => void;
}

/**
 * Custom hook to register keyboard shortcuts.
 * Format of keys: 'ctrl+s', 'alt+p', etc.
 */
export function useKeyboardShortcuts(shortcuts: ShortcutConfig) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const keysPressed = [];
      if (event.ctrlKey || event.metaKey) keysPressed.push('ctrl');
      if (event.altKey) keysPressed.push('alt');
      if (event.shiftKey) keysPressed.push('shift');
      
      const key = event.key.toLowerCase();
      // Skip modifier keys themselves
      if (key !== 'control' && key !== 'alt' && key !== 'shift' && key !== 'meta') {
        keysPressed.push(key);
      }

      const shortcutStr = keysPressed.join('+');
      
      if (shortcuts[shortcutStr]) {
        event.preventDefault();
        shortcuts[shortcutStr]();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts]);
}
