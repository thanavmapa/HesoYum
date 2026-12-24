// settings.js
// The numbers and colours you can change.
'use strict';

// ───────────── MY SETTINGS (change these and save) ─────────────
const MY = {
  branches: 3,             // how many branches
  flowersPerBranch: 3,     // flowers at the end of each branch
  plantSize: 1.0,          // bigger number = taller plant
  flowerSize: 1.0,         // bigger number = bigger flowers
  petalColor: '#ea0a35',
  stemColor: '#37c768',
  fullOpen: 0.95,          // smaller number = you reach 1.00 with less finger stretch
  turnFlowers: 1.4,        // how much the flowers turn with the bloom hand (0 = off, 1 = same as your hand)
  turnPlant: 1.0,          // how much the plant turns with the grow hand (0 = off)
  snap: true,              // snap thumb and middle finger to turn the lights off and on (false = only the F key)
  snapEasy: 1.0,           // bigger number = snaps are caught more easily, smaller = fewer by mistake
  snapLooks: ['lights off', 'normal'],   // each snap: lights off, then lights on. You can add 'line drawing' or 'black water'
  snapPetals: 16,          // petals that fly out on a snap
  maxRecordSeconds: 60,
};
