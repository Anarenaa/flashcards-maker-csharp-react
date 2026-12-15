export type EntityId = number | string;

export type PageSize = number | "all";

export interface AuthUser {
  id?: EntityId;
  userName: string;
  email?: string;
  avatarUrl?: string | null;
  isPublic?: boolean;
  roles?: string[];
}

export interface UserProfile {
  id?: EntityId;
  userName: string;
  email: string;
  avatarUrl?: string | null;
  isPublic: boolean;
  createdAt?: string;
  lastActivity?: string | null;
  setsCount: number;
  publicSetsCount?: number;
  flashcardsCount: number;
  completedSets: number;
  masteredCards: number;
  roles?: string[];
}

export interface Category {
  id: number;
  name: string;
}

export interface SetTypeOption {
  id: number;
  name: string;
  value?: number;
}

export interface LanguageOption {
  code: string;
  fullCode: string;
  name: string;
}

export interface FlashcardSet {
  id: number;
  name: string;
  description?: string | null;
  isPublic: boolean;
  type: number;
  typeName?: string;
  fromLangCode?: string | null;
  toLangCode?: string | null;
  fromLang?: string | null;
  toLang?: string | null;
  isGenerated?: boolean;
  progress?: number;
  flashcardsCount: number;
  userId?: EntityId;
  userName?: string;
  userAvatarUrl?: string | null;
  avatarUrl?: string | null;
  categories?: Category[];
  createdAt?: string;
  lastUpdatedAt?: string | null;
}

export interface SetPayload {
  type: number;
  name: string;
  description: string;
  isPublic: boolean;
  toLang: string;
  fromLang?: string;
}

export interface FlashcardContext {
  id: number;
  sentence: string;
  translation?: string | null;
}

export interface Flashcard {
  id: number;
  term: string;
  definition: string;
  imageUrl?: string | null;
  fromLangCode?: string | null;
  toLangCode?: string | null;
  fromLang?: string | null;
  toLang?: string | null;
  setId?: number;
  contexts?: FlashcardContext[];
}

export interface GeneratedFlashcardDraft {
  term: string;
  definition: string;
}

export interface GenerateSetResponse {
  name?: string;
  description?: string;
  setInfo: {
    type: number;
    toLang: string;
    fromLang?: string | null;
    name: string;
    description?: string | null;
    isPublic: boolean;
  };
  flashcards: GeneratedFlashcardDraft[];
  cards?: GeneratedFlashcardDraft[];
}

export interface PaginatedResponse<T> {
  items: T[];
  currentPage: number;
  totalPages?: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages?: number;
  pageSize?: PageSize;
  totalItems: number;
  startItem: number;
  endItem: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export interface SetsFiltersState {
  categoryId: string;
  setType: string;
  fromLangCode: string;
  progress: string;
  searchText: string;
}

export type PracticeModeId = 1 | 2 | 3 | 4 | 5;

export interface PracticeMode {
  id: PracticeModeId;
  name: string;
}

export interface PracticeLimits {
  reviewLimit: number;
  quizLimit: number;
  matchingLimit: number;
  writingLimit: number;
}

export interface PracticeProgressResponse {
  progress: number;
}

export interface MatchingItem {
  id: number;
  text: string;
  cardId?: number;
  type?: string;
}

export interface PracticeTaskItem {
  type: number;
  card?: Flashcard;
  cards?: Flashcard[];
  options?: string[];
  correctAnswer?: string;
  question?: string;
  leftItems?: MatchingItem[];
  rightItems?: MatchingItem[];
}

export interface PracticeSessionResponse {
  completed?: boolean;
  flashcards?: Flashcard[];
  selectedActivity?: number;
}

export interface PracticeResultItem {
  FlashcardId: number;
  IsCorrect: boolean;
  ReviewType: number;
}

export interface LoginPayload {
  userNameOrEmail: string;
  password: string;
}

export interface RegisterPayload {
  userName: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface VerifyEmailPayload {
  email: string;
}

export interface ChangePasswordPayload {
  token: string;
  email?: string;
  newPassword?: string;
  password?: string;
  confirmPassword?: string;
}

export interface SupportEmailPayload {
  subject: string;
  message: string;
  email?: string;
}
