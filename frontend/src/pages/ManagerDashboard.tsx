import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ManagerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>팀원 현황 & 승인 관리</h1>
        <div style={styles.headerRight}>
          <span style={styles.welcome}>{user?.name}님 환영합니다</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>
      <main style={styles.main}>
        <section style={styles.card}>
          <h2>팀원 현황</h2>
          <p style={styles.desc}>
            핵심인재 팀원들의 육성 현황을 한눈에 확인하세요.
          </p>
          <div style={styles.placeholder}>팀원 리스트 영역 (준비중)</div>
        </section>
        <section style={styles.card}>
          <h2>승인 대기</h2>
          <p style={styles.desc}>
            팀원들의 IDP 및 활동 승인 요청을 처리하세요.
          </p>
          <div style={styles.placeholder}>승인 관리 영역 (준비중)</div>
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
    background: "#2d6a4f",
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
  main: { padding: 32, display: "flex", gap: 24, flexWrap: "wrap" as const },
  card: {
    flex: "1 1 340px",
    background: "#fff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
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
