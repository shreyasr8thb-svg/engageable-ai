export interface CalmStep3DVideo {
  id: string;
  title: string;
  category: 'Emotions' | 'Communication' | 'Social Situations' | 'Calm Regulation';
  durationSec: number;
  description: string;
  narrationText: string;
  promptQuestion: string;
  therapistTip: string;
  themeColor: string;
}

export const CALMSTEP_3D_VIDEOS: CalmStep3DVideo[] = [
  {
    id: 'vid_sunny_balloon',
    title: 'Sunny Park Balloon Adventure',
    category: 'Emotions',
    durationSec: 25,
    description: 'A gentle pastel hot-air balloon lifts Buddy over soft green hills as golden stars float past.',
    narrationText: 'Look! Buddy is floating gently in a bright balloon above the sunny park. Watch Buddy wave hello!',
    promptQuestion: 'How does Buddy feel floating in the sunny sky?',
    therapistTip: 'Notice if the child smiles or points upward as the 3D balloon rises; mirror waving hello together.',
    themeColor: '#fef3c7',
  },
  {
    id: 'vid_raincloud_rainbow',
    title: "Raincloud's Cozy Rainbow",
    category: 'Emotions',
    durationSec: 25,
    description: 'Soft blue raindrops slow down as a warm 3D sun and calm pastel rainbow arch across the sky.',
    narrationText: 'At first the little cloud felt rainy. Now a warm sun shines gently and paints a calm rainbow!',
    promptQuestion: 'What helped the rainy cloud feel cozy again?',
    therapistTip: 'Ask the child to point to the rainbow colours or take one slow breath as the sun rises.',
    themeColor: '#e0f2fe',
  },
  {
    id: 'vid_wobbly_tower',
    title: 'The Wobbly Tower & Kind Helper',
    category: 'Communication',
    durationSec: 25,
    description: 'Tall colourful 3D blocks wobble gently until a friendly helper robot arrives to steady them together.',
    narrationText: 'Oh! The tall tower is wobbling! Watch our kind helper buddy glide in to hold the blocks steady.',
    promptQuestion: 'What can we say or tap when something feels tricky?',
    therapistTip: 'Model tapping or signing "Help, please!" right when the helper robot glides next to the tower.',
    themeColor: '#ede9fe',
  },
  {
    id: 'vid_berry_train',
    title: 'Sharing the Berry Train',
    category: 'Social Situations',
    durationSec: 25,
    description: 'Two friendly 3D train cars chug calmly along a track and share glowing star-berries fairly.',
    narrationText: 'Choo-choo! The purple train and teal train are sharing golden berries so both friends smile.',
    promptQuestion: 'Did sharing the berries make both train buddies happy?',
    therapistTip: 'Pair the clip with passing a block or toy back and forth across the desk.',
    themeColor: '#ccfbf1',
  },
  {
    id: 'vid_star_lantern',
    title: 'Quiet Breathing Star Lantern',
    category: 'Calm Regulation',
    durationSec: 20,
    description: 'An ultra-calm, low-brightness floating 3D lantern expands slowly on a soothing 4-second breath rhythm.',
    narrationText: 'Let us rest our eyes and watch the soft golden lantern breathe in... and breathe out slowly.',
    promptQuestion: 'How does your body feel after watching the calm lantern?',
    therapistTip: 'Ideal eye-rest reset clip between high-focus tasks; breathe slowly alongside the child.',
    themeColor: '#ecfdf5',
  },
];
