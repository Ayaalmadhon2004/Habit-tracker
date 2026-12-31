// Dependency injection: the app asks for "a HabitRepository" and the root decides which one.
import { createContext, ReactNode, useContext } from 'react';
import { HabitRepository } from './habitRepository';

const HabitRepositoryContext = createContext<HabitRepository | null>(null);

interface Props {
  repository: HabitRepository; // must stay the same object between renders
  children: ReactNode;
}

export function HabitRepositoryProvider({ repository, children }: Props) {
  return <HabitRepositoryContext.Provider value={repository}>{children}</HabitRepositoryContext.Provider>;
}

export function useHabitRepository(): HabitRepository {
  const repository = useContext(HabitRepositoryContext);
  if (!repository) throw new Error('useHabitRepository must be used inside HabitRepositoryProvider');
  return repository;
}
