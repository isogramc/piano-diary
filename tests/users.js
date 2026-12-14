// The fixed test accounts. Their sessions are saved under tests/.auth/ and reused.
export const USERS = {
  alice: {
    email: process.env.TEST_USER_1_EMAIL,
    password: process.env.TEST_USER_1_PASSWORD,
    stateFile: "tests/.auth/alice.json",
  },
  bob: {
    email: process.env.TEST_USER_2_EMAIL,
    password: process.env.TEST_USER_2_PASSWORD,
    stateFile: "tests/.auth/bob.json",
  },
};

// supabase-js keeps the session in localStorage under this key.
export const authStorageKey = () => `sb-${new URL(process.env.VITE_SUPABASE_URL).hostname.split(".")[0]}-auth-token`;
