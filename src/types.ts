export type Career = 'accounting' | 'tech' | 'marketing';

export interface GameState {
  currentScreen: 'start' | 'title' | 'accounting' | 'tech' | 'marketing' | 'summary';
  completedCareers: Career[];
  lastCareer?: Career;
}
