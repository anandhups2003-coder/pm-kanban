"use client";

import { useEffect, useState } from "react";
import { AuthError, fetchMe, login, logout } from "@/lib/api";
import { KanbanBoard } from "@/components/KanbanBoard";
import { LoginForm } from "@/components/LoginForm";

export const AuthGate = () => {
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchMe()
      .then((user) => {
        if (active) {
          setUsername(user.username);
        }
      })
      .catch((err) => {
        if (active && !(err instanceof AuthError)) {
          setError("Unable to check sign-in status.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (nextUsername: string, password: string) => {
    setSubmitting(true);
    setError(null);

    try {
      const user = await login(nextUsername, password);
      setUsername(user.username);
    } catch (err) {
      if (err instanceof AuthError) {
        setError("Invalid username or password.");
      } else {
        setError("Sign in failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUsername(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-[var(--gray-text)]">
        Loading...
      </div>
    );
  }

  if (!username) {
    return (
      <LoginForm error={error} loading={submitting} onSubmit={handleLogin} />
    );
  }

  return <KanbanBoard username={username} onLogout={handleLogout} />;
};
