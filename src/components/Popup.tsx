import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Settings, User, Key, Check, AlertCircle, Sparkles, ChevronRight, Download, Trash2, X } from 'lucide-react';
import { UserProfile, DEFAULT_USER_PROFILE } from '../types';
import { getUserProfile, saveUserProfile, getApiKey, saveApiKey, hasApiKey, getAiModel, saveAiModel, exportAllData, deleteAllData } from '../services/storage';
import ProfileForm from './ProfileForm';
import ErrorBoundary from './ErrorBoundary';

type TabType = 'home' | 'profile' | 'api' | 'data';

// Composant StatusItem
const StatusItem = React.memo(({
  ok,
  label,
  action
}: {
  ok: boolean;
  label: string;
  action?: () => void;
}) => (
  <div
    className={`flex items-center justify-between p-2 rounded-lg ${
      ok ? 'bg-green-50' : 'bg-amber-50'
    } ${action ? 'cursor-pointer hover:opacity-80' : ''}`}
    onClick={action}
  >
    <div className="flex items-center gap-2">
      {ok ? (
        <Check className="w-4 h-4 text-green-600" />
      ) : (
        <AlertCircle className="w-4 h-4 text-amber-600" />
      )}
      <span className={`text-sm ${ok ? 'text-green-800' : 'text-amber-800'}`}>
        {label}
      </span>
    </div>
    {action && <ChevronRight className="w-4 h-4 text-gray-400" />}
  </div>
));
StatusItem.displayName = 'StatusItem';

