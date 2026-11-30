import React, { createContext, useContext, useState, useCallback } from 'react';

export type TeachingMode =
  | 'EXPLAIN'
  | 'STEP_BY_STEP'
  | 'SHORTCUT'
  | 'PRACTICE'
  | 'HINT'
  | 'TEST_ME'
  | 'REVISION'
  | 'INTERVIEW'
  | 'DEBUG';

export interface AiPageContext {
  category?: string;
  chapter?: string;
  topic?: string;
  subtopic?: string;
  lessonId?: string;
  difficulty?: string;
}

interface AiContextValue {
  pageContext: AiPageContext | null;
  setPageContext: (ctx: AiPageContext | null) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  pendingPrompt: string | null;
  pendingMode: TeachingMode | null;
  clearPendingPrompt: () => void;
  askAiTutor: (prompt: string, mode?: TeachingMode, openDrawerOnly?: boolean) => void;
}

const AiContext = createContext<AiContextValue | undefined>(undefined);

export const AiContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pageContext, setPageContextState] = useState<AiPageContext | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [pendingMode, setPendingMode] = useState<TeachingMode | null>(null);

  const setPageContext = useCallback((ctx: AiPageContext | null) => {
    setPageContextState(ctx);
  }, []);

  const clearPendingPrompt = useCallback(() => {
    setPendingPrompt(null);
    setPendingMode(null);
  }, []);

  const askAiTutor = useCallback((prompt: string, mode: TeachingMode = 'EXPLAIN', openDrawer = true) => {
    setPendingPrompt(prompt);
    setPendingMode(mode);
    if (openDrawer) {
      setIsAssistantOpen(true);
    }
  }, []);

  return (
    <AiContext.Provider
      value={{
        pageContext,
        setPageContext,
        isAssistantOpen,
        setIsAssistantOpen,
        activeConversationId,
        setActiveConversationId,
        pendingPrompt,
        pendingMode,
        clearPendingPrompt,
        askAiTutor,
      }}
    >
      {children}
    </AiContext.Provider>
  );
};

export const useAiContext = () => {
  const ctx = useContext(AiContext);
  if (!ctx) {
    throw new Error('useAiContext must be used within AiContextProvider');
  }
  return ctx;
};
