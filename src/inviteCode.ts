// Keeps the code of an opened invite link in this browser tab until joining finishes, so that
// logging in or registering first doesn't lose it
const KEY = 'inviteCode';

export const inviteCode = {
  get: () => sessionStorage.getItem(KEY),
  save: (code: string) => sessionStorage.setItem(KEY, code),
  clear: () => sessionStorage.removeItem(KEY)
};

// The part after # is never sent to a server, so the code doesn't reach web server logs
export const inviteLink = (code: string) => `${window.location.origin}/join#${code}`;

export const pathAfterLogin = () => inviteCode.get() ? '/join' : '/dashboard';
