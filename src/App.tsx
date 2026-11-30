import React, { useState, useEffect } from 'react';
import { DealRecord, ScreenType, PartyState, TranscriptItem, DealFields, LanguageCode } from './types';
import { storageService } from './utils/storage';
import { extractDealFromTranscript } from './utils/extractor';
import { DEMO_SCRIPTS, getLocalizedDemoDeal } from './utils/demoData';
import { Navbar } from './components/Navbar';
import { HomeScreen } from './screens/HomeScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ConversationScreen } from './screens/ConversationScreen';
import { ClarificationScreen } from './screens/ClarificationScreen';
import { ReadbackConfirmScreen } from './screens/ReadbackConfirmScreen';
import { DealCardScreen } from './screens/DealCardScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { DemoSelectorModal } from './screens/DemoSelectorModal';
import { LanguageProvider, useLanguage } from './i18n';

const DEFAULT_DEAL: DealRecord = {
  id: '',
  version: 1,
  status: 'setup',
  parties: {
    customer: {
      name: '',
      language: 'en',
      roleType: 'Customer',
      confirmed: false
    },
    provider: {
      name: '',
      language: 'en',
      roleType: 'Plumber',
      confirmed: false
    }
  },
  fields: {
    work: '',
    price: null,
    materials: '',
    deadline: '',
    paymentTerms: '',
    extraCharges: 'None'
  },
  transcript: [],
  clarifications: [],
  currentClarificationIndex: 0,
  history: [],
  createdAt: '',
  updatedAt: ''
};

