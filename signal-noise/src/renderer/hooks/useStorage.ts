import { useState, useEffect, useCallback } from 'react';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Evidence } from '../types/Evidence';
import { GameState } from '../types/GameState';

interface GameDB extends DBSchema {
  evidence: {
    key: string;
    value: Evidence;
  };
  gameState: {
    key: string;
    value: GameState;
  };
}

const DB_NAME = 'signal-noise-game';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<GameDB> | null = null;

// Check if running in Electron
const isElectron = () => {
  return typeof window !== 'undefined' && window.require !== undefined;
};

async function getDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<GameDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('evidence')) {
        db.createObjectStore('evidence', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('gameState')) {
        db.createObjectStore('gameState');
      }
    },
  });

  return dbInstance;
}

export interface StorageData {
  evidence: Record<string, Evidence>;
  gameState: GameState;
}

export const useStorage = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await getDB();
        setIsReady(true);
      } catch (error) {
        console.error('Failed to initialize storage:', error);
        setIsReady(true); // Continue anyway
      }
    };

    init();
  }, []);

  // Save Evidence
  const saveEvidence = useCallback(async (evidence: Evidence) => {
    if (!isReady) return;

    try {
      const db = await getDB();
      await db.put('evidence', evidence);
    } catch (error) {
      console.error('Failed to save evidence:', error);
    }
  }, [isReady]);

  // Load Evidence
  const loadEvidence = useCallback(async (id: string): Promise<Evidence | undefined> => {
    if (!isReady) return undefined;

    try {
      const db = await getDB();
      return await db.get('evidence', id);
    } catch (error) {
      console.error('Failed to load evidence:', error);
      return undefined;
    }
  }, [isReady]);

  // Load All Evidence
  const loadAllEvidence = useCallback(async (): Promise<Record<string, Evidence>> => {
    if (!isReady) return {};

    try {
      const db = await getDB();
      const allEvidence = await db.getAll('evidence');
      const result: Record<string, Evidence> = {};
      allEvidence.forEach((e) => {
        result[e.id] = e;
      });
      return result;
    } catch (error) {
      console.error('Failed to load all evidence:', error);
      return {};
    }
  }, [isReady]);

  // Delete Evidence
  const deleteEvidence = useCallback(async (id: string) => {
    if (!isReady) return;

    try {
      const db = await getDB();
      await db.delete('evidence', id);
    } catch (error) {
      console.error('Failed to delete evidence:', error);
    }
  }, [isReady]);

  // Save Game State
  const saveGameState = useCallback(async (state: GameState) => {
    if (!isReady) return;

    try {
      const db = await getDB();
      await db.put('gameState', state, 'current');
    } catch (error) {
      console.error('Failed to save game state:', error);
    }
  }, [isReady]);

  // Load Game State
  const loadGameState = useCallback(async (): Promise<GameState | undefined> => {
    if (!isReady) return undefined;

    try {
      const db = await getDB();
      return await db.get('gameState', 'current');
    } catch (error) {
      console.error('Failed to load game state:', error);
      return undefined;
    }
  }, [isReady]);

  // Clear All Data
  const clearAllData = useCallback(async () => {
    if (!isReady) return;

    try {
      const db = await getDB();
      await db.clear('evidence');
      await db.clear('gameState');
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }, [isReady]);

  return {
    isReady,
    saveEvidence,
    loadEvidence,
    loadAllEvidence,
    deleteEvidence,
    saveGameState,
    loadGameState,
    clearAllData,
  };
};
