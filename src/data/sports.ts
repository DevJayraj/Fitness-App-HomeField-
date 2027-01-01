export type SportId =
  | 'football'
  | 'basketball'
  | 'tennis'
  | 'boxing'
  | 'running'
  | 'cricket'
  | 'swimming'
  | 'rugby';

export type FitnessLevel = 'rookie' | 'club' | 'match';

export type BreathPhaseLabel = 'Inhale' | 'Hold' | 'Exhale' | 'Rest';

export interface BreathPhase {
  label: BreathPhaseLabel;
  seconds: number;
  instruction: string;
}

export interface BreathingProtocol {
  id: string;
  sportId: SportId;
  name: string;
  patternLabel: string;
  whenToUse: string;
  purpose: string;
  matchBenefit: string;
  defaultCycles: number;
  phases: BreathPhase[];
}

export interface DrillStep {
  id: string;
  name: string;
  phase: 'Warm-Up' | 'Main Set' | 'Cool-Down';
  workSeconds: number;
  restSeconds: number;
  rounds: number;
  cue: string;
  matchMoment: string;
  bodyTarget: string;
}

export interface SportProgram {
  id: SportId;
  name: string;
  matchEquivalent: string;
  homeSummary: string;
  energySystem: string;
  spaceNeeded: string;
  heartRateRange: string;
  equipment: string;
  imagePath: string | null;
  accentHex: string;
  surfaceTint: string;
  primaryFocus: [string, string, string];
  matchStats: {
    label: string;
    outdoorDemand: string;
    homeReplication: string;
  }[];
  drills: DrillStep[];
  breathing: BreathingProtocol[];
}

export const FITNESS_LEVEL_META: Record<
  FitnessLevel,
  { label: string; subtitle: string; workMultiplier: number; restMultiplier: number; roundOffset: number; calorieMultiplier: number }
> = {
  rookie: {
    label: 'Rookie',
    subtitle: 'Build base stamina and breathing control',
    workMultiplier: 0.75,
    restMultiplier: 1.25,
    roundOffset: -1,
    calorieMultiplier: 0.78,
  },
  club: {
    label: 'Club',
    subtitle: 'Balanced conditioning for weekly play',
    workMultiplier: 1.0,
    restMultiplier: 1.0,
    roundOffset: 0,
    calorieMultiplier: 1.0,
  },
  match: {
    label: 'Match',
    subtitle: 'Full game-day output and rapid recovery',
    workMultiplier: 1.2,
    restMultiplier: 0.85,
    roundOffset: 1,
    calorieMultiplier: 1.24,
  },
};