const AppContent: React.FC = () => {
  const { uiLang } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [deal, setDeal] = useState<DealRecord>(() => {
    return storageService.getActiveDeal() || {
      ...DEFAULT_DEAL,
      id: storageService.createNewDealId(),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  });
  const [savedDeals, setSavedDeals] = useState<DealRecord[]>(() => storageService.getDeals());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);

  // Sync active deal to storage
  useEffect(() => {
    storageService.setActiveDeal(deal);
  }, [deal]);

  const handleStartNewDeal = () => {
    const newDeal: DealRecord = {
      ...DEFAULT_DEAL,
      id: storageService.createNewDealId(),
      parties: {
        customer: {
          name: '',
          language: uiLang as LanguageCode,
          roleType: 'Customer',
          confirmed: false
        },
        provider: {
          name: '',
          language: uiLang as LanguageCode,
          roleType: 'Plumber',
          confirmed: false
        }
      },
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setDeal(newDeal);
    setCurrentScreen('setup');
  };

  const handleUpdateCustomer = (updated: Partial<PartyState>) => {
    setDeal((prev) => ({
      ...prev,
      parties: {
        ...prev.parties,
        customer: { ...prev.parties.customer, ...updated }
      }
    }));
  };

  const handleUpdateProvider = (updated: Partial<PartyState>) => {
    setDeal((prev) => ({
      ...prev,
      parties: {
        ...prev.parties,
        provider: { ...prev.parties.provider, ...updated }
      }
    }));
  };

  const handleStartConversation = () => {
    setDeal((prev) => ({
      ...prev,
      status: 'conversation'
    }));
    setCurrentScreen('conversation');
  };

  const handleAddTranscriptItem = (item: Omit<TranscriptItem, 'id' | 'timestamp'>) => {
    const newItem: TranscriptItem = {
      ...item,
      id: `t-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    setDeal((prev) => ({
      ...prev,
      transcript: [...prev.transcript, newItem]
    }));
  };

  const handleFinishConversation = () => {
    const extraction = extractDealFromTranscript(
      deal.transcript,
      deal.parties.customer,
      deal.parties.provider
    );

    const updatedDeal: DealRecord = {
      ...deal,
      fields: extraction.fields,
      clarifications: extraction.clarifications,
      currentClarificationIndex: 0,
      status: extraction.clarifications.length > 0 ? 'clarifying' : 'readback',
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setDeal(updatedDeal);
    storageService.saveDeal(updatedDeal);

    if (extraction.clarifications.length > 0) {
      setCurrentScreen('clarification');
    } else {
      setCurrentScreen('readback');
    }
  };

  const handleAnswerClarification = (updatedFields: DealFields, answer: string) => {
    const currentQ = deal.clarifications[deal.currentClarificationIndex];
    const updatedClarifications = [...deal.clarifications];
    if (currentQ) {
      updatedClarifications[deal.currentClarificationIndex] = {
        ...currentQ,
        answered: true,
        answer
      };
    }

    const nextIndex = deal.currentClarificationIndex + 1;
    const hasMore = nextIndex < updatedClarifications.length;

    const nextDeal: DealRecord = {
      ...deal,
      fields: updatedFields,
      clarifications: updatedClarifications,
      currentClarificationIndex: hasMore ? nextIndex : 0,
      status: hasMore ? 'clarifying' : 'readback',
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setDeal(nextDeal);
    storageService.saveDeal(nextDeal);

    if (hasMore) {
      setCurrentScreen('clarification');
    } else {
      setCurrentScreen('readback');
    }
  };

  const handleSkipOrFinishClarification = () => {
    const nextIndex = deal.currentClarificationIndex + 1;
    if (nextIndex < deal.clarifications.length) {
      setDeal((prev) => ({ ...prev, currentClarificationIndex: nextIndex }));
    } else {
      setDeal((prev) => ({ ...prev, status: 'readback' }));
      setCurrentScreen('readback');
    }
  };

  const handleConfirmParty = (party: 'customer' | 'provider') => {
    const nowTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setDeal((prev) => {
      const updatedCustomer = party === 'customer'
        ? { ...prev.parties.customer, confirmed: true, confirmedAt: nowTimestamp }
        : prev.parties.customer;

      const updatedProvider = party === 'provider'
        ? { ...prev.parties.provider, confirmed: true, confirmedAt: nowTimestamp }
        : prev.parties.provider;

      const bothConfirmed = updatedCustomer.confirmed && updatedProvider.confirmed;

      const updated: DealRecord = {
        ...prev,
        parties: {
          customer: updatedCustomer,
          provider: updatedProvider
        },
        status: bothConfirmed ? 'confirmed' : prev.status,
        updatedAt: nowTimestamp
      };

      storageService.saveDeal(updated);
      setSavedDeals(storageService.getDeals());

      if (bothConfirmed) {
        setTimeout(() => {
          setCurrentScreen('deal_card');
        }, 1200);
      }

      return updated;
    });
  };

  const handleRejectParty = (party: 'customer' | 'provider') => {
    setDeal((prev) => ({
      ...prev,
      parties: {
        ...prev.parties,
        [party]: { ...prev.parties[party], confirmed: false }
      }
    }));
  };

  const handleUpdateField = (field: keyof DealFields, value: any) => {
    setDeal((prev) => {
      const updated: DealRecord = {
        ...prev,
        fields: {
          ...prev.fields,
          [field]: value
        },
        parties: {
          customer: { ...prev.parties.customer, confirmed: false },
          provider: { ...prev.parties.provider, confirmed: false }
        }
      };
      storageService.saveDeal(updated);
      return updated;
    });
  };

  // Step 8: Update deal -> starts steps 2-6 on existing deal, keeps history!
  const handleUpdateDeal = () => {
    const newVersion = deal.version + 1;
    const historyEntry = {
      version: deal.version,
      timestamp: deal.updatedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fields: { ...deal.fields },
      customerConfirmedAt: deal.parties.customer.confirmedAt || '',
      providerConfirmedAt: deal.parties.provider.confirmedAt || ''
    };

    const updatedDeal: DealRecord = {
      ...deal,
      version: newVersion,
      status: 'conversation',
      parties: {
        customer: { ...deal.parties.customer, confirmed: false, confirmedAt: undefined },
        provider: { ...deal.parties.provider, confirmed: false, confirmedAt: undefined }
      },
      history: [...(deal.history || []), historyEntry],
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setDeal(updatedDeal);
    storageService.saveDeal(updatedDeal);
    setCurrentScreen('conversation');
  };

  const handleSelectPreloadedDeal = (selected: DealRecord) => {
    const localized = getLocalizedDemoDeal(selected, uiLang);
    setDeal(localized);
    setCurrentScreen('deal_card');
  };

  const handleStartInteractiveDemo = (script: typeof DEMO_SCRIPTS[0]) => {
    const demoDeal: DealRecord = {
      ...DEFAULT_DEAL,
      id: storageService.createNewDealId(),
      status: 'conversation',
      parties: {
        customer: {
          name: script.defaultCustomer.name,
          language: script.defaultCustomer.lang,
          roleType: 'Customer',
          confirmed: false
        },
        provider: {
          name: script.defaultProvider.name,
          language: script.defaultProvider.lang,
          roleType: script.role.split('&')[0].trim(),
          confirmed: false
        }
      },
      transcript: script.steps.map((st, i) => ({
        id: `t-demo-${i}`,
        speaker: st.speaker,
        speakerName: st.speaker === 'customer' ? script.defaultCustomer.name : script.defaultProvider.name,
        text: st.text,
        timestamp: new Date(Date.now() - (script.steps.length - i) * 15000).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        confidence: 0.98
      })),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setDeal(demoDeal);
    setCurrentScreen('conversation');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans select-none text-slate-900">
      <Navbar
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onOpenDemoSelector={() => setIsDemoModalOpen(true)}
      />

      <main className="flex-1 max-w-md w-full mx-auto p-4">
        {currentScreen === 'home' && (
          <HomeScreen
            onStartNewDeal={handleStartNewDeal}
            onSelectDeal={handleSelectPreloadedDeal}
            savedDeals={savedDeals}
            onOpenHistory={() => setCurrentScreen('history')}
            onOpenDemoSelector={() => setIsDemoModalOpen(true)}
          />
        )}

        {currentScreen === 'setup' && (
          <SetupScreen
            customer={deal.parties.customer}
            provider={deal.parties.provider}
            onUpdateCustomer={handleUpdateCustomer}
            onUpdateProvider={handleUpdateProvider}
            onStartDeal={handleStartConversation}
            soundEnabled={soundEnabled}
          />
        )}

        {currentScreen === 'conversation' && (
          <ConversationScreen
            deal={deal}
            onAddTranscriptItem={handleAddTranscriptItem}
            onFinishConversation={handleFinishConversation}
            soundEnabled={soundEnabled}
          />
        )}

        {currentScreen === 'clarification' && deal.clarifications.length > 0 && (
          <ClarificationScreen
            deal={deal}
            currentQuestion={deal.clarifications[deal.currentClarificationIndex] || deal.clarifications[0]}
            questionIndex={deal.currentClarificationIndex}
            totalQuestions={deal.clarifications.length}
            onAnswerQuestion={handleAnswerClarification}
            onSkipOrFinish={handleSkipOrFinishClarification}
            soundEnabled={soundEnabled}
          />
        )}

        {currentScreen === 'readback' && (
          <ReadbackConfirmScreen
            deal={deal}
            onConfirmParty={handleConfirmParty}
            onRejectParty={handleRejectParty}
            onUpdateField={handleUpdateField}
            soundEnabled={soundEnabled}
          />
        )}

        {currentScreen === 'deal_card' && (
          <DealCardScreen
            deal={deal}
            onUpdateDeal={handleUpdateDeal}
            onViewHistory={() => setCurrentScreen('history')}
            onBackToHome={() => setCurrentScreen('home')}
            soundEnabled={soundEnabled}
          />
        )}

        {currentScreen === 'history' && (
          <HistoryScreen
            deals={savedDeals}
            onSelectDeal={(d) => {
              setDeal(d);
              setCurrentScreen('deal_card');
            }}
            onBack={() => setCurrentScreen('home')}
          />
        )}
      </main>

      <DemoSelectorModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        onSelectPreloadedDeal={handleSelectPreloadedDeal}
        onStartInteractiveDemo={handleStartInteractiveDemo}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;
