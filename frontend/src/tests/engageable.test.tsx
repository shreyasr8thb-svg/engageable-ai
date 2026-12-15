import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { NextQuestionSchema } from '../ai/schemas';
import { ActivityRenderer } from '../activities/ActivityRenderer';
import { BuddyMascot } from '../animations/BuddyMascot';
import { CALMSTEP_3D_VIDEOS } from '../data/calmstep3DVideos';
import { CALMSTEP_ACTIVITIES, selectNextDynamicActivity } from '../data/calmstepActivities';
import { useCalmStepStore } from '../stores/useCalmStepStore';
import { t } from '../translations';

describe('EngageAble AI Frontend Core', () => {
  it('validates structured AI question payloads strictly via Zod', () => {
    const valid = NextQuestionSchema.parse({
      questionId: 'q_emo_happy_3choice',
      objectiveId: 'emotion_recognition',
      skillId: 'emotion_identification',
      activityType: 'emotion_explorer',
      questionText: 'Which face is happy?',
      spokenInstruction: 'Look at the faces and tap happy.',
      difficulty: 1,
      answerOptions: [
        { id: 'happy', label: 'Happy', assetId: 'face_happy' },
        { id: 'sad', label: 'Sad', assetId: 'face_sad' },
      ],
      correctAnswer: 'happy',
      acceptableAnswers: ['happy'],
      illustrationAssetId: 'face_happy',
      assistanceLevel: 0,
      adaptationStrategy: 'baseline_start',
      educationalRationale: 'Testing happy recognition.',
      intendedSkillObservation: 'Emotion recognition baseline.',
      generationSource: 'offline_adaptive',
    });
    expect(valid.questionId).toBe('q_emo_happy_3choice');

    expect(() =>
      NextQuestionSchema.parse({
        questionId: 'bad',
        difficulty: 99, // invalid bound
      })
    ).toThrow();
  });

  it('renders dynamic EmotionExplorer and supports touch & keyboard selection', () => {
    const onAnswer = vi.fn();
    render(
      <ActivityRenderer
        question={{
          questionId: 'q_test_1',
          objectiveId: 'emotion_recognition',
          skillId: 'emotion_identification',
          activityType: 'emotion_explorer',
          questionText: 'Which face is happy?',
          spokenInstruction: 'Which face is happy?',
          difficulty: 1,
          answerOptions: [
            { id: 'happy', label: 'Happy', assetId: 'face_happy' },
            { id: 'sad', label: 'Sad', assetId: 'face_sad' },
          ],
          correctAnswer: 'happy',
          acceptableAnswers: ['happy'],
          illustrationAssetId: 'face_happy',
          hint: '',
          explanation: '',
          assistanceLevel: 0,
          adaptationStrategy: 'baseline_start',
          educationalRationale: 'Test',
          intendedSkillObservation: 'Test',
          evidenceReferences: [],
          uncertaintyLevel: 'low',
          presentationFormat: 'visual_cards_2',
          themeTag: 'general',
          activityData: {},
          generationSource: 'offline_adaptive',
          fallbackUsed: false,
        }}
        language="en"
        largeTargets={true}
        voiceSpeed={1}
        audioEnabled={false}
        onAnswer={onAnswer}
      />
    );

    const happyBtn = screen.getByRole('button', { name: /Option 1: Happy/i });
    fireEvent.click(happyBtn);
    expect(onAnswer).toHaveBeenCalledWith('happy', 'picture_selection');

    fireEvent.keyDown(window, { key: '2' });
    expect(onAnswer).toHaveBeenCalledWith('sad', 'keyboard');
  });

  it('renders Buddy companion and hides when disabled by therapist', () => {
    const { rerender } = render(<BuddyMascot mood="encouragement" enabled={true} message="Take your time." />);
    expect(screen.getByText('Take your time.')).toBeInTheDocument();

    rerender(<BuddyMascot mood="encouragement" enabled={false} message="Take your time." />);
    expect(screen.queryByText('Take your time.')).not.toBeInTheDocument();
  });

  it('provides local translations for English, Kannada, Hindi, and Tamil', () => {
    expect(t('en').takeBreak).toBe('Take a Break');
    expect(t('kn').takeBreak).toContain('ವಿರಾಮ');
    expect(t('hi').takeBreak).toContain('आराम');
    expect(t('ta').takeBreak).toContain('இடைவேளை');
  });

  it('includes all 24 CalmStep 3D activities and adapts dynamically by response tier', () => {
    expect(CALMSTEP_ACTIVITIES).toHaveLength(24);
    expect(CALMSTEP_ACTIVITIES.filter((a) => a.category === 'Emotions')).toHaveLength(8);
    expect(CALMSTEP_ACTIVITIES.filter((a) => a.category === 'Communication')).toHaveLength(8);
    expect(CALMSTEP_ACTIVITIES.filter((a) => a.category === 'Social Situations')).toHaveLength(8);

    const first = CALMSTEP_ACTIVITIES[0];
    const onPrompt1 = selectNextDynamicActivity(first, 'with_prompt', 1, []);
    expect(onPrompt1.nextMode).toBe('simplified');

    const onPrompt2 = selectNextDynamicActivity(first, 'with_prompt', 2, []);
    expect(onPrompt2.nextMode).toBe('calm_reset');

    const onCue = selectNextDynamicActivity(first, 'with_cue', 0, []);
    expect(onCue.nextMode).toBe('visual_cue_zoom');
    expect(onCue.nextActivity.category).toBe(first.category);

    expect(CALMSTEP_3D_VIDEOS.length).toBe(5);
    expect(CALMSTEP_3D_VIDEOS[0].title).toBe('Sunny Park Balloon Adventure');
    expect(CALMSTEP_3D_VIDEOS.every((v) => v.interactiveTargets.length === 3)).toBe(true);
    expect(CALMSTEP_3D_VIDEOS[0].interactiveTargets[0].label).toContain('Balloon');

    // Verify legacy cached/synced payloads missing interactiveTargets normalize safely
    useCalmStepStore.getState().applyExternalSync({
      childViewMode: 'videos',
      activeVideo: { id: 'vid_raincloud_rainbow', title: 'Old Cached Video', durationSec: 50 } as any,
    });
    expect(useCalmStepStore.getState().activeVideo.interactiveTargets.length).toBe(3);
  });
});
