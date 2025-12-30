import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { UserProfile } from '../types';
import { Check, AlertCircle, X } from 'lucide-react';

interface ProfileFormProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error'; // Optional as we manage our own state
}

// Custom hook for smart auto-save
function useAutoSave<T>(
  currentValue: T,
  savedValue: T,
  onSave: (value: T) => Promise<void> | void,
  debounceMs: number = 800
): { isSaving: boolean; lastSaved: boolean } {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const lastSavedValueRef = useRef<T>(savedValue);
  const isInitialMount = useRef(true);

  // Deep comparison to detect real changes
  const hasChanged = useCallback((current: T, saved: T): boolean => {
    if (current === saved) {
      return false;
    }
    if (typeof current !== 'object' || current === null) {
      return current !== saved;
    }

    const currentStr = JSON.stringify(current);
    const savedStr = JSON.stringify(saved);
    return currentStr !== savedStr;
  }, []);

  // Save function
  const save = useCallback(async (value: T): Promise<void> => {
    // Only save if really changed
    if (!hasChanged(value, lastSavedValueRef.current)) {
      return;
    }

    setIsSaving(true);
    setLastSaved(false);

    try {
      const result = onSave(value);
      if (result instanceof Promise) {
        await result;
      }
      lastSavedValueRef.current = value;
      setLastSaved(true);

      // Hide indicator after 1.5s
      window.setTimeout(() => setLastSaved(false), 1500);
    } catch (error) {
      console.error('[ProfileForm] Auto-save error:', error);
      // Propager l'erreur pour qu'elle puisse être gérée par le composant parent
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [onSave, hasChanged]);

  // Auto-save with debounce
  useEffect(() => {
    // Ignore first render
    if (isInitialMount.current) {
      isInitialMount.current = false;
      lastSavedValueRef.current = savedValue;
      return undefined;
    }

    // Check if value has changed
    if (!hasChanged(currentValue, lastSavedValueRef.current)) {
      return undefined;
    }

    // Cancel previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Schedule save
    timeoutRef.current = window.setTimeout(() => {
      save(currentValue).catch(error => {
        // L'erreur est déjà loggée dans save(), on ne fait rien de plus ici
        // car elle sera propagée et gérée par le composant parent
        console.error('[useAutoSave] Error caught:', error);
      });
    }, debounceMs);

    // Cleanup
    return (): void => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentValue, savedValue, save, debounceMs, hasChanged]);

  // Update reference when saved value changes (from outside)
  useEffect(() => {
    if (!isSaving) {
      lastSavedValueRef.current = savedValue;
    }
  }, [savedValue, isSaving]);

  return { isSaving, lastSaved };
}

export default function ProfileForm({ profile, onSave }: ProfileFormProps): React.JSX.Element {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [wordsInput, setWordsInput] = useState(profile.wordsToAvoid.join(', '));
  const [expressionsInput, setExpressionsInput] = useState(profile.favoriteExpressions.join(', '));
  const [localSaveStatus, setLocalSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Sync with external profile only if really different - optimisé avec useRef pour éviter les boucles
  const prevProfileRef = useRef<string>('');

  useEffect(() => {
    // Éviter les boucles infinies en comparant seulement avec le profil externe
    const externalStr = JSON.stringify(profile);

    // Only sync if external profile is really different and we're not saving
    if (externalStr !== prevProfileRef.current && localSaveStatus !== 'saving') {
      prevProfileRef.current = externalStr;
      setFormData(profile);
      setWordsInput(profile.wordsToAvoid.join(', '));
      setExpressionsInput(profile.favoriteExpressions.join(', '));
    }
  }, [profile, localSaveStatus]);

  // Build complete profile - mémorisé avec useMemo (retourne directement la valeur)
  const buildProfile = useMemo<UserProfile>(() => ({
    ...formData,
    wordsToAvoid: wordsInput.split(',').map(w => w.trim()).filter(Boolean),
    favoriteExpressions: expressionsInput.split(',').map(e => e.trim()).filter(Boolean)
  }), [formData, wordsInput, expressionsInput]);

  // Optimized save function
  const handleSave = useCallback((profileToSave: UserProfile): Promise<void> => {
    setLocalSaveStatus('saving');
    setError(null);
    try {
      onSave(profileToSave);
      setLocalSaveStatus('saved');
      window.setTimeout(() => {
        setLocalSaveStatus('idle');
      }, 2000);
      return Promise.resolve();
    } catch (saveError) {
      setLocalSaveStatus('idle');
      const errorMessage = saveError instanceof Error ? saveError.message : 'Erreur lors de la sauvegarde';
      setError(errorMessage);
      return Promise.reject(saveError instanceof Error ? saveError : new Error(String(saveError)));
    }
  }, [onSave]);

  // Smart auto-save - buildProfile est maintenant une valeur mémorisée
  const { isSaving, lastSaved } = useAutoSave(buildProfile, profile, handleSave, 800);

  // Optimized handlers
  const handleFieldChange = useCallback((field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleButtonChange = useCallback((field: keyof UserProfile, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    void handleSave(buildProfile);
  }, [handleSave, buildProfile]);

  // Mémoriser les arrays d'options
  const expertiseOptions = [
    { value: 'beginner', label: chrome.i18n.getMessage('profile_expertiseBeginner') },
    { value: 'intermediate', label: chrome.i18n.getMessage('profile_expertiseIntermediate') },
    { value: 'expert', label: chrome.i18n.getMessage('profile_expertiseExpert') }
  ];

  const goalOptions = [
    { value: 'visibility', label: chrome.i18n.getMessage('profile_goalVisibility') },
    { value: 'authority', label: chrome.i18n.getMessage('profile_goalAuthority') },
    { value: 'networking', label: chrome.i18n.getMessage('profile_goalNetworking') },
    { value: 'leads', label: chrome.i18n.getMessage('profile_goalLeads') }
  ];

  const emojiOptions = [
    { value: 'never', label: chrome.i18n.getMessage('profile_emojiNever') },
    { value: 'light', label: chrome.i18n.getMessage('profile_emojiLight') },
    { value: 'normal', label: chrome.i18n.getMessage('profile_emojiNormal') }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4 relative">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between mb-4">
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

      {/* Indicateur d'auto-save discret en position absolue - toujours présent pour éviter le reflow */}
      <div
        className={`absolute top-0 right-0 flex items-center gap-2 text-xs z-10 bg-white/90 px-2 py-1 rounded shadow-sm transition-opacity duration-200 ${
          (isSaving || lastSaved) ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {isSaving && (
          <span className="flex items-center gap-1 text-gray-500">
            <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            {chrome.i18n.getMessage('common_saving')}
          </span>
        )}
        {lastSaved && !isSaving && (
          <span className="flex items-center gap-1 text-green-600">
            <Check className="w-3 h-3" />
            {chrome.i18n.getMessage('common_saved')}
          </span>
        )}
      </div>

      {/* Identité */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_identity')}
        </label>
        <textarea
          value={formData.identity}
          onChange={e => handleFieldChange('identity', e.target.value)}
          placeholder={chrome.i18n.getMessage('profile_identityPlaceholder')}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Métier */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_job')}
        </label>
        <input
          type="text"
          value={formData.job}
          onChange={e => handleFieldChange('job', e.target.value)}
          placeholder={chrome.i18n.getMessage('profile_jobPlaceholder')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Niveau d'expertise */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_expertise')}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {expertiseOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleButtonChange('expertise', option.value)}
              className={`py-2 px-2 text-xs rounded-lg border transition-colors ${
                formData.expertise === option.value
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Objectif LinkedIn */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_goal')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {goalOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleButtonChange('goal', option.value)}
              className={`py-2 px-3 text-xs rounded-lg border transition-colors ${
                formData.goal === option.value
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ton */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_tone')}
        </label>
        <select
          value={formData.tone}
          onChange={e => handleFieldChange('tone', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="neutral">{chrome.i18n.getMessage('profile_toneNeutral')}</option>
          <option value="professional">{chrome.i18n.getMessage('profile_toneProfessional')}</option>
          <option value="direct">{chrome.i18n.getMessage('profile_toneDirect')}</option>
          <option value="pedagogical">{chrome.i18n.getMessage('profile_tonePedagogical')}</option>
          <option value="sarcastic">{chrome.i18n.getMessage('profile_toneSarcastic')}</option>
        </select>
      </div>

      {/* Vouvoiement / Tutoiement */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_formality')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleButtonChange('formality', 'vous')}
            className={`py-2 text-sm rounded-lg border transition-colors ${
              formData.formality === 'vous'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            {chrome.i18n.getMessage('profile_formalityVous')}
          </button>
          <button
            type="button"
            onClick={() => handleButtonChange('formality', 'tu')}
            className={`py-2 text-sm rounded-lg border transition-colors ${
              formData.formality === 'tu'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            {chrome.i18n.getMessage('profile_formalityTu')}
          </button>
        </div>
      </div>

      {/* Comment Language */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_commentLanguage')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleButtonChange('language', 'fr')}
            className={`py-2 text-sm rounded-lg border transition-colors ${
              formData.language === 'fr'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            {chrome.i18n.getMessage('profile_commentLanguageFr')}
          </button>
          <button
            type="button"
            onClick={() => handleButtonChange('language', 'en')}
            className={`py-2 text-sm rounded-lg border transition-colors ${
              formData.language === 'en'
                ? 'bg-blue-50 border-blue-500 text-blue-700'
                : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            {chrome.i18n.getMessage('profile_commentLanguageEn')}
          </button>
        </div>
      </div>

      {/* Emojis */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_emojiUsage')}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {emojiOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleButtonChange('emojiUsage', option.value)}
              className={`py-2 px-2 text-xs rounded-lg border transition-colors ${
                formData.emojiUsage === option.value
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mots à éviter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_wordsToAvoid')}
        </label>
        <input
          type="text"
          value={wordsInput}
          onChange={e => setWordsInput(e.target.value)}
          placeholder={chrome.i18n.getMessage('profile_wordsToAvoidPlaceholder')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="text-xs text-gray-500 mt-1">{chrome.i18n.getMessage('profile_wordsToAvoidHint')}</p>
      </div>

      {/* Expressions favorites */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {chrome.i18n.getMessage('profile_favoriteExpressions')}
        </label>
        <input
          type="text"
          value={expressionsInput}
          onChange={e => setExpressionsInput(e.target.value)}
          placeholder={chrome.i18n.getMessage('profile_favoriteExpressionsPlaceholder')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="text-xs text-gray-500 mt-1">{chrome.i18n.getMessage('profile_favoriteExpressionsHint')}</p>
      </div>

      {/* Bouton sauvegarder (optionnel maintenant) */}
      <button
        type="submit"
        disabled={localSaveStatus === 'saving' || isSaving}
        className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {(() => {
          if (localSaveStatus === 'saving' || isSaving) {
            return chrome.i18n.getMessage('profile_saveButtonSaving');
          }
          if (localSaveStatus === 'saved') {
            return chrome.i18n.getMessage('profile_saveButtonSaved');
          }
          return chrome.i18n.getMessage('profile_saveButton');
        })() as string}
      </button>
    </form>
  );
}
