"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AuthUser } from "@/types";

interface UserOption {
  id: string;
  name: string;
  role: string;
  team: string;
  position: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const [users, setUsers] = useState<UserOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      if (user.role === "Manager") {
        router.push("/manager");
      } else {
        router.push("/");
      }
      return;
    }

    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [user, router]);

  const handleLogin = (u: UserOption) => {
    const authUser: AuthUser = {
      id: u.id,
      name: u.name,
      role: u.role as AuthUser["role"],
    };
    login(authUser);
    if (u.role === "Manager") {
      router.push("/manager");
    } else {
      router.push("/");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-600">사용자 목록을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  const managers = users.filter((u) => u.role === "Manager");
  const talents = users.filter((u) => u.role === "Talent");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI IDP 시스템 로그인
          </h1>
          <p className="text-gray-600">
            테스트 계정을 선택하여 로그인하세요
          </p>
        </div>

        {/* Manager accounts */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <span className="inline-block w-3 h-3 bg-purple-500 rounded-full"></span>
            상위자 (Manager) 계정
          </h2>
          <div className="space-y-3">
            {managers.map((u) => (
              <button
                key={u.id}
                onClick={() => handleLogin(u)}
                className="w-full bg-white rounded-xl shadow-sm border border-purple-200 p-4 text-left hover:border-purple-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-gray-900">
                      {u.name}
                    </span>
                    <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                      Manager
                    </span>
                  </div>
                  <span className="text-gray-400 group-hover:text-purple-500 transition-colors">
                    &rarr;
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {u.team} / {u.position}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Talent accounts */}
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <span className="inline-block w-3 h-3 bg-blue-500 rounded-full"></span>
            팀원 (Talent) 계정
          </h2>
          <div className="space-y-3">
            {talents.map((u) => (
              <button
                key={u.id}
                onClick={() => handleLogin(u)}
                className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-left hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-gray-900">
                      {u.name}
                    </span>
                    <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      Talent
                    </span>
                  </div>
                  <span className="text-gray-400 group-hover:text-blue-500 transition-colors">
                    &rarr;
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {u.team} / {u.position}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
