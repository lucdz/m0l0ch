import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/renderer/store/store';
import { Desktop } from '@/renderer/components/OsShell/Desktop';
import '@/renderer/styles/globals.css';
import '@/renderer/styles/os95.css';

function App() {
  useEffect(() => {
    // Disable default context menu and add game-specific menus
    document.addEventListener('contextmenu', (e) => {
      // Allow context menus to bubble up for our custom context menu
      if (!(e.target as HTMLElement).closest('.file-tree-entry')) {
        e.preventDefault();
      }
    });

    return () => {
      document.removeEventListener('contextmenu', (e) => {
        if (!(e.target as HTMLElement).closest('.file-tree-entry')) {
          e.preventDefault();
        }
      });
    };
  }, []);

  return (
    <Provider store={store}>
      <div style={{ width: '100%', height: '100%' }}>
        <Desktop />
      </div>
    </Provider>
  );
}

export default App;
