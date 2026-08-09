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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [sprints, setSprints] = useState<Sprint[]>(initialSprints);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  return (
    <AppContext.Provider value={{
      projects, setProjects,
      sprints, setSprints,
      tasks, setTasks,
      currentUser: initialUser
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
