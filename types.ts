
export enum GameState {
  MENU = 'MENU',
  CREATING = 'CREATING',
  PLAYING = 'PLAYING',
  LIBRARY = 'LIBRARY',
  SETTINGS = 'SETTINGS'
}

export interface StoryNode {
  id: string;
  content: string;
  imageDescription: string;
  mood: string;
}

export interface Story {
  title: string;
  description: string;
  genre: string;
  requirements: string[];
  originalContent: string;
  currentNodes: StoryNode[];
  targetWordCount?: number;
  isNsfw?: boolean;
  lockedTags?: string[]; // Danh sách các tag tâm trạng được khóa
}
