export interface MentorLink {
  email?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface MainMentor {
  id: string;
  name: string;
  role: string;
  department: string;
  color: string;
  photo?: string;
  qualification?: string;
  profileSummary?: string;
  researchInterests?: string[];
  profileHighlights?: string[];
  specializations?: string[];
  courseSubjects?: string[];
  guidanceAreas?: string[];
  message?: string;
  links?: MentorLink;
  /** Retained for older content records while they are migrated. */
  tagline?: string;
  comment?: string;
}

export interface MinorMentor {
  id: string;
  name: string;
  role: string;
  department: string;
  color: string;
  photo?: string | null;
  bio: string;
  links?: MentorLink;
}
