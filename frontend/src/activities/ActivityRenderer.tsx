import React, { useEffect } from 'react';
import { GestureInput } from '../components/GestureInput';
import type { LanguageCode, NextQuestionPayload } from '../types';
import { DragDropActivity } from './DragDropActivity';
import { EmotionExplorerActivity } from './EmotionExplorerActivity';
import { MemoryMatchActivity } from './MemoryMatchActivity';
import { ObjectRecognitionActivity } from './ObjectRecognitionActivity';
import { PictureCommunicationActivity } from './PictureCommunicationActivity';
import { RealWorldActivity } from './RealWorldActivity';
import { RoutineSequencingActivity } from './RoutineSequencingActivity';
import { SocialStoryActivity } from './SocialStoryActivity';
import { VirtualSocialScenarioActivity } from './VirtualSocialScenarioActivity';
import { VoiceConversationActivity } from './VoiceConversationActivity';

interface Props {
  question: NextQuestionPayload;
  language: LanguageCode;
  largeTargets: boolean;
  voiceSpeed: number;
  audioEnabled: boolean;
  showGestureControl?: boolean;
  onAnswer: (value: string, method?: string, extra?: Record<string, any>) => void;
  disabled?: boolean;
}

/**
 * Approved React Component Router for AI-generated & offline activities.
 * Guarantees NO arbitrary HTML or JavaScript from AI outputs is ever executed.
 */
export const ActivityRenderer: React.FC<Props> = ({
  question,
  language,
  largeTargets,
  voiceSpeed,
  audioEnabled,
  showGestureControl = false,
  onAnswer,
  disabled = false,
}) => {
  // Keyboard accessibility: keys 1..4 select corresponding answer option when options exist
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (disabled || !question.answerOptions.length) return;
      const num = Number(e.key);
      if (num >= 1 && num <= question.answerOptions.length) {
        const opt = question.answerOptions[num - 1];
        if (opt && !['social_story', 'virtual_social_scenario'].includes(question.activityType)) {
          onAnswer(opt.id, 'keyboard');
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [question.questionId, disabled]);

  const renderCore = () => {
    switch (question.activityType) {
      case 'emotion_explorer':
        return <EmotionExplorerActivity question={question} largeTargets={largeTargets} onAnswer={onAnswer} disabled={disabled} />;
      case 'social_story':
        return <SocialStoryActivity question={question} largeTargets={largeTargets} onAnswer={onAnswer} disabled={disabled} />;
      case 'memory_match':
        return <MemoryMatchActivity question={question} onAnswer={onAnswer} disabled={disabled} />;
      case 'drag_drop':
        return <DragDropActivity question={question} onAnswer={onAnswer} disabled={disabled} />;
      case 'routine_sequencing':
        return <RoutineSequencingActivity question={question} onAnswer={onAnswer} disabled={disabled} />;
      case 'voice_conversation':
        return <VoiceConversationActivity question={question} language={language} onAnswer={onAnswer} disabled={disabled} />;
      case 'object_recognition':
        return <ObjectRecognitionActivity question={question} largeTargets={largeTargets} onAnswer={onAnswer} disabled={disabled} />;
      case 'picture_communication':
        return (
          <PictureCommunicationActivity
            question={question}
            language={language}
            voiceSpeed={voiceSpeed}
            audioEnabled={audioEnabled}
            onAnswer={onAnswer}
            disabled={disabled}
          />
        );
      case 'virtual_social_scenario':
        return <VirtualSocialScenarioActivity question={question} onAnswer={onAnswer} disabled={disabled} />;
      case 'therapist_real_world':
        return <RealWorldActivity question={question} onAnswer={onAnswer} disabled={disabled} />;
      default:
        return <EmotionExplorerActivity question={question} largeTargets={largeTargets} onAnswer={onAnswer} disabled={disabled} />;
    }
  };

  return (
    <div className="space-y-5">
      {renderCore()}
      {showGestureControl && question.answerOptions.length > 0 && (
        <div className="max-w-3xl mx-auto">
          <GestureInput options={question.answerOptions} onSelectByGesture={(id) => onAnswer(id, 'gesture')} />
        </div>
      )}
    </div>
  );
};
