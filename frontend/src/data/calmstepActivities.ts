export type CalmStepCategory = 'Emotions' | 'Communication' | 'Social Situations';

export type CalmStepSceneType =
  | 'monster_face'
  | 'weather_cloud'
  | 'giggle_buddy'
  | 'voice_animals'
  | 'wobble_tower'
  | 'emotion_mirror'
  | 'grumpy_dragon'
  | 'surprise_box'
  | 'magic_bubble'
  | 'help_cape'
  | 'silly_offer'
  | 'secret_door'
  | 'mystery_bag'
  | 'robot_combo'
  | 'high_five_stamp'
  | 'treasure_animals'
  | 'snack_plate'
  | 'traffic_light'
  | 'library_playground'
  | 'hula_ring'
  | 'oops_spill'
  | 'playground_group'
  | 'train_lineup'
  | 'beat_ball';

export type AdaptationMode = 'standard' | 'simplified' | 'visual_cue_zoom' | 'calm_reset';

export type ResponseTier = 'independent' | 'with_cue' | 'with_prompt';

export interface ActivityOption {
  id: string;
  label: string;
  isTarget: boolean;
  reactionNote: string;
}

export interface CalmStepActivity {
  id: string;
  number: number;
  category: CalmStepCategory;
  title: string;
  promptText: string;
  sceneType: CalmStepSceneType;
  options: [ActivityOption, ActivityOption, ActivityOption];
  simplifiedOptions: [ActivityOption, ActivityOption];
  cueHint: string;
  reactionAnimation: string;
  roomBridgeTip: string;
  isEasyWin?: boolean;
  isAiTwist?: boolean;
}

