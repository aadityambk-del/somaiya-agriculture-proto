// The storage trial behind each crop: how much dries away (dry) and how much rots or is thrown out (bad) in `days` without a cold store.
// Trials report drying and rot separately; the story shows them as reported, and the answer uses the gentler combined loss, the same as for onion.
// max = longest wait offered, never past the trial by much. unit = days in one step of "how long stored". story = the shares told while scrolling.
export const CROPS = {
  onion: { days: 180, dry: .2215, bad: .0765 + .2196, max: 120, unit: 30, steps: 6, story: [22.15, 21.96, 7.65], cite: 1, ref: 'ICAR control, 6 months' },
  // Mishra et al. 2023, IJBSM 14(1):197-206, Table 1: mean of 25 varieties at room temperature, Bhubaneswar. 22.8% rotted; 33.92% lost in all
  potato: { days: 90, dry: .144, bad: .228, max: 90, unit: 30, steps: 4, story: [11.1, 22.8, 0], fig3: 33, cite: 6, ref: 'AICRP on Potato, Bhubaneswar, 90 days' },
  // KVK Anta-Baran, ICAR: farmers' practice, heap 7 to 8 ft, 200 days. 34.5% rotted, 22.24% weight lost
  garlic: { days: 200, dry: .2224, bad: .345, max: 120, unit: 30, steps: 6, story: [22.24, 34.5, 0], cite: 7, ref: 'KVK Anta-Baran, Rajasthan, 200 days' },
  // Sharma & Singh 2010, Indian J. Hort. 67(1):94-101, Table 1: wooden box with newspaper, 22 to 28 °C. 21.6% decayed, 11.52% weight lost
  apple: { days: 40, dry: .1152, bad: .216, max: 40, unit: 7, steps: 6, story: [11.52, 21.6, 0], fig3: 43, cite: 8, ref: 'CIPHET, Abohar, 40 days' },
};
export const NAMES = Object.keys(CROPS);
export const isCrop = c => Object.hasOwn(CROPS, c);
