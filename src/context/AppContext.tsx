import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Project, Sprint, Task, User } from '../types';
import { projects as initialProjects, sprints as initialSprints, tasks as initialTasks, currentUser as initialUser } from '../data/mockData';

interface AppContextType {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  sprints: Sprint[];
  setSprints: React.Dispatch<React.SetStateAction<Sprint[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  currentUser: User;
  // Auth state (FR-URM-04 / FR-URM-06)
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [sprints, setSprints] = useState<Sprint[]>(initialSprints);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  return (
    <AppContext.Provider value={{
      projects, setProjects,
      sprints, setSprints,
      tasks, setTasks,
      currentUser: initialUser,
      isAuthenticated,
      login,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
}
