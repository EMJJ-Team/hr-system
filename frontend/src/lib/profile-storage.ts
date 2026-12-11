export type ProfileExtras = {
  phone: string;
  position: string;
  departmentId: string;
  roleId: string;
  bio: string;
};

const empty: ProfileExtras = {
  phone: "",
  position: "",
  departmentId: "",
  roleId: "",
  bio: "",
};

function key(userId: string) {
  return `hr-profile:${userId}`;
}

export function loadProfileExtras(userId: string): ProfileExtras {
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(key(userId));
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

export function saveProfileExtras(userId: string, extras: ProfileExtras) {
  localStorage.setItem(key(userId), JSON.stringify(extras));
}
