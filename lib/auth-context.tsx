import { createContext, useContext, useEffect, useState } from "react";
import { ID, Models } from "react-native-appwrite";
import { account } from "./appwrite";

type AuthContextType = {
  // Define your authentication context types here
  user: Models.User<Models.Preferences> | null;
  isLoadingUser: boolean;
  signUp: (email: string, password: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(
    null
  );

  const [isLoadingUser, setIsLoadingUser] = useState<boolean>(true);

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    try {
      // will get user session if logged in
      const session = await account.get();
      setUser(session);
    } catch {
      setUser(null);
    } finally {
      // finally will always run whether try is successful or catch runs
      setIsLoadingUser(false);
    }
  };
  // You can add authentication state and methods here
  const signUp = async (email: string, password: string) => {
    // Sign up logic
    try {
      await account.create(ID.unique(), email, password);
      // Automatically sign in the user after successful sign up
      await signIn(email, password);
      return null;
    } catch (error) {
      if (error instanceof Error) {
        return error.message;
      }

      return "An error occurred during sign up";
    }
  };

  const signIn = async (email: string, password: string) => {
    // Sign up logic
    try {
      // creating session (as its sign in , creating existing user's info with new session) for the user before sign in
      await account.createEmailPasswordSession(email, password);
      // getting user info that will be contained by account.get()
      const session = await account.get();
      setUser(session);
      return null;
    } catch (error) {
      if (error instanceof Error) {
        return error.message;
      }

      return "An error occurred during sign In";
    }
  };
  const signOut = async () => {
    // Sign out logic
    try {
      await account.deleteSession("current");
      setUser(null);
    } catch (error) {
      if (error instanceof Error) {
        console.log(error);
      }
    } finally {
      setIsLoadingUser(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoadingUser, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  // You can add authentication hooks here
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
