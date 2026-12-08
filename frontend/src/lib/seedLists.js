import { skillGroups, education, credentials } from '../content/profile.js';

const withIds = (list, prefix) => list.map((item, index) => ({ ...item, _id: `seed-${prefix}-${index}` }));
const skills = Object.entries(skillGroups).flatMap(([category, names]) => names.map(name => ({ category, name })));
export const seedLists = {
  skills: withIds(skills, 'skill'),
  certificates: withIds(credentials, 'certificate'),
  experience: withIds(education, 'education'),
};
