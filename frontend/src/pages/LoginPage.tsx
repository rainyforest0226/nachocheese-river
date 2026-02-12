import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { useAuth } from "../context/AuthContext";

function roleToPath(role: string): string {
  switch (role) {
    case "Talent":
      return "/dashboard/talent";
    case "Manager":
      return "/dashboard/manager";
    case "Admin":
      return "/dashboard/admin";
    default:
      return "/";
  }
}

export default function LoginPage() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(id, password);
      setUser(user);
      navigate(roleToPath(user.role));
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "로그인에 실패했습니다."
      );
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>핵심인재 육성 플랫폼</h1>
        <p style={styles.subtitle}>로그인</p>
        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>사번 / ID</label>
            <input
              style={styles.input}
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="사번 또는 ID를 입력하세요"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>비밀번호</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              required
            />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.button}>
            로그인
          </button>
        </form>
        <button
          style={styles.linkButton}
          onClick={() => navigate("/signup")}
        >
          회원가입 (핵심인재용)
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "#f0f2f5",
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "40px 36px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
    width: 380,
    textAlign: "center" as const,
  },
  title: {
    margin: 0,
    fontSize: 22,
    color: "#1a1a2e",
  },
  subtitle: {
    color: "#888",
    fontSize: 14,
    marginBottom: 24,
  },
  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 16,
  },
  field: {
    textAlign: "left" as const,
  },
  label: {
    display: "block",
    fontSize: 13,
    color: "#555",
    marginBottom: 4,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: 6,
    fontSize: 14,
    boxSizing: "border-box" as const,
  },
  error: {
    color: "#e74c3c",
    fontSize: 13,
    margin: 0,
  },
  button: {
    padding: "12px 0",
    background: "#4361ee",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 4,
  },
  linkButton: {
    marginTop: 16,
    background: "none",
    border: "none",
    color: "#4361ee",
    cursor: "pointer",
    fontSize: 13,
    textDecoration: "underline",
  },
};