// Composant Home Tab
const HomeTab = React.memo(({
  hasKey,
  profile,
  onNavigate
}: {
  hasKey: boolean;
  profile: UserProfile;
  onNavigate: (tab: TabType) => void;
}) => {
  const isProfileConfigured = profile.job || profile.identity;

  const handleNavigateToApi = useCallback(() => onNavigate('api'), [onNavigate]);
  const handleNavigateToProfile = useCallback(() => onNavigate('profile'), [onNavigate]);

  return (
    <div className="space-y-4">
      {/* Status */}
      <div className="space-y-2">
        <StatusItem
          ok={hasKey}
          label={chrome.i18n.getMessage('popup_apiKey')}
          action={!hasKey ? handleNavigateToApi : undefined}
        />
        <StatusItem
          ok={Boolean(isProfileConfigured)}
          label={chrome.i18n.getMessage('popup_profile')}
          action={!isProfileConfigured ? handleNavigateToProfile : undefined}
        />
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-3">
        <h3 className="font-medium text-blue-900 text-sm mb-2">{chrome.i18n.getMessage('popup_welcome')}</h3>
        <p className="text-xs text-blue-800 mb-2">{chrome.i18n.getMessage('popup_welcomeDescription')}</p>
        {!hasKey && (
          <button
            onClick={handleNavigateToApi}
            className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mt-2"
          >
            {chrome.i18n.getMessage('popup_configureApi')}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
        {!isProfileConfigured && (
          <button
            onClick={handleNavigateToProfile}
            className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mt-2"
          >
            {chrome.i18n.getMessage('popup_configureProfile')}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
});
HomeTab.displayName = 'HomeTab';

// Composant API Tab
const ApiTab = React.memo(({
  apiKey,
  setApiKey,
  aiModel,
  onModelChange,
  showApiKey,
  setShowApiKey,
  hasKey,
  onSave,
  saveStatus
}: {
  apiKey: string;
  setApiKey: (key: string) => void;
  aiModel: string;
  onModelChange: (model: string) => Promise<void>;
  showApiKey: boolean;
  setShowApiKey: (show: boolean) => void;
  hasKey: boolean;
  onSave: () => Promise<void>;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
}) => {
  const models = [
    {
      value: 'mistral-small-latest',
      label: 'Mistral Small 3.2',
      name: 'Mistral Small 3.2',
      description: chrome.i18n.getMessage('popup_modelSmallDescription'),
      type: 'Open'
    },
    {
      value: 'mistral-medium-latest',
      label: 'Mistral Medium 3.1',
      name: 'Mistral Medium 3.1',
      description: chrome.i18n.getMessage('popup_modelMediumDescription'),
      type: 'Premier'
    },
    {
      value: 'mistral-large-latest',
      label: 'Mistral Large 3',
      name: 'Mistral Large 3',
      description: chrome.i18n.getMessage('popup_modelLargeDescription'),
      type: 'Open'
    }
  ];

  const selectedModel = models.find(m => m.value === aiModel);

  const handleToggleShowApiKey = useCallback(() => setShowApiKey(!showApiKey), [showApiKey, setShowApiKey]);
  const handleSave = useCallback(() => {
    void onSave();
  }, [onSave]);
  const handleModelChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    void onModelChange(e.target.value);
  }, [onModelChange]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('popup_apiKey')}
        </label>
        <div className="relative">
          <input
            type={showApiKey ? 'text' : 'password'}
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder={chrome.i18n.getMessage('popup_apiKeyPlaceholder')}
            className="w-full px-3 py-2 pr-20 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="button"
            onClick={handleToggleShowApiKey}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-blue-600 hover:text-blue-800"
          >
            {showApiKey ? chrome.i18n.getMessage('common_close') : chrome.i18n.getMessage('common_save')}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('popup_model')}
        </label>
        <select
          value={aiModel}
          onChange={handleModelChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {models.map(model => (
            <option key={model.value} value={model.value}>
              {model.label}
            </option>
          ))}
        </select>
        {selectedModel && (
          <div className="mt-2 p-2 bg-blue-50 rounded-lg">
            <p className="text-xs font-medium text-blue-900 mb-1">
              {selectedModel.name}
            </p>
            <p className="text-xs text-blue-700">
              {selectedModel.description}
            </p>
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">
          {chrome.i18n.getMessage('popup_modelHint')}
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
        <p className="font-medium text-gray-700 mb-1">{chrome.i18n.getMessage('popup_apiKeyHint')}</p>
      </div>

      <button
        onClick={handleSave}
        disabled={!apiKey || saveStatus === 'saving'}
        className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {(() => {
          if (saveStatus === 'saving') {
            return chrome.i18n.getMessage('common_saving');
          }
          if (saveStatus === 'saved') {
            return `✓ ${chrome.i18n.getMessage('common_saved')}`;
          }
          return chrome.i18n.getMessage('popup_saveApi');
        })() as string}
      </button>

      {hasKey && (
        <p className="text-xs text-green-600 text-center">
          ✓ {chrome.i18n.getMessage('popup_apiKey')} {chrome.i18n.getMessage('common_saved')}
        </p>
      )}
    </div>
  );
});
ApiTab.displayName = 'ApiTab';

// Composant Data Tab
const DataTab = React.memo(({
  onExport,
  onDelete
}: {
  onExport: () => Promise<void>;
  onDelete: () => Promise<void>;
}) => {
  const handleExport = useCallback(() => {
    void onExport();
  }, [onExport]);
  const handleDelete = useCallback(() => {
    void onDelete();
  }, [onDelete]);

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-lg p-3">
        <h3 className="font-medium text-gray-800 text-sm mb-2">{chrome.i18n.getMessage('popup_data')}</h3>
        <p className="text-xs text-gray-600">
          {chrome.i18n.getMessage('popup_dataDescription')}
        </p>
      </div>

      <div className="space-y-2">
        <button
          onClick={handleExport}
          className="w-full py-2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          {chrome.i18n.getMessage('popup_exportData')}
        </button>

        <button
          onClick={handleDelete}
          className="w-full py-2 flex items-center justify-center gap-2 border border-red-300 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          {chrome.i18n.getMessage('popup_deleteData')}
        </button>
      </div>
    </div>
  );
});
DataTab.displayName = 'DataTab';

export default function Popup(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [apiKey, setApiKey] = useState('');
  const [aiModel, setAiModel] = useState('mistral-small-latest');
  const [hasKey, setHasKey] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refs pour nettoyer les timeouts
  const saveTimeoutRef = useRef<number | null>(null);
  const apiKeyTimeoutRef = useRef<number | null>(null);

  // Load data on startup - mémorisé avec useCallback
  const loadData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const [loadedProfile, keyExists, storedKey, storedModel] = await Promise.all([
        getUserProfile(),
        hasApiKey(),
        getApiKey(),
        getAiModel()
      ]);
      setProfile(loadedProfile);
      setHasKey(keyExists);
      if (storedKey) {
        setApiKey(storedKey);
      }
      setAiModel(storedModel);
    } catch (loadError) {
      console.error('[Popup] Erreur chargement:', loadError);
      const errorMessage = loadError instanceof Error ? loadError.message : 'Erreur lors du chargement des données';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Cleanup des timeouts au démontage
  useEffect((): (() => void) => (): void => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    if (apiKeyTimeoutRef.current) {
      clearTimeout(apiKeyTimeoutRef.current);
    }
  }, []);

  const handleSaveProfile = useCallback(async (newProfile: UserProfile) => {
    setSaveStatus('saving');
    setError(null);

    // Nettoyer le timeout précédent
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    try {
      await saveUserProfile(newProfile);
      setProfile(newProfile);
      setSaveStatus('saved');

      // Nettoyer le timeout précédent avant d'en créer un nouveau
      saveTimeoutRef.current = window.setTimeout(() => {
        setSaveStatus('idle');
        saveTimeoutRef.current = null;
      }, 2000);
    } catch (saveError) {
      console.error('[Popup] Erreur sauvegarde profil:', saveError);
      const errorMessage = saveError instanceof Error ? saveError.message : 'Erreur lors de la sauvegarde';
      setError(errorMessage);
      setSaveStatus('error');
    }
  }, []);

  const handleSaveApiKey = useCallback(async () => {
    setSaveStatus('saving');
    setError(null);

    // Nettoyer le timeout précédent
    if (apiKeyTimeoutRef.current) {
      clearTimeout(apiKeyTimeoutRef.current);
    }

    try {
      await saveApiKey(apiKey);
      await saveAiModel(aiModel);
      setHasKey(true);
      setSaveStatus('saved');

      // Nettoyer le timeout précédent avant d'en créer un nouveau
      apiKeyTimeoutRef.current = window.setTimeout(() => {
        setSaveStatus('idle');
        apiKeyTimeoutRef.current = null;
      }, 2000);
    } catch (apiKeyError) {
      console.error('[Popup] Erreur sauvegarde API key:', apiKeyError);
      const errorMessage = apiKeyError instanceof Error ? apiKeyError.message : 'Erreur lors de la sauvegarde de la clé API';
      setError(errorMessage);
      setSaveStatus('error');
    }
  }, [apiKey, aiModel]);

  const handleModelChange = useCallback(async (newModel: string) => {
    setAiModel(newModel);
    setError(null);
    try {
      await saveAiModel(newModel);
    } catch (modelError) {
      console.error('[Popup] Erreur sauvegarde modèle:', modelError);
      const errorMessage = modelError instanceof Error ? modelError.message : 'Erreur lors de la sauvegarde du modèle';
      setError(errorMessage);
    }
  }, []);

  const handleExportData = useCallback(async () => {
    setError(null);
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'linkedin-ai-commenter-data.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (exportError) {
      console.error('[Popup] Erreur export données:', exportError);
      const errorMessage = exportError instanceof Error ? exportError.message : 'Erreur lors de l\'export des données';
      setError(errorMessage);
    }
  }, []);

  const handleDeleteAllData = useCallback(async (): Promise<void> => {
    // Confirmation dialog for data deletion
    const confirmMessage = chrome.i18n.getMessage('popup_deleteConfirm');
    // Using window.confirm for critical user confirmations in browser extensions
    // This is the standard approach for extension popups
    const userConfirmed: boolean = Boolean(window.confirm(confirmMessage));

    if (userConfirmed) {
      setError(null);
      try {
        await deleteAllData();
        setProfile(DEFAULT_USER_PROFILE);
        setApiKey('');
        setHasKey(false);
      } catch (deleteError) {
        console.error('[Popup] Erreur suppression données:', deleteError);
        const errorMessage = deleteError instanceof Error ? deleteError.message : 'Erreur lors de la suppression des données';
        setError(errorMessage);
      }
    }
  }, []);

  if (isLoading) {
    return (
      <ErrorBoundary>
        <div className="w-80 p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="w-80 bg-white">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <p className="text-xs text-red-800 flex-1">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 flex-shrink-0"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-4 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <h1 className="font-semibold">LinkedIn AI Commenter</h1>
          </div>
          <p className="text-xs text-blue-100 mt-1">{chrome.i18n.getMessage('popup_welcomeDescription')}</p>
        </div>

        {/* Navigation */}
        <div className="flex border-b border-gray-200">
          {[
            { id: 'home' as TabType, icon: Sparkles, label: chrome.i18n.getMessage('popup_home') },
            { id: 'profile' as TabType, icon: User, label: chrome.i18n.getMessage('popup_profile') },
            { id: 'api' as TabType, icon: Key, label: chrome.i18n.getMessage('popup_api') },
            { id: 'data' as TabType, icon: Settings, label: chrome.i18n.getMessage('popup_data') }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-1 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4 mx-auto mb-0.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 max-h-96 overflow-y-auto">
          {activeTab === 'home' && (
            <HomeTab
              hasKey={hasKey}
              profile={profile}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileForm
              profile={profile}
              onSave={p => {
                void handleSaveProfile(p);
              }}
              saveStatus={saveStatus}
            />
          )}

          {activeTab === 'api' && (
            <ApiTab
              apiKey={apiKey}
              setApiKey={setApiKey}
              aiModel={aiModel}
              onModelChange={handleModelChange}
              showApiKey={showApiKey}
              setShowApiKey={setShowApiKey}
              hasKey={hasKey}
              onSave={handleSaveApiKey}
              saveStatus={saveStatus}
            />
          )}

          {activeTab === 'data' && (
            <DataTab
              onExport={handleExportData}
              onDelete={handleDeleteAllData}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">v1.0.0</p>
        </div>
      </div>
    </ErrorBoundary>
  );
}
