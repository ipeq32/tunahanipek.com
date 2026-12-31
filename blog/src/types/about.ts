/** `Pages.About` çevirilerindeki listelerin biçimi. */
export type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  summary: string;
  points: string[];
};

export type TechGroup = {
  label: string;
  items: string[];
};
