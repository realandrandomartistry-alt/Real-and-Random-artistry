import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, MessageCircle, MessageSquarePlus, X } from 'lucide-react';
import {
  QUICK_CHAT_CATEGORIES,
  QuickChatContext,
  buildQuickChatWhatsAppUrl,
  getQuickChatContextLabel,
} from '../data/quickChat';
import { useSiteData } from '../contexts/SiteDataContext';

interface QuickChatModalProps {
  isOpen: boolean;
  context: QuickChatContext;
  onClose: () => void;
}

export function QuickChatModal({
  isOpen,
  context,
  onClose,
}: QuickChatModalProps) {
  const { productMap, contactContent } = useSiteData();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Reset selections cleanly each time the modal opens fresh
  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds([]);
    setShowCustomInput(false);
    setCustomQuestion('');
  }, [isOpen]);

  // Prevent background scroll and handle Escape key cleanly when open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const trimmedCustom = customQuestion.trim();
  const hasCustom = showCustomInput && trimmedCustom.length > 0;
  const totalSelected = selectedIds.length + (hasCustom ? 1 : 0);
  const contextLabel = getQuickChatContextLabel(context, productMap);

  const whatsappHref = useMemo(
    () =>
      totalSelected > 0
        ? buildQuickChatWhatsAppUrl(
            context,
            selectedIds,
            hasCustom ? trimmedCustom : '',
            {
              productMap,
              studioName: contactContent.name,
              phoneRaw: contactContent.phoneRaw,
            }
          )
        : '',
    [
      context,
      selectedIds,
      hasCustom,
      trimmedCustom,
      totalSelected,
      productMap,
      contactContent.name,
      contactContent.phoneRaw,
    ]
  );

  if (!isOpen) return null;

  const toggleQuestion = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCustomOption = () => {
    setShowCustomInput((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          textareaRef.current?.focus();
          textareaRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }, 60);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    setCustomQuestion('');
    setShowCustomInput(false);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-chat-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Quick Chat backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-light-on-surface/50 animate-fade-in cursor-default"
      />

      {/* Bottom Sheet (mobile) / Centered Modal (desktop) */}
      <div className="relative z-10 w-full sm:max-w-lg max-h-[88dvh] sm:max-h-[84vh] bg-light-surface-container-lowest text-light-on-surface rounded-t-2xl sm:rounded-lg border-t sm:border border-light-outline-variant shadow-xl flex flex-col overflow-hidden animate-slide-up-sheet sm:animate-scale-in">
        {/* Mobile grab handle */}
        <div
          aria-hidden="true"
          className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-light-outline-variant" />
        </div>

        {/* Sticky Header */}
        <div className="px-5 pt-2 pb-4 sm:pt-5 border-b border-light-outline-variant flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="quick-chat-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Quick Chat
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
              Select the questions you want to ask us.
            </p>
            {contextLabel && (
              <p className="font-label text-label-sm text-light-primary mt-1.5 truncate">
                About: {contextLabel}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Chat"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Independently Scrollable Questions Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 flex flex-col gap-5">
          {QUICK_CHAT_CATEGORIES.map((category) => (
            <fieldset key={category.id} className="flex flex-col gap-2">
              <legend className="font-label text-label-sm text-light-tertiary mb-1">
                {category.label}
              </legend>

              {category.questions.map((question) => {
                const isSelected = selectedIds.includes(question.id);
                return (
                  <button
                    key={question.id}
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => toggleQuestion(question.id)}
                    className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded border transition-colors min-h-[44px] cursor-pointer ${
                      isSelected
                        ? 'border-light-primary bg-light-primary/[0.06] text-light-on-surface'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-sm border inline-flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-light-primary border-light-primary text-light-on-primary'
                          : 'border-light-outline bg-light-surface-container-lowest'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </span>
                    <span className="font-body text-body-md leading-snug">
                      {question.text}
                    </span>
                  </button>
                );
              })}
            </fieldset>
          ))}

          {/* Ask Something Else (Custom Question) */}
          <fieldset className="flex flex-col gap-2 pb-1">
            <legend className="font-label text-label-sm text-light-tertiary mb-1">
              Custom Question
            </legend>
            <button
              type="button"
              role="checkbox"
              aria-checked={showCustomInput}
              onClick={toggleCustomOption}
              className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded border transition-colors min-h-[44px] cursor-pointer ${
                showCustomInput
                  ? 'border-light-primary bg-light-primary/[0.06] text-light-on-surface'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-sm border inline-flex items-center justify-center shrink-0 transition-colors ${
                  showCustomInput
                    ? 'bg-light-primary border-light-primary text-light-on-primary'
                    : 'border-light-outline bg-light-surface-container-lowest'
                }`}
              >
                {showCustomInput ? (
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                ) : (
                  <MessageSquarePlus className="w-3 h-3 text-light-on-surface-variant" />
                )}
              </span>
              <span className="font-body text-body-md font-medium leading-snug">
                Ask Something Else
              </span>
            </button>

            {showCustomInput && (
              <div className="pt-1">
                <label htmlFor="quick-chat-custom-input" className="sr-only">
                  Type your custom question
                </label>
                <textarea
                  ref={textareaRef}
                  id="quick-chat-custom-input"
                  rows={3}
                  maxLength={350}
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Type your question here (e.g., can you write a birthday note inside?)..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none resize-none"
                />
                <p className="font-mono text-mono-sm text-light-on-surface-variant text-right tabular-nums mt-1">
                  {customQuestion.length} / 350
                </p>
              </div>
            )}
          </fieldset>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {totalSelected === 0
                ? 'Select at least one question to continue'
                : `${totalSelected} question${totalSelected === 1 ? '' : 's'} selected`}
            </span>
            {totalSelected > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="font-label text-label-sm text-light-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear all
              </button>
            )}
          </div>

          {totalSelected > 0 ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 transition-opacity min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Send via WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-whatsapp/45 text-on-whatsapp font-label text-label-lg cursor-not-allowed min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Send via WhatsApp</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