export const SPORTS_CATALOG: SportProgram[] = [
  {
    id: 'football',
    name: 'Football',
    matchEquivalent: '90-min full match',
    homeSummary: 'Repeated high-knee surges, lateral deceleration cuts, and halftime vagal breathing designed to mirror the stop-start load of a 10 km pitch shift.',
    energySystem: 'Aerobic + Repeated Sprint',
    spaceNeeded: '2m × 2m floor',
    heartRateRange: '148–178 bpm',
    equipment: 'None',
    imagePath: '/src/assets/images/sport_football_1798800553540.jpg',
    accentHex: '#D9480F',
    surfaceTint: '#14532D',
    primaryFocus: ['Repeated sprints', 'Hip deceleration', 'Halftime recovery'],
    matchStats: [
      { label: 'Average distance load', outdoorDemand: '9.5–11 km intermittent', homeReplication: '42 min interval density' },
      { label: 'High-speed surges', outdoorDemand: '40–60 sprint bursts', homeReplication: 'High-knee & skater sets' },
      { label: 'Heart-rate recovery', outdoorDemand: '15-min halftime drop', homeReplication: '4-4-6-2 nasal reset' },
    ],
    drills: [
      {
        id: 'fb-warmup',
        name: 'Hip Openers & Fast Feet',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Light balls of your feet, pump arms sharply, open hips every 4th step.',
        matchMoment: 'Pre-kickoff rondo & touch sharpness',
        bodyTarget: 'Ankles & hips',
      },
      {
        id: 'fb-sprint',
        name: 'In-Place High-Knee Surges',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Drive knees above hip height at maximum cadence, then drop straight into quiet nasal breathing on rest.',
        matchMoment: 'Box-to-box counter-attack recovery',
        bodyTarget: 'Cardio & hip flexors',
      },
      {
        id: 'fb-skater',
        name: 'Explosive Skater Bounds',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 25,
        rounds: 3,
        cue: 'Push laterally, stick the landing softly for a beat before snapping back.',
        matchMoment: '1v1 wing pressing and cutbacks',
        bodyTarget: 'Glutes & knees',
      },
      {
        id: 'fb-burpee',
        name: 'Sprawl to Tuck Drive',
        phase: 'Main Set',
        workSeconds: 30,
        restSeconds: 30,
        rounds: 3,
        cue: 'Drop chest flat to mat, explode up into a sharp knee drive like winning an aerial duel.',
        matchMoment: 'Corner kick transition & late-game hustle',
        bodyTarget: 'Full body & lungs',
      },
      {
        id: 'fb-cooldown',
        name: 'Standing Calf & Hamstring Flow',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Slow exhale on every hinge, drop shoulders down, let pulse settle below 110 bpm.',
        matchMoment: 'Full-time cooldown walk',
        bodyTarget: 'Posterior chain',
      },
    ],
    breathing: [
      {
        id: 'fb-halftime-reset',
        sportId: 'football',
        name: 'Halftime Vagal Reset',
        patternLabel: '4-4-6-2',
        whenToUse: 'Immediately after the main set',
        purpose: 'Rapidly drops elevated heart rate and flushes out upper-chest panic breathing.',
        matchBenefit: 'Simulates walking into the locker room composed and ready for the second half.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Breathe softly through your nose into the lower ribs.' },
          { label: 'Hold', seconds: 4, instruction: 'Keep throat relaxed and shoulders dropped.' },
          { label: 'Exhale', seconds: 6, instruction: 'Long, controlled exhale through pursed lips.' },
          { label: 'Rest', seconds: 2, instruction: 'Pause calmly at empty before the next wave.' },
        ],
      },
      {
        id: 'fb-sprint-clear',
        sportId: 'football',
        name: 'Sprint Recovery Cadence',
        patternLabel: '3-0-6-0',
        whenToUse: 'Between hard intervals',
        purpose: 'Lengthens the exhale to 2× the inhale so CO2 clears rapidly without gasping.',
        matchBenefit: 'Mirrors resetting your wind while jogging back behind the ball.',
        defaultCycles: 8,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Crisp nasal inhale expanding belly outward.' },
          { label: 'Exhale', seconds: 6, instruction: 'Steady unbroken exhale, unclench jaw.' },
        ],
      },
    ],
  },
  {
    id: 'basketball',
    name: 'Basketball',
    matchEquivalent: '4-quarter full court',
    homeSummary: 'Low defensive stances, explosive vertical jumps, and free-throw composure breathing built for non-stop 48-minute court transitions.',
    energySystem: 'Glycolytic Power + Agility',
    spaceNeeded: '2.5m × 1.5m floor',
    heartRateRange: '150–182 bpm',
    equipment: 'None',
    imagePath: '/src/assets/images/sport_basketball_1798800553899.jpg',
    accentHex: '#D9480F',
    surfaceTint: '#7C2D12',
    primaryFocus: ['Lateral defense', 'Vertical pop', 'Free-throw calm'],
    matchStats: [
      { label: 'Change of direction', outdoorDemand: '150+ sharp cuts/game', homeReplication: 'Low shuffle & touch drills' },
      { label: 'Vertical jump load', outdoorDemand: '40–55 jump efforts', homeReplication: 'Pogo & squat jumps' },
      { label: 'Clutch pulse control', outdoorDemand: 'Free-throw heart drop', homeReplication: '4-4-4-4 box cadence' },
    ],
    drills: [
      {
        id: 'bb-warmup',
        name: 'Ankle Pogos & Arm Swings',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Quick elastic bounce through stiff ankles, tall chest.',
        matchMoment: 'Shootaround elasticity',
        bodyTarget: 'Calves & shoulders',
      },
      {
        id: 'bb-shuffle',
        name: '2-Step Defensive Slide Touch',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Stay low under an imaginary ceiling, never cross feet, tap the floor each side.',
        matchMoment: 'Guarding the perimeter drive',
        bodyTarget: 'Quads & adductors',
      },
      {
        id: 'bb-rebound',
        name: 'Split-Squat Rebound Jumps',
        phase: 'Main Set',
        workSeconds: 30,
        restSeconds: 30,
        rounds: 3,
        cue: 'Explode vertically reaching overhead with both hands, absorb landing smoothly.',
        matchMoment: 'Securing contested boards',
        bodyTarget: 'Explosive legs',
      },
      {
        id: 'bb-closeout',
        name: 'Stutter Closeout to Squat Hold',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 25,
        rounds: 3,
        cue: 'Chop feet fast for 3 seconds, freeze in wide contest stance for 2 seconds, repeat.',
        matchMoment: 'Closing out on corner shooters',
        bodyTarget: 'Core & glutes',
      },
      {
        id: 'bb-cooldown',
        name: 'Quad & Spine Decompression',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Reach overhead tall, fold slowly, breathe low into your back ribs.',
        matchMoment: 'Post-game sideline stretch',
        bodyTarget: 'Spine & hips',
      },
    ],
    breathing: [
      {
        id: 'bb-box-ft',
        sportId: 'basketball',
        name: 'Free-Throw Box Calm',
        patternLabel: '4-4-4-4',
        whenToUse: 'Before clutch sets or post-workout',
        purpose: 'Equal-ratio breathing steadies fine motor control while legs are fatigued.',
        matchBenefit: 'Trains the exact calm pulse you need at the stripe in the 4th quarter.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Draw air smoothly through the nose.' },
          { label: 'Hold', seconds: 4, instruction: 'Steady eyes on a single focal point.' },
          { label: 'Exhale', seconds: 4, instruction: 'Release smoothly without slumping chest.' },
          { label: 'Rest', seconds: 4, instruction: 'Soft pause, relax wrists and fingers.' },
        ],
      },
      {
        id: 'bb-timeout',
        sportId: 'basketball',
        name: 'Timeout Double Sigh',
        patternLabel: '2-1-6-0',
        whenToUse: 'During quick rest breaks',
        purpose: 'Tops off lung alveoli with a quick double sip followed by a slow sigh.',
        matchBenefit: 'Fastest biological switch to lower stress inside a 60-second timeout.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 2, instruction: 'Deep nose inhale plus one extra quick top-up sip.' },
          { label: 'Hold', seconds: 1, instruction: 'Brief pause at full ribs.' },
          { label: 'Exhale', seconds: 6, instruction: 'Long relaxed sigh through parted lips.' },
        ],
      },
    ],
  },
  {
    id: 'tennis',
    name: 'Tennis',
    matchEquivalent: '3-set baseline match',
    homeSummary: 'Elastic split-steps, rotational oblique power, and sharp 20-second point recovery breathing matching long hard-court rallies.',
    energySystem: 'Alactic Speed + Aerobic Recovery',
    spaceNeeded: '2m × 2m floor',
    heartRateRange: '138–168 bpm',
    equipment: 'None',
    imagePath: '/src/assets/images/sport_tennis_1798800554669.jpg',
    accentHex: '#D9480F',
    surfaceTint: '#1E3A5F',
    primaryFocus: ['Split-step timing', 'Rotational core', 'Between-point reset'],
    matchStats: [
      { label: 'Rally work-to-rest', outdoorDemand: '8s burst / 20s rest', homeReplication: 'Sharp reactive intervals' },
      { label: 'Rotational torque', outdoorDemand: '200+ groundstrokes', homeReplication: 'Med-free twist lunges' },
      { label: 'Composure window', outdoorDemand: '25s serve clock', homeReplication: '2-1-5 point reset' },
    ],
    drills: [
      {
        id: 'tn-warmup',
        name: 'T-Spine Twists & Split-Steps',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Light hop into wide base, rotate chest smoothly over front hip.',
        matchMoment: '5-minute baseline warmup',
        bodyTarget: 'Thoracic spine & calves',
      },
      {
        id: 'tn-split',
        name: 'Split-Step to Shadow Forehand',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 20,
        rounds: 3,
        cue: 'Bounce straight into wide coil, explode hips through a clean shadow swing.',
        matchMoment: 'Returning heavy wide serves',
        bodyTarget: 'Obliques & hips',
      },
      {
        id: 'tn-lunge',
        name: 'Alternating Reverse Lunge Drive',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Load front heel deeply, drive knee back upright with upright posture.',
        matchMoment: 'Digging low drop shots & deep corners',
        bodyTarget: 'Quads & balance',
      },
      {
        id: 'tn-pivot',
        name: 'Quick Lateral Fast-Feet Pivots',
        phase: 'Main Set',
        workSeconds: 30,
        restSeconds: 25,
        rounds: 3,
        cue: 'Stay on toes, turn hips 90 degrees left and right sharply every 2 seconds.',
        matchMoment: 'Net volley recovery & scrambling',
        bodyTarget: 'Agility & ankles',
      },
      {
        id: 'tn-cooldown',
        name: 'Wrist, Shoulder & Hip Opener',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Roll shoulders backward with deep nasal breaths.',
        matchMoment: 'Changeover decompression',
        bodyTarget: 'Shoulders & forearms',
      },
    ],
    breathing: [
      {
        id: 'tn-point-reset',
        sportId: 'tennis',
        name: 'Between-Point Reset',
        patternLabel: '2-1-5-0',
        whenToUse: 'During the 20s rest window',
        purpose: 'Uses a quick double-inhale and extended exhale to clear tension between rallies.',
        matchBenefit: 'Fits neatly inside the 25-second serve clock so you stay sharp into Set 3.',
        defaultCycles: 7,
        phases: [
          { label: 'Inhale', seconds: 2, instruction: 'Full nasal inhale, then a tiny second sip.' },
          { label: 'Hold', seconds: 1, instruction: 'Feel ribcage expand laterally.' },
          { label: 'Exhale', seconds: 5, instruction: 'Smooth exhale dropping racket arm tension.' },
        ],
      },
      {
        id: 'tn-serve-steady',
        sportId: 'tennis',
        name: 'Serve-Line Cadence',
        patternLabel: '4-2-6-0',
        whenToUse: 'Pre-session focus',
        purpose: 'Steadies rhythm and tempo before explosive rotational work.',
        matchBenefit: 'Replicates the quiet breath cue right before the ball toss.',
        defaultCycles: 5,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Even nasal pull into the diaphragm.' },
          { label: 'Hold', seconds: 2, instruction: 'Calm suspension, soft knees.' },
          { label: 'Exhale', seconds: 6, instruction: 'Slow exhale imagining a clean target arc.' },
        ],
      },
    ],
  },
  {
    id: 'boxing',
    name: 'Boxing',
    matchEquivalent: '12-round bout',
    homeSummary: 'Continuous guard-up shadowboxing, footwork pivots, and sharp rhythmic exhales engineered for high-output shoulder and lung endurance.',
    energySystem: 'Lactate Threshold + VO2 Max',
    spaceNeeded: '2m × 2m floor',
    heartRateRange: '160–188 bpm',
    equipment: 'None',
    imagePath: '/src/assets/images/sport_boxing_1798800553294.jpg',
    accentHex: '#D9480F',
    surfaceTint: '#1F2937',
    primaryFocus: ['High-volume rounds', 'Shoulder stamina', 'Sharp exhale'],
    matchStats: [
      { label: 'Round pacing', outdoorDemand: '3 min work / 1 min stool', homeReplication: 'Timed output waves' },
      { label: 'Shoulder endurance', outdoorDemand: 'Guard held 36 minutes', homeReplication: 'Non-stop shadow combos' },
      { label: 'Stool recovery', outdoorDemand: '60s pulse reset', homeReplication: '4-2-6 nose-only drop' },
    ],
    drills: [
      {
        id: 'bx-warmup',
        name: 'Bounce Rope Mimic & Rolls',
        phase: 'Warm-Up',
        workSeconds: 60,
        restSeconds: 15,
        rounds: 2,
        cue: 'Spin imaginary jump rope lightly, mix in shoulder rolls and loose hips.',
        matchMoment: 'Ring entrance & rhythm check',
        bodyTarget: 'Calves & shoulders',
      },
      {
        id: 'bx-shadow',
        name: 'Jab-Cross-Slip-Roll Output',
        phase: 'Main Set',
        workSeconds: 60,
        restSeconds: 20,
        rounds: 3,
        cue: 'Snap hands straight back to cheekbones, sharp "tsh" exhale on every punch.',
        matchMoment: 'Mid-round pressure exchanges',
        bodyTarget: 'Arms, core & lungs',
      },
      {
        id: 'bx-sprawl',
        name: 'Fast Feet Flurry + Sprawls',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 25,
        rounds: 3,
        cue: '8 fast straight punches, drop into quick squat sprawl, spring back into guard.',
        matchMoment: 'Championship-round surge',
        bodyTarget: 'Full-body VO2',
      },
      {
        id: 'bx-plank',
        name: 'Shoulder-Tap Guard Plank',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 20,
        rounds: 3,
        cue: 'Lock ribs down tight, tap opposite shoulder without swaying hips.',
        matchMoment: 'Absorbing late-round fatigue',
        bodyTarget: 'Core & deltoids',
      },
      {
        id: 'bx-cooldown',
        name: 'Hands-Behind-Head Recovery',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Open chest wide, slow deep breaths strictly through the nose.',
        matchMoment: 'Corner stool reset',
        bodyTarget: 'Ribcage & shoulders',
      },
    ],
    breathing: [
      {
        id: 'bx-stool-reset',
        sportId: 'boxing',
        name: 'Corner Stool Recovery',
        patternLabel: '4-2-6-0',
        whenToUse: 'Between intense rounds',
        purpose: 'Replaces mouth-breathing panic with deep diaphragmatic recovery in under a minute.',
        matchBenefit: 'Directly copies pro corner breathing to save energy for rounds 9 through 12.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Full belly inhale through the nose.' },
          { label: 'Hold', seconds: 2, instruction: 'Let diaphragm relax downward.' },
          { label: 'Exhale', seconds: 6, instruction: 'Quiet smooth exhale through nostrils or soft lips.' },
        ],
      },
      {
        id: 'bx-co2-cadence',
        sportId: 'boxing',
        name: 'Short-Burst Nasal Hold',
        patternLabel: '3-3-4-2',
        whenToUse: 'As a standalone stamina drill',
        purpose: 'Builds tolerance to carbon dioxide buildup when arms and lungs burn.',
        matchBenefit: 'Keeps composure tight when absorbing high-output flurries.',
        defaultCycles: 7,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Clean quiet nasal inhale.' },
          { label: 'Hold', seconds: 3, instruction: 'Relax jaw and neck muscles.' },
          { label: 'Exhale', seconds: 4, instruction: 'Steady controlled exhale.' },
          { label: 'Rest', seconds: 2, instruction: 'Hold gently empty before inhaling.' },
        ],
      },
    ],
  },
  {
    id: 'running',
    name: 'Running',
    matchEquivalent: '10K threshold run',
    homeSummary: 'High-cadence foot turnover, single-leg power stability, and rhythmic 3:2 breathing that boosts aerobic efficiency indoors.',
    energySystem: 'Aerobic Threshold + Economy',
    spaceNeeded: '2m × 1m floor',
    heartRateRange: '142–172 bpm',
    equipment: 'None',
    imagePath: '/src/assets/images/sport_running_1798800555689.jpg',
    accentHex: '#D9480F',
    surfaceTint: '#9A3412',
    primaryFocus: ['Cadence turnover', 'Single-leg stability', '3:2 rhythm breath'],
    matchStats: [
      { label: 'Stride turnover', outdoorDemand: '175–185 steps/min', homeReplication: 'Metronome high-knee sets' },
      { label: 'Unilateral load', outdoorDemand: '6,000+ single-leg landings', homeReplication: 'RDL & split-squat holds' },
      { label: 'Aerobic efficiency', outdoorDemand: 'Steady threshold breath', homeReplication: '3-0-2-0 rhythmic flow' },
    ],
    drills: [
      {
        id: 'rn-warmup',
        name: 'Marching A-Skips & Leg Swings',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Tall stacked posture, toes pulled upward, opposite arm swings clean.',
        matchMoment: 'First kilometer ease-in',
        bodyTarget: 'Hip flexors & glutes',
      },
      {
        id: 'rn-cadence',
        name: '180-BPM Quick Step Jog',
        phase: 'Main Set',
        workSeconds: 60,
        restSeconds: 20,
        rounds: 3,
        cue: 'Tiny quiet steps directly under hips, relax face and hands.',
        matchMoment: 'Locking threshold cruise pace',
        bodyTarget: 'Aerobic engine & calves',
      },
      {
        id: 'rn-rdl',
        name: 'Single-Leg Balance Drives',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Hinge cleanly on one leg, sweep back knee forward into tall drive.',
        matchMoment: 'Holding stride form past 7 km',
        bodyTarget: 'Hamstrings & stability',
      },
      {
        id: 'rn-climber',
        name: 'Controlled Tempo Climbers',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Drive knee smoothly without bouncing hips, match every 2 drives to breath.',
        matchMoment: 'Final uphill kick to the finish',
        bodyTarget: 'Core & hip power',
      },
      {
        id: 'rn-cooldown',
        name: 'Standing Quad & Calf Walk',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Gentle pacing in place, nasal exhale twice as long as inhale.',
        matchMoment: 'Finish-line walk down',
        bodyTarget: 'Legs & heart rate',
      },
    ],
    breathing: [
      {
        id: 'rn-3-2-rhythm',
        sportId: 'running',
        name: '3:2 Endurance Rhythm',
        patternLabel: '3-0-2-0',
        whenToUse: 'During steady aerobic work',
        purpose: 'Alternates foot-strike side on every exhale to distribute impact evenly.',
        matchBenefit: 'Prevents side stitches and keeps oxygen intake smooth over long distances.',
        defaultCycles: 10,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Smooth nasal inhale matching 3 crisp strides.' },
          { label: 'Exhale', seconds: 2, instruction: 'Relaxed complete exhale matching 2 strides.' },
        ],
      },
      {
        id: 'rn-nasal-flush',
        sportId: 'running',
        name: 'Post-Run Nasal Settle',
        patternLabel: '4-0-8-0',
        whenToUse: 'After finishing the session',
        purpose: 'Slows breathing rate to ~5 breaths per minute for quick parasympathetic recovery.',
        matchBenefit: 'Reduces post-threshold stiffness and restores resting pulse quickly.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Slow silent breath through the nose.' },
          { label: 'Exhale', seconds: 8, instruction: 'Long unbroken exhale draining stale air.' },
        ],
      },
    ],
  },
  {
    id: 'cricket',
    name: 'Cricket',
    matchEquivalent: 'T20 high-intensity spell',
    homeSummary: 'Explosive crease-turn bursts, rotational hip power, and calm pre-ball exhale control tailored for batting partnerships and bowling spells.',
    energySystem: 'Repeated Sprint + Reaction',
    spaceNeeded: '2.5m × 1.5m floor',
    heartRateRange: '132–164 bpm',
    equipment: 'None',
    imagePath: null,
    accentHex: '#D9480F',
    surfaceTint: '#1E4620',
    primaryFocus: ['Quick-turn bursts', 'Core rotation', 'Pre-ball focus'],
    matchStats: [
      { label: 'Between-wickets bursts', outdoorDemand: '20m turn-and-sprint', homeReplication: 'Low touch turn drills' },
      { label: 'Bowling spell stamina', outdoorDemand: '24 high-effort balls', homeReplication: 'Explosive lunge sets' },
      { label: 'Pre-delivery calm', outdoorDemand: 'Reset before every ball', homeReplication: '4-2-5 nasal focus' },
    ],
    drills: [
      {
        id: 'cr-warmup',
        name: 'Arm Circles & Side Lunges',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Sweep shoulders through full overhead arc, ease hips low into lateral crease stretch.',
        matchMoment: 'Boundary warmup routine',
        bodyTarget: 'Shoulders & groin',
      },
      {
        id: 'cr-turn',
        name: 'Quick-Turn Floor Touch',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 20,
        rounds: 3,
        cue: 'Shuffle 3 steps, drop low to tap ground, spin hips 180 degrees and burst back.',
        matchMoment: 'Converting sharp singles into twos',
        bodyTarget: 'Legs & deceleration',
      },
      {
        id: 'cr-lunge',
        name: 'Rotational Forward Lunge',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Step forward into crisp drive stance, brace back heel, rotate torso cleanly.',
        matchMoment: 'Power hitting & follow-through load',
        bodyTarget: 'Core & quads',
      },
      {
        id: 'cr-dive',
        name: 'Explosive Lateral Pop-Up',
        phase: 'Main Set',
        workSeconds: 30,
        restSeconds: 25,
        rounds: 3,
        cue: 'Drop to side crouch, pop rapidly up onto both feet ready to throw.',
        matchMoment: 'Inner-circle diving fielding stops',
        bodyTarget: 'Full-body agility',
      },
      {
        id: 'cr-cooldown',
        name: 'Shoulder & Lower Back Unwind',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Slow gentle twists breathing wide into lower back.',
        matchMoment: 'Between-innings recovery',
        bodyTarget: 'Spine & hips',
      },
    ],
    breathing: [
      {
        id: 'cr-pre-ball',
        sportId: 'cricket',
        name: 'Pre-Ball Stillness Breath',
        patternLabel: '4-2-5-0',
        whenToUse: 'Before high-focus sets',
        purpose: 'Quiets visual distractions and lowers heart rate ahead of split-second timing.',
        matchBenefit: 'Mirrors the bowler mark reset or taking guard at the crease.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Soft even nasal inhale.' },
          { label: 'Hold', seconds: 2, instruction: 'Quiet eyes and relaxed hands.' },
          { label: 'Exhale', seconds: 5, instruction: 'Slow exhale releasing shoulder grip.' },
        ],
      },
      {
        id: 'cr-over-reset',
        sportId: 'cricket',
        name: 'Between-Over Recovery',
        patternLabel: '3-0-6-0',
        whenToUse: 'Between conditioning blocks',
        purpose: 'Rapidly drops elevated breath rate after hard running or bowling sets.',
        matchBenefit: 'Replicates the walk back to the top of the mark between overs.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Calm nasal inhale expanding lower ribs.' },
          { label: 'Exhale', seconds: 6, instruction: 'Extended smooth exhale.' },
        ],
      },
    ],
  },
  {
    id: 'swimming',
    name: 'Swimming',
    matchEquivalent: '1,500m open-water set',
    homeSummary: 'Dryland lat pulls, prone flutter kicks, and controlled CO2-tolerance breath holds to build full-body aerobic pull stamina out of the pool.',
    energySystem: 'Aerobic + Hypoxic Control',
    spaceNeeded: '2m × 1m mat',
    heartRateRange: '136–166 bpm',
    equipment: 'Exercise mat',
    imagePath: null,
    accentHex: '#D9480F',
    surfaceTint: '#0F4C5C',
    primaryFocus: ['Back & lat endurance', 'Flutter rhythm', 'Breath hold control'],
    matchStats: [
      { label: 'Upper-body pull', outdoorDemand: '1,000+ stroke cycles', homeReplication: 'Prone swimmer pulls' },
      { label: 'Core buoyancy line', outdoorDemand: 'Streamline body tension', homeReplication: 'Hollow-body & flutter sets' },
      { label: 'Lung efficiency', outdoorDemand: 'Bilateral breath rhythm', homeReplication: 'CO2 hold ladder' },
    ],
    drills: [
      {
        id: 'sw-warmup',
        name: 'Streamline Overhead Reach',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Lock biceps behind ears, lengthen spine tall without arching low back.',
        matchMoment: 'Wall push-off streamline setup',
        bodyTarget: 'Lats & shoulders',
      },
      {
        id: 'sw-pull',
        name: 'Prone Freestyle Lat Sweeps',
        phase: 'Main Set',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 3,
        cue: 'Lie chest on mat, lift arms slightly, sweep smoothly from overhead to hips.',
        matchMoment: 'Mid-distance freestyle catch & pull',
        bodyTarget: 'Upper back & shoulders',
      },
      {
        id: 'sw-flutter',
        name: 'Hollow-Body Flutter Kicks',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Press lower back flat to floor, small rapid straight-leg beats from the hips.',
        matchMoment: 'Maintaining high hip position',
        bodyTarget: 'Deep core & hip flexors',
      },
      {
        id: 'sw-superman',
        name: 'Alternating Opposite-Arm Holds',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 20,
        rounds: 3,
        cue: 'Raise opposite arm and leg cleanly, hold 2 seconds with long neck.',
        matchMoment: 'Bilateral stroke balance',
        bodyTarget: 'Glutes & spine',
      },
      {
        id: 'sw-cooldown',
        name: 'Child’s Pose Rib Expansion',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Sit hips to heels, breathe wide into the sides of your ribcage.',
        matchMoment: 'Easy cool-down lap',
        bodyTarget: 'Lats & lungs',
      },
    ],
    breathing: [
      {
        id: 'sw-bilateral',
        sportId: 'swimming',
        name: 'Hypoxic CO2 Ladder',
        patternLabel: '3-4-5-2',
        whenToUse: 'Before or after dryland sets',
        purpose: 'Teaches diaphragm calm when air is held gently without tension.',
        matchBenefit: 'Directly builds comfort for 3- or 5-stroke bilateral breathing patterns.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Quick clean mouth or nose inhale.' },
          { label: 'Hold', seconds: 4, instruction: 'Keep chest soft, avoid clamping throat.' },
          { label: 'Exhale', seconds: 5, instruction: 'Steady bubble-like trickle exhale.' },
          { label: 'Rest', seconds: 2, instruction: 'Pause smoothly before the next breath.' },
        ],
      },
      {
        id: 'sw-rib-open',
        sportId: 'swimming',
        name: 'Lung Capacity Opener',
        patternLabel: '5-2-7-0',
        whenToUse: 'As morning breathwork',
        purpose: 'Expands intercostal rib mobility for fuller, calmer strokes.',
        matchBenefit: 'Maximizes oxygen uptake per turn when swimming open water.',
        defaultCycles: 5,
        phases: [
          { label: 'Inhale', seconds: 5, instruction: 'Fill belly, lower ribs, then upper chest evenly.' },
          { label: 'Hold', seconds: 2, instruction: 'Soft open posture at full capacity.' },
          { label: 'Exhale', seconds: 7, instruction: 'Smooth continuous deflation.' },
        ],
      },
    ],
  },
  {
    id: 'rugby',
    name: 'Rugby',
    matchEquivalent: '80-min contact grind',
    homeSummary: 'Down-up scramble burpees, braced isometric holds, and high-pressure diaphragmatic breathing engineered for relentless 80-minute work rate.',
    energySystem: 'Power Endurance + Aerobic',
    spaceNeeded: '2m × 2m mat',
    heartRateRange: '154–186 bpm',
    equipment: 'None',
    imagePath: null,
    accentHex: '#D9480F',
    surfaceTint: '#312E81',
    primaryFocus: ['Down-up stamina', 'Braced isometric core', 'Under-load breath'],
    matchStats: [
      { label: 'Get-up volume', outdoorDemand: '50+ tackle recoveries', homeReplication: 'Chest-to-floor scrambles' },
      { label: 'Isometric bracing', outdoorDemand: 'Scrum & ruck tension', homeReplication: 'Wall/squat & bear holds' },
      { label: 'Pressure recovery', outdoorDemand: 'Back in line fast', homeReplication: '4-4-4-2 brace reset' },
    ],
    drills: [
      {
        id: 'rg-warmup',
        name: 'Inchworms & Hip Bridges',
        phase: 'Warm-Up',
        workSeconds: 45,
        restSeconds: 15,
        rounds: 2,
        cue: 'Walk hands out into crisp plank, brace glutes, return tall.',
        matchMoment: 'Pre-match contact prep',
        bodyTarget: 'Posterior chain & wrists',
      },
      {
        id: 'rg-downup',
        name: 'Chest-to-Floor Down-Ups',
        phase: 'Main Set',
        workSeconds: 40,
        restSeconds: 20,
        rounds: 3,
        cue: 'Drop chest smoothly to mat, spring back to defensive crouch ready to move.',
        matchMoment: 'Tackling, bouncing up, resetting the line',
        bodyTarget: 'Full-body engine',
      },
      {
        id: 'rg-bear',
        name: 'Loaded Bear-Crawl Hover Hold',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 25,
        rounds: 3,
        cue: 'Knees hover 2 cm off mat, flat back, breathe cleanly behind a braced core.',
        matchMoment: 'Low driving posture in rucks',
        bodyTarget: 'Quads & trunk stability',
      },
      {
        id: 'rg-push',
        name: 'Tempo Push-Up to Drive Step',
        phase: 'Main Set',
        workSeconds: 35,
        restSeconds: 25,
        rounds: 3,
        cue: '3-second lower, crisp press, snap one foot outside hand explosively.',
        matchMoment: 'Fending off contact & clearing space',
        bodyTarget: 'Chest, shoulders & hips',
      },
      {
        id: 'rg-cooldown',
        name: 'Deep Squat Pry & Chest Open',
        phase: 'Cool-Down',
        workSeconds: 60,
        restSeconds: 10,
        rounds: 1,
        cue: 'Hold comfortable deep squat, breathe wide through lower back.',
        matchMoment: 'Post-whistle recovery huddle',
        bodyTarget: 'Hips & ankles',
      },
    ],
    breathing: [
      {
        id: 'rg-brace-breath',
        sportId: 'rugby',
        name: 'Braced Recovery Breath',
        patternLabel: '4-4-4-2',
        whenToUse: 'During heavy fatigue sets',
        purpose: 'Trains calm oxygen intake while keeping the trunk engaged and stable.',
        matchBenefit: 'Prevents gasping under physical load while jogging back to the defensive line.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 4, instruction: 'Breathe down 360° around waist and back.' },
          { label: 'Hold', seconds: 4, instruction: 'Lightly brace abs without holding breath in throat.' },
          { label: 'Exhale', seconds: 4, instruction: 'Steady forceful exhale keeping chest tall.' },
          { label: 'Rest', seconds: 2, instruction: 'Reset shoulders down and wide.' },
        ],
      },
      {
        id: 'rg-scrum-calm',
        sportId: 'rugby',
        name: 'Stoppage Reset Exhale',
        patternLabel: '3-1-6-0',
        whenToUse: 'Between intense sets',
        purpose: 'Clears adrenaline spikes swiftly during short stoppages in play.',
        matchBenefit: 'Gives you a mental edge in the final 10 minutes of a tight match.',
        defaultCycles: 6,
        phases: [
          { label: 'Inhale', seconds: 3, instruction: 'Full calm nasal pull.' },
          { label: 'Hold', seconds: 1, instruction: 'Brief anchor.' },
          { label: 'Exhale', seconds: 6, instruction: 'Slow heavy exhale softening face and hands.' },
        ],
      },
    ],
  },
];

