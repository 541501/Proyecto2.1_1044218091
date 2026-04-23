import create from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  schoolId?: number;
}

interface School {
  id: number;
  name: string;
  description?: string;
  color?: string;
}

interface Block {
  id: number;
  name: string;
}

interface Room {
  id: number;
  number: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  selectedSchool: School | null;
  selectedBlock: Block | null;
  selectedRoom: Room | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  setSelectedSchool: (school: School | null) => void;
  setSelectedBlock: (block: Block | null) => void;
  setSelectedRoom: (room: Room | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      selectedSchool: null,
      selectedBlock: null,
      selectedRoom: null,
      setAuth: (user, token) => {
        set({ user, token });
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', token);
      },
      logout: () => {
        set({ user: null, token: null, selectedSchool: null, selectedBlock: null, selectedRoom: null });
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      },
      setSelectedSchool: (school) => set({ selectedSchool: school }),
      setSelectedBlock: (block) => set({ selectedBlock: block }),
      setSelectedRoom: (room) => set({ selectedRoom: room }),
    }),
    {
      name: 'app-storage',
      getStorage: () => localStorage,
    }
  )
);