export const CALMSTEP_ACTIVITIES: CalmStepActivity[] = [
  // === CATEGORY A: EMOTIONS (1-8) ===
  {
    id: 'emo_1_silly_monster',
    number: 1,
    category: 'Emotions',
    title: 'Silly Monster Face-Off',
    promptText: 'Look at Monster Mochi! Which face is Mochi making right now?',
    sceneType: 'monster_face',
    options: [
      { id: 'happy_goofy', label: 'Happy & Goofy', isTarget: true, reactionNote: 'Mochi wiggles its ears and giggles!' },
      { id: 'sleepy', label: 'Sleepy', isTarget: false, reactionNote: 'Mochi blinks slowly and grins again!' },
      { id: 'angry', label: 'Angry', isTarget: false, reactionNote: 'Look at Mochi’s big cheerful cheeks!' },
    ],
    simplifiedOptions: [
      { id: 'happy_goofy', label: 'Happy & Goofy', isTarget: true, reactionNote: 'Mochi wiggles its ears and giggles!' },
      { id: 'sleepy', label: 'Sleepy', isTarget: false, reactionNote: 'Look at Mochi’s big bright smile!' },
    ],
    cueHint: 'Look at Mochi’s curved smile and glowing bouncy cheeks!',
    reactionAnimation: 'wiggle_bounce',
    roomBridgeTip: 'Make a goofy puffed-cheek smile together with the child and wiggle your shoulders.',
    isEasyWin: true,
  },
  {
    id: 'emo_2_weather_match',
    number: 2,
    category: 'Emotions',
    title: 'Make the Weather Match',
    promptText: 'Cloudy Pip feels calm and bright inside! Which weather matches feeling Happy?',
    sceneType: 'weather_cloud',
    options: [
      { id: 'sunny', label: 'Bright Sunshine', isTarget: true, reactionNote: 'The rain cloud turns into warm golden sunshine!' },
      { id: 'storm', label: 'Rainy Storm', isTarget: false, reactionNote: 'Rainy clouds feel gloomy — let’s find the sunny feeling!' },
      { id: 'fog', label: 'Hide & Fog', isTarget: false, reactionNote: 'Let’s peek for the warm sunny glow!' },
    ],
    simplifiedOptions: [
      { id: 'sunny', label: 'Bright Sunshine', isTarget: true, reactionNote: 'The rain cloud turns into warm golden sunshine!' },
      { id: 'storm', label: 'Rainy Storm', isTarget: false, reactionNote: 'Look for the golden sun shining bright!' },
    ],
    cueHint: 'Tap the warm golden sun to clear away the raindrops.',
    reactionAnimation: 'sun_transform',
    roomBridgeTip: 'Hold hands up like a big warm sun over your heads when the 3D sun pops out.',
  },
  {
    id: 'emo_3_stole_giggle',
    number: 3,
    category: 'Emotions',
    title: 'Who Stole the Giggle?',
    promptText: 'Buddy lost a giggle! Which card tickles Buddy back into smiling?',
    sceneType: 'giggle_buddy',
    options: [
      { id: 'tickle_smile', label: 'Cheerful Tickle', isTarget: true, reactionNote: 'Buddy bounces and lets out a joyful sparkle!' },
      { id: 'heavy_frown', label: 'Heavy Frown', isTarget: false, reactionNote: 'That makes Buddy sleepy — let’s try the cheerful card!' },
      { id: 'turn_away', label: 'Hide Away', isTarget: false, reactionNote: 'Buddy wants a friendly smile back!' },
    ],
    simplifiedOptions: [
      { id: 'tickle_smile', label: 'Cheerful Tickle', isTarget: true, reactionNote: 'Buddy bounces and lets out a joyful sparkle!' },
      { id: 'heavy_frown', label: 'Heavy Frown', isTarget: false, reactionNote: 'Tap Cheerful Tickle to bring back Buddy’s laugh!' },
    ],
    cueHint: 'Notice the glowing giggle star hovering over Cheerful Tickle!',
    reactionAnimation: 'tickle_spin',
    roomBridgeTip: 'Do a gentle finger-tickle on the table or hand together while saying "Hee-hee!".',
    isEasyWin: true,
  },
  {
    id: 'emo_4_funny_voice_mouse',
    number: 4,
    category: 'Emotions',
    title: 'Funny Voice / Quiet Mouse',
    promptText: 'Who uses a gentle, tiny whisper voice when feeling shy?',
    sceneType: 'voice_animals',
    options: [
      { id: 'tiny_mouse', label: 'Tiny Mouse', isTarget: true, reactionNote: 'Tiny Mouse squeaks softly and waves!' },
      { id: 'big_elephant', label: 'Big Elephant', isTarget: false, reactionNote: 'Elephant trumpets loudly! Look for the tiny whisperer.' },
      { id: 'lion_roar', label: 'Loud Lion', isTarget: false, reactionNote: 'Lion has a booming voice — check Tiny Mouse!' },
    ],
    simplifiedOptions: [
      { id: 'tiny_mouse', label: 'Tiny Mouse', isTarget: true, reactionNote: 'Tiny Mouse squeaks softly and waves!' },
      { id: 'big_elephant', label: 'Big Elephant', isTarget: false, reactionNote: 'Tap the small mouse for a soft whisper voice!' },
    ],
    cueHint: 'Look at the little pink ears on the small mouse.',
    reactionAnimation: 'gentle_squeak',
    roomBridgeTip: 'Practice a quiet mouse whisper ("hello!") and a playful loud voice together.',
  },
  {
    id: 'emo_5_wobble_tower',
    number: 5,
    category: 'Emotions',
    title: 'Wobble Tower Rescue',
    promptText: 'Oh no, the block tower is wobbling from frustration! What helps steady it?',
    sceneType: 'wobble_tower',
    options: [
      { id: 'big_breath', label: 'Big Calm Breath', isTarget: true, reactionNote: 'The tower settles straight and steady with a calm glow!' },
      { id: 'ask_help', label: 'Ask for Help', isTarget: true, reactionNote: 'A friend steadies the blocks smoothly!' },
      { id: 'push_blocks', label: 'Push Faster', isTarget: false, reactionNote: 'Pushing fast makes it wobble more — let’s breathe or ask for help!' },
    ],
    simplifiedOptions: [
      { id: 'big_breath', label: 'Big Calm Breath', isTarget: true, reactionNote: 'The tower settles straight and steady with a calm glow!' },
      { id: 'push_blocks', label: 'Push Faster', isTarget: false, reactionNote: 'Big Calm Breath helps keep the blocks steady!' },
    ],
    cueHint: 'Taking a slow breath or asking for help keeps things calm and safe.',
    reactionAnimation: 'tower_steady',
    roomBridgeTip: 'Take one slow belly breath together while resting hands softly on the table.',
  },
  {
    id: 'emo_6_emotion_mirror',
    number: 6,
    category: 'Emotions',
    title: 'Secret Emotion Mirror',
    promptText: 'Pick a feeling to mirror together in front of your therapist!',
    sceneType: 'emotion_mirror',
    options: [
      { id: 'happy_star', label: 'Bright Smile', isTarget: true, reactionNote: 'A golden 3D star spins out from the mirror!' },
      { id: 'surprised_o', label: 'Wide Surprised Eyes', isTarget: true, reactionNote: 'Sparkling rings pop around the mirror!' },
      { id: 'hiding_face', label: 'Cover Face', isTarget: false, reactionNote: 'Show your bright smile or surprised eyes to earn a star!' },
    ],
    simplifiedOptions: [
      { id: 'happy_star', label: 'Bright Smile', isTarget: true, reactionNote: 'A golden 3D star spins out from the mirror!' },
      { id: 'surprised_o', label: 'Wide Surprised Eyes', isTarget: true, reactionNote: 'Sparkling rings pop around the mirror!' },
    ],
    cueHint: 'Both Bright Smile and Wide Surprised Eyes earn a 3D star badge!',
    reactionAnimation: 'star_badge',
    roomBridgeTip: 'Take turns mirroring the selected face with the child like a real-life mirror.',
    isEasyWin: true,
  },
  {
    id: 'emo_7_grumpy_dragon',
    number: 7,
    category: 'Emotions',
    title: "Grumpy Dragon's Snack",
    promptText: 'Little Dragon dropped its berry snack! How does Dragon feel right now?',
    sceneType: 'grumpy_dragon',
    options: [
      { id: 'grumpy_sad', label: 'Grumpy & Sad', isTarget: true, reactionNote: 'Dragon gets a fresh berry and turns cozy green and happy!' },
      { id: 'excited_party', label: 'Party Excited', isTarget: false, reactionNote: 'Dropping a snack feels disappointing — check Grumpy & Sad!' },
      { id: 'sleepy_yawn', label: 'Sleepy', isTarget: false, reactionNote: 'Dragon isn’t sleepy, it feels sad about its snack.' },
    ],
    simplifiedOptions: [
      { id: 'grumpy_sad', label: 'Grumpy & Sad', isTarget: true, reactionNote: 'Dragon gets a fresh berry and turns cozy green and happy!' },
      { id: 'excited_party', label: 'Party Excited', isTarget: false, reactionNote: 'Dropping a favourite snack can make us feel grumpy or sad.' },
    ],
    cueHint: 'Look at Dragon’s droopy snout before getting a kind snack.',
    reactionAnimation: 'dragon_cozy',
    roomBridgeTip: 'Pretend to hand a small snack or comfort pat to show how kindness helps.',
  },
  {
    id: 'emo_8_surprise_box',
    number: 8,
    category: 'Emotions',
    title: 'Surprise Pop-Box',
    promptText: 'The colourful gift box is wiggling! How do you feel waiting for a fun surprise?',
    sceneType: 'surprise_box',
    options: [
      { id: 'surprised_excited', label: 'Surprised & Excited', isTarget: true, reactionNote: 'Pop! The lid lifts and gentle pastel stars float out!' },
      { id: 'bored', label: 'Bored', isTarget: false, reactionNote: 'A wiggling surprise box feels exciting!' },
      { id: 'angry_mad', label: 'Mad', isTarget: false, reactionNote: 'Guess Surprised & Excited to open the surprise lid!' },
    ],
    simplifiedOptions: [
      { id: 'surprised_excited', label: 'Surprised & Excited', isTarget: true, reactionNote: 'Pop! The lid lifts and gentle pastel stars float out!' },
      { id: 'bored', label: 'Bored', isTarget: false, reactionNote: 'Tap Surprised & Excited to peek inside the box!' },
    ],
    cueHint: 'Wide eyes and an "Ooh!" face show Surprise!',
    reactionAnimation: 'gift_pop',
    roomBridgeTip: 'Count "1... 2... POP!" together with wide surprised hands as the lid opens.',
  },

  // === CATEGORY B: COMMUNICATION (9-16) ===
  {
    id: 'com_9_magic_more',
    number: 9,
    category: 'Communication',
    title: 'Magic "More" Bubble',
    promptText: 'Want to blow a bigger rainbow bubble on the 3D tray? What word asks for another?',
    sceneType: 'magic_bubble',
    options: [
      { id: 'more', label: 'More, Please!', isTarget: true, reactionNote: 'Whoosh! A giant iridescent bubble floats happily upward!' },
      { id: 'bye', label: 'All Gone', isTarget: false, reactionNote: 'That stops the bubbles — tap "More, Please!" to grow it!' },
      { id: 'sleep', label: 'Goodnight', isTarget: false, reactionNote: 'Tap "More, Please!" to add another shiny bubble.' },
    ],
    simplifiedOptions: [
      { id: 'more', label: 'More, Please!', isTarget: true, reactionNote: 'Whoosh! A giant iridescent bubble floats happily upward!' },
      { id: 'bye', label: 'All Gone', isTarget: false, reactionNote: '"More, Please!" makes the magic bubble grow!' },
    ],
    cueHint: 'Tapping "More, Please!" always adds extra fun!',
    reactionAnimation: 'bubble_inflate',
    roomBridgeTip: 'Pair tapping "More" with signing or saying "more" for a sticker or real bubble.',
    isEasyWin: true,
  },
  {
    id: 'com_10_superpower_help',
    number: 10,
    category: 'Communication',
    title: 'Superpower "Help" Button',
    promptText: 'The heavy treasure crate is stuck! Which superpower button calls a friend?',
    sceneType: 'help_cape',
    options: [
      { id: 'help_me', label: 'Help, Please!', isTarget: true, reactionNote: 'Zoom! Helper Hero flies in with a cape to lift the crate!' },
      { id: 'hide', label: 'Walk Away', isTarget: false, reactionNote: 'Asking for help is a superpower — try "Help, Please!"' },
      { id: 'stomp', label: 'Stomp Feet', isTarget: false, reactionNote: 'Using "Help, Please!" brings support right away!' },
    ],
    simplifiedOptions: [
      { id: 'help_me', label: 'Help, Please!', isTarget: true, reactionNote: 'Zoom! Helper Hero flies in with a cape to lift the crate!' },
      { id: 'hide', label: 'Walk Away', isTarget: false, reactionNote: 'Tap "Help, Please!" to summon Helper Hero!' },
    ],
    cueHint: 'Look for the bright cape icon on "Help, Please!".',
    reactionAnimation: 'hero_assist',
    roomBridgeTip: 'Give the child a quick, playful hand-assist opening a jar or holding a prop.',
  },
  {
    id: 'com_11_silly_offer',
    number: 11,
    category: 'Communication',
    title: 'Silly Offer "No, Thank You!"',
    promptText: 'Goofy Chef offers you a smelly sock sandwich! How can you decline politely?',
    sceneType: 'silly_offer',
    options: [
      { id: 'no_thanks', label: 'No, Thank You!', isTarget: true, reactionNote: 'Goofy Chef giggles, waves politely, and puts the sock away!' },
      { id: 'eat_sock', label: 'Yum, Eat Sock!', isTarget: false, reactionNote: 'Blech! You can always say "No, Thank You!" to silly offers.' },
      { id: 'throw_plate', label: 'Throw Plate', isTarget: false, reactionNote: 'Using calm words like "No, Thank You!" works best!' },
    ],
    simplifiedOptions: [
      { id: 'no_thanks', label: 'No, Thank You!', isTarget: true, reactionNote: 'Goofy Chef giggles, waves politely, and puts the sock away!' },
      { id: 'eat_sock', label: 'Yum, Eat Sock!', isTarget: false, reactionNote: 'Say "No, Thank You!" politely with a wave!' },
    ],
    cueHint: 'It is always okay to say "No, Thank You!" kindly.',
    reactionAnimation: 'polite_wave',
    roomBridgeTip: 'Offer something silly (like a pencil to drink) so the child laughs and says "No, thank you!".',
    isEasyWin: true,
  },
  {
    id: 'com_12_secret_knock',
    number: 12,
    category: 'Communication',
    title: 'Secret Knock & "Hello!"',
    promptText: 'Knock, knock! Buddy peeks behind the purple door. What friendly word swings it open?',
    sceneType: 'secret_door',
    options: [
      { id: 'hello', label: 'Hello, Friend!', isTarget: true, reactionNote: 'Creak-whoosh! The 3D door swings wide open with a warm wave!' },
      { id: 'silent_stare', label: 'Say Nothing', isTarget: false, reactionNote: 'Buddy is waiting to hear a friendly greeting!' },
      { id: 'slam_door', label: 'Lock Door', isTarget: false, reactionNote: 'Say "Hello, Friend!" to welcome Buddy out!' },
    ],
    simplifiedOptions: [
      { id: 'hello', label: 'Hello, Friend!', isTarget: true, reactionNote: 'Creak-whoosh! The 3D door swings wide open with a warm wave!' },
      { id: 'silent_stare', label: 'Say Nothing', isTarget: false, reactionNote: 'Tap "Hello, Friend!" to swing the door open!' },
    ],
    cueHint: 'Tap "Hello, Friend!" and wave hello together!',
    reactionAnimation: 'door_swing',
    roomBridgeTip: 'Knock twice on the table together ("knock knock!") and wave "Hello!" loudly.',
  },
  {
    id: 'com_13_mystery_bag',
    number: 13,
    category: 'Communication',
    title: 'Mystery Bag Peek',
    promptText: 'Clue: It bounces high and rolls round! What is hiding in the wiggling bag?',
    sceneType: 'mystery_bag',
    options: [
      { id: 'bouncy_ball', label: 'Bouncy Ball', isTarget: true, reactionNote: 'Boing! A bright bouncy ball hops right out of the bag!' },
      { id: 'wooden_spoon', label: 'Wooden Spoon', isTarget: false, reactionNote: 'Spoons don’t bounce high — try the round bouncy item!' },
      { id: 'pillow', label: 'Soft Pillow', isTarget: false, reactionNote: 'Pillows stay flat — look for what rolls and bounces!' },
    ],
    simplifiedOptions: [
      { id: 'bouncy_ball', label: 'Bouncy Ball', isTarget: true, reactionNote: 'Boing! A bright bouncy ball hops right out of the bag!' },
      { id: 'pillow', label: 'Soft Pillow', isTarget: false, reactionNote: 'The Bouncy Ball rolls and bounces high!' },
    ],
    cueHint: 'Round things roll and bounce — tap Bouncy Ball!',
    reactionAnimation: 'bag_hop',
    roomBridgeTip: 'Hide a small ball or toy in a cloth bag for the child to feel and guess.',
  },
  {
    id: 'com_14_robot_chain',
    number: 14,
    category: 'Communication',
    title: 'Robot Command Chain',
    promptText: 'Tell Robot Rolo the fun two-step dance combo: Clap then Wave!',
    sceneType: 'robot_combo',
    options: [
      { id: 'clap_wave', label: '1. Clap -> 2. Wave', isTarget: true, reactionNote: 'Beep-boop! Rolo claps twice and waves both robot arms!' },
      { id: 'sit_sleep', label: '1. Sit -> 2. Nap', isTarget: false, reactionNote: 'Rolo wants to dance — choose Clap then Wave!' },
      { id: 'freeze', label: 'Stand Frozen', isTarget: false, reactionNote: 'Tap Clap -> Wave to activate Rolo’s happy dance!' },
    ],
    simplifiedOptions: [
      { id: 'clap_wave', label: '1. Clap -> 2. Wave', isTarget: true, reactionNote: 'Beep-boop! Rolo claps twice and waves both robot arms!' },
      { id: 'sit_sleep', label: '1. Sit -> 2. Nap', isTarget: false, reactionNote: 'Clap then Wave starts Rolo’s robot combo!' },
    ],
    cueHint: 'Follow the two action steps: Clap first, Wave second!',
    reactionAnimation: 'robot_dance',
    roomBridgeTip: 'Do the two-step combo (Clap! Wave!) physically right alongside the 3D robot.',
  },
  {
    id: 'com_15_all_done_stamp',
    number: 15,
    category: 'Communication',
    title: '"All Done!" High-Five Stamp',
    promptText: 'You finished stacking the rainbow rings! How do you tell everyone you finished?',
    sceneType: 'high_five_stamp',
    options: [
      { id: 'all_done', label: 'All Done!', isTarget: true, reactionNote: 'Stamp! A golden high-five badge lands right on the board!' },
      { id: 'more_mess', label: 'Knock Over', isTarget: false, reactionNote: 'Instead of knocking over, tap "All Done!" for a high-five!' },
      { id: 'run_off', label: 'Hide Rings', isTarget: false, reactionNote: 'Saying "All Done!" lets your therapist celebrate with you!' },
    ],
    simplifiedOptions: [
      { id: 'all_done', label: 'All Done!', isTarget: true, reactionNote: 'Stamp! A golden high-five badge lands right on the board!' },
      { id: 'more_mess', label: 'Knock Over', isTarget: false, reactionNote: 'Tap "All Done!" to get your High-Five stamp!' },
    ],
    cueHint: 'Tap "All Done!" for a cheerful high-five badge!',
    reactionAnimation: 'stamp_pop',
    roomBridgeTip: 'Give a gentle real-life high-five or fist bump while saying "All done!" together.',
    isEasyWin: true,
  },
  {
    id: 'com_16_who_has_treasure',
    number: 16,
    category: 'Communication',
    title: 'Who Has the Treasure?',
    promptText: 'Puppy holds a yellow star and Bear holds a blue cup. Who has the Golden Star?',
    sceneType: 'treasure_animals',
    options: [
      { id: 'puppy_star', label: 'Puppy (Yellow Star)', isTarget: true, reactionNote: 'Puppy does a joyful 360-degree celebratory spin!' },
      { id: 'bear_cup', label: 'Bear (Blue Cup)', isTarget: false, reactionNote: 'Bear has the blue cup — look at Puppy’s yellow star!' },
      { id: 'nobody', label: 'No One', isTarget: false, reactionNote: 'Look closely: Puppy is holding the shiny star!' },
    ],
    simplifiedOptions: [
      { id: 'puppy_star', label: 'Puppy (Yellow Star)', isTarget: true, reactionNote: 'Puppy does a joyful 360-degree celebratory spin!' },
      { id: 'bear_cup', label: 'Bear (Blue Cup)', isTarget: false, reactionNote: 'Look at Puppy holding the bright yellow star!' },
    ],
    cueHint: 'Spot the bright yellow star next to Puppy!',
    reactionAnimation: 'treasure_spin',
    roomBridgeTip: 'Hold two small objects in your left and right hands and ask "Who has the...?".',
  },

  // === CATEGORY C: SOCIAL SITUATIONS (17-24) ===
  {
    id: 'soc_17_share_snack',
    number: 17,
    category: 'Social Situations',
    title: 'Share the Snack Plate',
    promptText: 'Two friends both want strawberries from the snack plate! What makes both smile?',
    sceneType: 'snack_plate',
    options: [
      { id: 'share_fairly', label: 'Share One Each', isTarget: true, reactionNote: 'Both 3D buddies grin, wave, and munch happily together!' },
      { id: 'take_all', label: 'Take All Myself', isTarget: false, reactionNote: 'One friend looks left out — sharing makes both friends happy!' },
      { id: 'hide_plate', label: 'Hide the Plate', isTarget: false, reactionNote: 'Let’s share one strawberry each so both buddies smile!' },
    ],
    simplifiedOptions: [
      { id: 'share_fairly', label: 'Share One Each', isTarget: true, reactionNote: 'Both 3D buddies grin, wave, and munch happily together!' },
      { id: 'take_all', label: 'Take All Myself', isTarget: false, reactionNote: 'Sharing one each makes both friends smile!' },
    ],
    cueHint: 'Sharing treats fairly helps both friends feel included.',
    reactionAnimation: 'both_cheer',
    roomBridgeTip: 'Practice handing one token or block to each other ("One for you, one for me!").',
    isEasyWin: true,
  },
  {
    id: 'soc_18_traffic_light',
    number: 18,
    category: 'Social Situations',
    title: 'Traffic Light Turn-Taker',
    promptText: 'The turn-taking light shines GREEN! What does Green mean for your turn?',
    sceneType: 'traffic_light',
    options: [
      { id: 'my_turn_go', label: 'Green = My Turn!', isTarget: true, reactionNote: 'The little scooter zooms forward smoothly on Green!' },
      { id: 'red_stop', label: 'Stop Forever', isTarget: false, reactionNote: 'Red means wait calmly, and Green means Go — My Turn!' },
      { id: 'ignore_light', label: 'Push Ahead', isTarget: false, reactionNote: 'Watching Green helps everyone take safe turns!' },
    ],
    simplifiedOptions: [
      { id: 'my_turn_go', label: 'Green = My Turn!', isTarget: true, reactionNote: 'The little scooter zooms forward smoothly on Green!' },
      { id: 'red_stop', label: 'Stop Forever', isTarget: false, reactionNote: 'Green means it is your turn to go!' },
    ],
    cueHint: 'Green light glows bright at the bottom — My Turn!',
    reactionAnimation: 'light_go',
    roomBridgeTip: 'Play a quick Red-Light / Green-Light tap game on the desk together.',
  },
  {
    id: 'soc_19_library_playground',
    number: 19,
    category: 'Social Situations',
    title: 'Library Whisper vs. Playground Cheer',
    promptText: 'We just stepped inside the quiet 3D Library with sleeping owls! Which voice fits?',
    sceneType: 'library_playground',
    options: [
      { id: 'quiet_whisper', label: 'Soft Library Whisper', isTarget: true, reactionNote: 'The owls smile peacefully as books float neatly onto shelves!' },
      { id: 'loud_cheer', label: 'Loud Playground Shout', isTarget: false, reactionNote: 'Save big cheers for outside! Libraries love calm whispers.' },
      { id: 'drum_bang', label: 'Bang Drums', isTarget: false, reactionNote: 'Gentle whispers keep the library peaceful for reading.' },
    ],
    simplifiedOptions: [
      { id: 'quiet_whisper', label: 'Soft Library Whisper', isTarget: true, reactionNote: 'The owls smile peacefully as books float neatly onto shelves!' },
      { id: 'loud_cheer', label: 'Loud Playground Shout', isTarget: false, reactionNote: 'In a quiet library, we use a Soft Whisper!' },
    ],
    cueHint: 'Quiet places like libraries match soft whisper voices.',
    reactionAnimation: 'library_calm',
    roomBridgeTip: 'Practice a quiet library whisper and then a gentle outside cheer contrast.',
  },
  {
    id: 'soc_20_hula_space',
    number: 20,
    category: 'Social Situations',
    title: 'Hula-Hoop Space Ring',
    promptText: 'See the glowing hula-hoop bubble around friends in line? Where is a comfy spot to stand?',
    sceneType: 'hula_ring',
    options: [
      { id: 'comfy_space', label: 'Respect Space Bubble', isTarget: true, reactionNote: 'Both glowing rings turn bright mint green and characters smile!' },
      { id: 'bump_close', label: 'Bump Into Friend', isTarget: false, reactionNote: 'Standing right outside the ring gives everyone comfy space!' },
      { id: 'step_on_toes', label: 'Step on Toes', isTarget: false, reactionNote: 'Leaving a hula-hoop space keeps everyone comfortable.' },
    ],
    simplifiedOptions: [
      { id: 'comfy_space', label: 'Respect Space Bubble', isTarget: true, reactionNote: 'Both glowing rings turn bright mint green and characters smile!' },
      { id: 'bump_close', label: 'Bump Into Friend', isTarget: false, reactionNote: 'Giving a comfy arm-length bubble helps everyone feel safe!' },
    ],
    cueHint: 'Look at the glowing green circle showing comfortable personal space.',
    reactionAnimation: 'space_glow',
    roomBridgeTip: 'Hold out your arms gently to show an imaginary "personal space bubble" together.',
  },
  {
    id: 'soc_21_oops_fixit',
    number: 21,
    category: 'Social Situations',
    title: 'Oops! Fix-It Crew',
    promptText: 'Oops! A 3D juice cup tipped over and books tumbled. What can the Fix-It Crew do?',
    sceneType: 'oops_spill',
    options: [
      { id: 'help_clean', label: 'Say Sorry & Help Clean', isTarget: true, reactionNote: 'Swish! The books stack neatly and the cup stands tall again!' },
      { id: 'blame_friend', label: 'Blame Someone Else', isTarget: false, reactionNote: 'Accidents happen! Helping clean up fixes it right away.' },
      { id: 'run_away', label: 'Leave the Mess', isTarget: false, reactionNote: 'Helping tidy up makes everyone feel supported.' },
    ],
    simplifiedOptions: [
      { id: 'help_clean', label: 'Say Sorry & Help Clean', isTarget: true, reactionNote: 'Swish! The books stack neatly and the cup stands tall again!' },
      { id: 'run_away', label: 'Leave the Mess', isTarget: false, reactionNote: 'Saying sorry and helping tidy up makes things right!' },
    ],
    cueHint: 'Accidents happen to everyone — Fix-It Crew helps clean!',
    reactionAnimation: 'tidy_snap',
    roomBridgeTip: 'Drop a pen gently on purpose and model saying "Oops, let’s pick it up together!"',
  },
  {
    id: 'soc_22_playground_pass',
    number: 22,
    category: 'Social Situations',
    title: 'Knock-Knock Playground Pass',
    promptText: 'Friends are building a 3D castle! How can you ask kindly to join the game?',
    sceneType: 'playground_group',
    options: [
      { id: 'can_i_play', label: '"Can I Play Too?"', isTarget: true, reactionNote: 'All friends wave welcomingly and hand you a golden block!' },
      { id: 'grab_blocks', label: 'Grab Their Blocks', isTarget: false, reactionNote: 'Grabbing blocks upsets friends — try asking "Can I Play Too?"' },
      { id: 'kick_castle', label: 'Knock Down Castle', isTarget: false, reactionNote: 'Asking kindly opens the door to play together!' },
    ],
    simplifiedOptions: [
      { id: 'can_i_play', label: '"Can I Play Too?"', isTarget: true, reactionNote: 'All friends wave welcomingly and hand you a golden block!' },
      { id: 'grab_blocks', label: 'Grab Their Blocks', isTarget: false, reactionNote: 'Asking "Can I Play Too?" gets a big friendly wave!' },
    ],
    cueHint: 'Kind words like "Can I Play Too?" invite you right in!',
    reactionAnimation: 'welcome_wave',
    roomBridgeTip: 'Role-play walking up to a game and asking "Can I play?" with a friendly wave.',
  },
  {
    id: 'soc_23_train_lineup',
    number: 23,
    category: 'Social Situations',
    title: 'Train Car Line-Up',
    promptText: 'Choo-choo! New passenger Panda wants to join the train line calmly. Where do we line up?',
    sceneType: 'train_lineup',
    options: [
      { id: 'join_end_calm', label: 'Join the Line Calmly', isTarget: true, reactionNote: 'Choo-choo! All colourful 3D train cars link up and glide forward!' },
      { id: 'push_front', label: 'Push to the Front', isTarget: false, reactionNote: 'Pushing unlinks the cars — joining calmly keeps the train rolling!' },
      { id: 'jump_tracks', label: 'Jump Off Track', isTarget: false, reactionNote: 'Joining the line calmly keeps the whole train safe!' },
    ],
    simplifiedOptions: [
      { id: 'join_end_calm', label: 'Join the Line Calmly', isTarget: true, reactionNote: 'Choo-choo! All colourful 3D train cars link up and glide forward!' },
      { id: 'push_front', label: 'Push to the Front', isTarget: false, reactionNote: 'Lining up calmly makes the train chug forward!' },
    ],
    cueHint: 'Wait calmly in line so every train car connects smoothly.',
    reactionAnimation: 'train_chug',
    roomBridgeTip: 'Line up two or three pencils/toys like train cars together.',
  },
  {
    id: 'soc_24_pass_beat_ball',
    number: 24,
    category: 'Social Situations',
    title: 'Pass-the-Beat Ball',
    promptText: 'It is turn-taking catch time! What do you do after catching the bouncy 3D ball?',
    sceneType: 'beat_ball',
    options: [
      { id: 'pass_back', label: 'Roll Back to Friend', isTarget: true, reactionNote: 'Whoosh! The bright ball rolls smoothly back and forth in rhythm!' },
      { id: 'hide_ball', label: 'Hide the Ball', isTarget: false, reactionNote: 'Rolling it back keeps the fun game going for both friends!' },
      { id: 'sit_on_ball', label: 'Sit on Ball', isTarget: false, reactionNote: 'Pass it gently back so your friend gets a turn too!' },
    ],
    simplifiedOptions: [
      { id: 'pass_back', label: 'Roll Back to Friend', isTarget: true, reactionNote: 'Whoosh! The bright ball rolls smoothly back and forth in rhythm!' },
      { id: 'hide_ball', label: 'Hide the Ball', isTarget: false, reactionNote: 'Rolling the ball back keeps the friendly game going!' },
    ],
    cueHint: 'Roll the ball back so everyone gets a joyful turn!',
    reactionAnimation: 'ball_roll',
    roomBridgeTip: 'Roll a real soft ball back and forth across the table on each answer!',
    isEasyWin: true,
  },
];

