import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signup } from "../api/auth";

export default function SignupPage() {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("0000");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await signup(id, name, password);
      setSuccess(true);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "회원가입에 실패했습니다."
      );
    }
  };

  if (success) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.title}>회원가입 완료</h2>
          <p style={{ color: "#555", marginBottom: 24 }}>
            가입이 완료되었습니다. 로그인 페이지에서 로그인해주세요.
          </p>
          <button style={styles.button} onClick={() => navigate("/login")}>
            로그인하러 가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>핵심인재 회원가입</h1>
        <p style={styles.subtitle}>핵심인재(Talent) 전용 가입 페이지</p>
        <form onSubmit={handleSignup} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>사번</label>
            <input
              style={styles.input}
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="사번을 입력하세요"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>이름</label>
            <input
              style={styles.input}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력하세요"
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
              placeholder="비밀번호 (기본값: 0000)"
            />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.button}>
            가입하기
          </button>
        </form>
        <button style={styles.linkButton} onClick={() => navigate("/login")}>
          로그인으로 돌아가기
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
