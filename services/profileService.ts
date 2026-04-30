import type { UserProfile } from '../types';

const STORAGE_KEY = 'syllableAdventureUserProfiles';

export const saveProfile = (profile: UserProfile): void => {
  const profiles = loadProfiles();
  const index = profiles.findIndex(p => p.id === profile.id);
  if (index !== -1) {
    profiles[index] = profile;
  } else {
    profiles.push(profile);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
};

export const saveProfiles = (profiles: UserProfile[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
};

export const loadProfiles = (): UserProfile[] => {
  const profilesJson = localStorage.getItem(STORAGE_KEY);
  return profilesJson ? JSON.parse(profilesJson) : [];
};

export const deleteProfile = (id: string): void => {
  const profiles = loadProfiles();
  const filteredProfiles = profiles.filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredProfiles));
};