export function selectNextDynamicActivity(
  current: CalmStepActivity,
  tier: ResponseTier,
  consecutivePrompts: number,
  completedIds: string[]
): {
  nextActivity: CalmStepActivity;
  nextMode: AdaptationMode;
  reason: string;
} {
  // 2 prompts in a row -> 15-second 3D Calm Reset Sanctuary
  if (tier === 'with_prompt' && consecutivePrompts >= 2) {
    const easyWins = CALMSTEP_ACTIVITIES.filter((a) => a.isEasyWin && a.id !== current.id);
    const uplifting = easyWins[0] || CALMSTEP_ACTIVITIES[0];
    return {
      nextActivity: uplifting,
      nextMode: 'calm_reset',
      reason: 'Two prompted responses detected — launching 15-second 3D Calm Reset Sanctuary before resuming with an uplifting easy-win activity.',
    };
  }

  // 1st prompt -> Simplified Mode (2 choices) or pivot to easy-win in same category
  if (tier === 'with_prompt') {
    const easySameCat = CALMSTEP_ACTIVITIES.find(
      (a) => a.category === current.category && a.isEasyWin && !completedIds.includes(a.id)
    );
    if (easySameCat && easySameCat.id !== current.id) {
      return {
        nextActivity: easySameCat,
        nextMode: 'simplified',
        reason: 'Prompt recorded — pivoting to a joyful easy-win activity in Simplified Mode (2 choices).',
      };
    }
    return {
      nextActivity: current,
      nextMode: 'simplified',
      reason: 'Prompt recorded — immediately simplifying active activity to 2 low-pressure choices.',
    };
  }

  // With Cue -> Closely related lighter variation in same category with Visual Cue + Zoom kept active
  if (tier === 'with_cue') {
    const sameCatNext =
      CALMSTEP_ACTIVITIES.find(
        (a) => a.category === current.category && a.id !== current.id && !completedIds.includes(a.id)
      ) ||
      CALMSTEP_ACTIVITIES.find((a) => a.category === current.category && a.id !== current.id) ||
      current;
    return {
      nextActivity: sameCatNext,
      nextMode: 'visual_cue_zoom',
      reason: 'Completed with cue — serving related variation in the same category with Visual Cue + Declutter Zoom active.',
    };
  }

  // Independent -> Advance to fresh challenge across current or next category
  const unseenSameCat = CALMSTEP_ACTIVITIES.find(
    (a) => a.category === current.category && a.id !== current.id && !completedIds.includes(a.id)
  );
  if (unseenSameCat) {
    return {
      nextActivity: unseenSameCat,
      nextMode: 'standard',
      reason: 'Independent mastery — advancing to a fresh playful 3D challenge.',
    };
  }
  const unseenAny =
    CALMSTEP_ACTIVITIES.find((a) => a.id !== current.id && !completedIds.includes(a.id)) ||
    CALMSTEP_ACTIVITIES[(current.number) % CALMSTEP_ACTIVITIES.length];
  return {
    nextActivity: unseenAny,
    nextMode: 'standard',
    reason: 'Independent mastery — progressing smoothly into next social-communication category.',
  };
}