export function getSportById(id: string): SportProgram {
  return SPORTS_CATALOG.find((s) => s.id === id) || SPORTS_CATALOG[0];
}

export interface ScaledDrillStep extends DrillStep {
  scaledWorkSeconds: number;
  scaledRestSeconds: number;
  scaledRounds: number;
}

export function scaleSportWorkout(sport: SportProgram, level: FitnessLevel): {
  drills: ScaledDrillStep[];
  totalSeconds: number;
  totalMinutes: number;
  estimatedCalories: number;
  totalIntervals: number;
} {
  const cfg = FITNESS_LEVEL_META[level];
  let totalSeconds = 0;
  let totalIntervals = 0;

  const drills: ScaledDrillStep[] = sport.drills.map((d) => {
    const isMain = d.phase === 'Main Set';
    const scaledWorkSeconds = Math.max(
      15,
      Math.round((d.workSeconds * (isMain ? cfg.workMultiplier : 1)) / 5) * 5,
    );
    const scaledRestSeconds = Math.max(
      10,
      Math.round((d.restSeconds * (isMain ? cfg.restMultiplier : 1)) / 5) * 5,
    );
    const scaledRounds = isMain ? Math.max(1, d.rounds + cfg.roundOffset) : d.rounds;
    totalSeconds += (scaledWorkSeconds + scaledRestSeconds) * scaledRounds;
    totalIntervals += scaledRounds;
    return {
      ...d,
      scaledWorkSeconds,
      scaledRestSeconds,
      scaledRounds,
    };
  });

  const totalMinutes = Math.max(1, Math.round(totalSeconds / 60));
  const estimatedCalories = Math.round(totalMinutes * 11.5 * cfg.calorieMultiplier);

  return { drills, totalSeconds, totalMinutes, estimatedCalories, totalIntervals };
}
