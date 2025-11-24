import React, { createContext, useState, useContext, ReactNode } from 'react';

export interface ClassItem {
  id: string;
  title: string;
  time: string;
  location: string;
  students: number;
  icon: string; 
  days: string[]; 
  status: 'Taken' | 'Pending' | 'Cancelled';
}

interface ClassContextType {
  classes: ClassItem[];
  history: ClassItem[]; 
  addClass: (item: ClassItem) => void;
  deleteClass: (id: string) => void;
  updateClass: (id: string, updated: Partial<ClassItem>) => void;
  restoreClass: (id: string) => void; 
}

const ClassContext = createContext<ClassContextType | undefined>(undefined);

const INITIAL_DATA: ClassItem[] = [
  { id: '1', title: 'CS101 - Intro to Programming', time: '10:00 AM - 11:30 AM', location: 'Hall A', students: 45, icon: 'laptop-outline', days: ['Mon', 'Wed', 'Fri'], status: 'Pending' },
  { id: '2', title: 'MA203 - Calculus', time: '1:00 PM - 2:30 PM', location: 'Room 210', students: 30, icon: 'calculator-outline', days: ['Tue', 'Thu'], status: 'Taken' },
];

export const ClassProvider = ({ children }: { children: ReactNode }) => {
  const [classes, setClasses] = useState<ClassItem[]>(INITIAL_DATA);
  const [history, setHistory] = useState<ClassItem[]>([]);

  const addClass = (item: ClassItem) => {
    setClasses((prev) => [...prev, item]);
  };

  const deleteClass = (id: string) => {
    const classToDelete = classes.find(c => c.id === id);
    if (classToDelete) {
      setHistory(prev => [classToDelete, ...prev]);
      setClasses((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const restoreClass = (id: string) => {
    const classToRestore = history.find(c => c.id === id);
    if (classToRestore) {
      setClasses(prev => [...prev, classToRestore]);
      setHistory(prev => prev.filter(c => c.id !== id));
    }
  };

  const updateClass = (id: string, updated: Partial<ClassItem>) => {
    setClasses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  };

  return (
    <ClassContext.Provider value={{ classes, history, addClass, deleteClass, updateClass, restoreClass }}>
      {children}
    </ClassContext.Provider>
  );
};

export const useClasses = () => {
  const context = useContext(ClassContext);
  if (!context) throw new Error("useClasses must be used within a ClassProvider");
  return context;
};