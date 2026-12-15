export interface InteractivePropTarget {
  id: string;
  label: string;
  rewardMessage: string;
}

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
  interactiveTargets: InteractivePropTarget[];
}

export const CALMSTEP_3D_VIDEOS: CalmStep3DVideo[] = [
  {
    id: 'vid_sunny_balloon',
    title: 'Sunny Park Balloon Adventure',
    category: 'Emotions',
    durationSec: 25,
    description: 'A gentle pastel hot-air balloon lifts Buddy over soft green hills as golden stars float past.',
    narrationText: 'Look! Buddy is floating in a bright balloon! Tap the Balloon, Sun, or Floating Stars in 3D to play!',
    promptQuestion: 'How does Buddy feel floating in the sunny sky?',
    therapistTip: 'Invite the child to tap the 3D balloon, sun, and stars while naming happy feelings.',
    themeColor: '#fef3c7',
    interactiveTargets: [
      { id: 'balloon', label: '🎈 Tap Balloon', rewardMessage: 'The hot-air balloon floats higher with a gentle spin!' },
      { id: 'sun', label: '☀️ Tap Sun', rewardMessage: 'Golden sunlight warms the sky!' },
      { id: 'star', label: '⭐ Tap Star', rewardMessage: 'Twinkle chime! A floating star sparkles!' },
    ],
  },
  {
    id: 'vid_raincloud_rainbow',
    title: "Raincloud's Cozy Rainbow",
    category: 'Emotions',
    durationSec: 25,
    description: 'Soft blue raindrops clear as the child taps the 3D cloud and lights up each pastel rainbow band.',
    narrationText: 'Tap the Fluffy Cloud to blow away rain, and tap the Rainbow Arches to make them glow like a xylophone!',
    promptQuestion: 'What helped the rainy cloud feel cozy again?',
    therapistTip: 'Let the child tap each 3D rainbow band one by one to hear soft pentatonic chimes.',
    themeColor: '#e0f2fe',
    interactiveTargets: [
      { id: 'cloud', label: '☁️ Tap Cloud', rewardMessage: 'Poof! The cloud turns bright and fluffy!' },
      { id: 'rainbow_pink', label: '🌈 Pink Arch', rewardMessage: 'Pink rainbow arch glows warmly!' },
      { id: 'rainbow_mint', label: '💚 Mint Arch', rewardMessage: 'Mint rainbow arch shines with a soft chime!' },
    ],
  },
  {
    id: 'vid_wobbly_tower',
    title: 'The Wobbly Tower & Kind Helper',
    category: 'Communication',
    durationSec: 25,
    description: 'Tall colourful 3D blocks wobble gently until the child taps each block and calls Helper Orb to steady them.',
    narrationText: 'Tap each wobbly block or tap the Blue Helper to steady the tower together!',
    promptQuestion: 'What can we say or tap when something feels tricky?',
    therapistTip: 'Have the child tap the Helper Orb in 3D while practicing "Help, please!" together.',
    themeColor: '#ede9fe',
    interactiveTargets: [
      { id: 'block_base', label: '🟣 Base Block', rewardMessage: 'Base block clicked firmly into place!' },
      { id: 'block_top', label: '🟡 Top Block', rewardMessage: 'Gold block balances cleanly!' },
      { id: 'helper', label: '🤖 Call Helper', rewardMessage: 'Kind Helper glides over to steady the tower!' },
    ],
  },
  {
    id: 'vid_berry_train',
    title: 'Sharing the Berry Train',
    category: 'Social Situations',
    durationSec: 25,
    description: 'Two friendly 3D train cars chug calmly along a track and share glowing star-berries on every tap.',
    narrationText: 'Tap the Purple Train, Teal Train, or Golden Berry to share treats between both friends!',
    promptQuestion: 'Did sharing the berries make both train buddies happy?',
    therapistTip: 'Tap the Golden Berry to watch it hop between trains while passing a real toy in front of the child.',
    themeColor: '#ccfbf1',
    interactiveTargets: [
      { id: 'train_left', label: '🚂 Purple Train', rewardMessage: 'Choo-choo! Purple Train waves hello!' },
      { id: 'berry', label: '🍓 Share Berry', rewardMessage: 'Berry passes smoothly from friend to friend!' },
      { id: 'train_right', label: '🚃 Teal Train', rewardMessage: 'Teal Train cheers thank you!' },
    ],
  },
  {
    id: 'vid_star_lantern',
    title: 'Quiet Breathing Star Lantern',
    category: 'Calm Regulation',
    durationSec: 20,
    description: 'An ultra-calm, low-brightness floating 3D lantern expands slowly on a soothing 4-second breath rhythm.',
    narrationText: 'Touch the Glowing Lantern softly to breathe in... and watch the calming ring expand.',
    promptQuestion: 'How does your body feel after watching the calm lantern?',
    therapistTip: 'Ideal eye-rest reset clip between tasks; let the child tap the lantern once per slow breath.',
    themeColor: '#ecfdf5',
    interactiveTargets: [
      { id: 'lantern', label: '🏮 Touch Lantern', rewardMessage: 'Warm lantern pulses softly on your breath.' },
      { id: 'ring', label: '💫 Calm Ring', rewardMessage: 'Peaceful mint ring drifts gently.' },
      { id: 'orb', label: '🌙 Moon Orb', rewardMessage: 'Soft moonlight settles calmly.' },
    ],
  },
];
