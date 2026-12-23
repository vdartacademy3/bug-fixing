import React from 'react';
import {
  ArrowRightCircle,
  ArrowUpCircle,
  Footprints,
  Hand,
  Laugh,
  MessageSquare,
  MessagesSquare,
  Music,
  ShieldAlert,
  Smile,
  Swords,
  User,
  Zap,
} from 'lucide-react';
import { AnimationClipDescriptor, CanonicalAnimationState } from '../characters/types';

export interface ActionControlDef {
  state: CanonicalAnimationState;
  actionKey: string;
  label: string;
  shortLabel: string;
  tooltip: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const CHARACTER_ACTION_BUTTONS: ActionControlDef[] = [
  {
    state: 'IDLE',
    actionKey: 'idle',
    label: 'Idle',
    shortLabel: 'Idle',
    tooltip: 'Balanced standing idle pose (continuous loop)',
    icon: User,
  },
  {
    state: 'DANCE',
    actionKey: 'dance',
    label: 'Dance',
    shortLabel: 'Dance',
    tooltip: 'Play rhythmic groove dance & return to Idle',
    icon: Music,
  },
  {
    state: 'WALK',
    actionKey: 'walk',
    label: 'Walk',
    shortLabel: 'Walk',
    tooltip: 'Natural grounded walking cycle',
    icon: Footprints,
  },
  {
    state: 'RUN',
    actionKey: 'run',
    label: 'Run',
    shortLabel: 'Run',
    tooltip: 'Athletic running stride cycle',
    icon: Zap,
  },
  {
    state: 'JUMP',
    actionKey: 'jump',
    label: 'Jump',
    shortLabel: 'Jump',
    tooltip: 'Running jump action (auto-returns to Idle)',
    icon: ArrowUpCircle,
  },
  {
    state: 'WAVE',
    actionKey: 'wave',
    label: 'Wave',
    shortLabel: 'Wave',
    tooltip: 'Friendly greeting wave & return to Idle',
    icon: Hand,
  },
  {
    state: 'TALK',
    actionKey: 'talk',
    label: 'Talk',
    shortLabel: 'Talk',
    tooltip: 'Conversational speaking pose',
    icon: MessageSquare,
  },
  {
    state: 'TALK_GESTURE',
    actionKey: 'talkGesture',
    label: 'Talk Gesture',
    shortLabel: 'Gesture',
    tooltip: 'Expressive speaking with natural hand gestures',
    icon: MessagesSquare,
  },
  {
    state: 'LAUGH',
    actionKey: 'laugh',
    label: 'Laugh',
    shortLabel: 'Laugh',
    tooltip: 'Natural chuckle expression & return to Idle',
    icon: Smile,
  },
  {
    state: 'LAUGH_HARD',
    actionKey: 'laughHard',
    label: 'Laugh Hard',
    shortLabel: 'Big Laugh',
    tooltip: 'Expressive hearty laugh & return to Idle',
    icon: Laugh,
  },
  {
    state: 'PUNCH',
    actionKey: 'punch',
    label: 'Punch',
    shortLabel: 'Punch',
    tooltip: 'Forward punch action (one-shot -> Idle)',
    icon: Swords,
  },
  {
    state: 'PUSH',
    actionKey: 'push',
    label: 'Push',
    shortLabel: 'Push',
    tooltip: 'Two-handed push action (one-shot -> Idle)',
    icon: ArrowRightCircle,
  },
  {
    state: 'KNOCKDOWN',
    actionKey: 'knockdown',
    label: 'Knockdown',
    shortLabel: 'Knockdown',
    tooltip: 'Knockdown & smooth recovery back to Idle',
    icon: ShieldAlert,
  },
];

interface ActionControlsPanelProps {
  activeState: CanonicalAnimationState;
  characterId?: string;
  descriptors?: AnimationClipDescriptor[];
  isLoading?: boolean;
  compact?: boolean;
  onSelectAction: (state: CanonicalAnimationState, actionKey: string) => void;
}

export const ActionControlsPanel: React.FC<ActionControlsPanelProps> = ({
  activeState,
  characterId,
  descriptors = [],
  isLoading = false,
  compact = false,
  onSelectAction,
}) => {
  const statusMap = new Map<CanonicalAnimationState, AnimationClipDescriptor>();
  descriptors.forEach((d) => statusMap.set(d.state, d));

  if (isLoading) {
    return (
      <div
        data-testid={compact ? 'chat-action-controls-loading' : 'studio-action-controls-loading'}
        className="text-[11px] text-vcamp-muted py-2 px-2 text-center bg-slate-50 rounded-xl border border-vcamp-border"
      >
        Loading avatar actions...
      </div>
    );
  }

  const supportedButtons = CHARACTER_ACTION_BUTTONS.filter(
    (btn) => statusMap.get(btn.state)?.status === 'valid'
  );

  if (supportedButtons.length === 0) {
    return (
      <div
        data-testid={compact ? 'chat-action-controls-empty' : 'studio-action-controls-empty'}
        className="text-[11px] text-vcamp-muted py-2 px-2 text-center bg-slate-50 rounded-xl border border-vcamp-border"
      >
        No actions configured for this avatar.
      </div>
    );
  }

  return (
    <div
      data-testid={compact ? 'chat-action-controls' : 'studio-action-controls'}
      data-character-id={characterId}
      className={
        compact
          ? 'grid grid-cols-4 gap-1.5'
          : 'grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2'
      }
    >
      {supportedButtons.map((btn) => {
        const Icon = btn.icon;
        const isActive = activeState === btn.state;
        const tip = btn.tooltip;

        return (
          <button
            key={`${characterId || 'avatar'}-${btn.state}`}
            type="button"
            title={tip}
            data-testid={`action-btn-${btn.actionKey}`}
            onClick={() => onSelectAction(btn.state, btn.actionKey)}
            className={`group flex items-center justify-center gap-1 rounded-xl border transition-all font-semibold select-none ${
              compact ? 'px-1.5 py-1.5 text-[10px]' : 'px-2.5 py-2 text-[11px]'
            } ${
              isActive
                ? 'bg-vcamp-primary border-vcamp-primary text-white shadow-sm'
                : 'bg-white border-vcamp-border text-vcamp-text hover:bg-vcamp-secondary hover:border-blue-300 hover:text-vcamp-primary'
            }`}
          >
            <Icon
              className={`shrink-0 ${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${
                isActive
                  ? 'text-white'
                  : 'text-vcamp-primary group-hover:scale-105 transition-transform'
              }`}
            />
            <span className="truncate">{compact ? btn.shortLabel : btn.label}</span>
          </button>
        );
      })}
    </div>
  );
};
