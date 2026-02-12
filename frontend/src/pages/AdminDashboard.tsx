import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>관리자 통계 대시보드</h1>
        <div style={styles.headerRight}>
          <span style={styles.welcome}>{user?.name}님 환영합니다</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>
      <main style={styles.main}>
        <section style={styles.card}>
          <h2>통계 현황</h2>
          <p style={styles.desc}>
            전체 핵심인재 육성 프로그램 통계를 확인하세요.
          </p>
          <div style={styles.placeholder}>통계 페이지 준비중</div>
        </section>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: "100vh", background: "#f0f2f5" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    background: "#e76f51",
    color: "#fff",
  },
  title: { margin: 0, fontSize: 18 },
  headerRight: { display: "flex", alignItems: "center", gap: 16 },
  welcome: { fontSize: 14 },
  logoutBtn: {
    background: "rgba(255,255,255,0.2)",
    border: "none",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: 4,
    cursor: "pointer",
    fontSize: 13,
  },
  main: { padding: 32 },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
    maxWidth: 600,
  },
  desc: { color: "#666", fontSize: 14 },
  placeholder: {
    marginTop: 16,
    padding: 40,
    background: "#f8f9fa",
    borderRadius: 8,
    textAlign: "center" as const,
    color: "#aaa",
    border: "2px dashed #ddd",
  },
};
