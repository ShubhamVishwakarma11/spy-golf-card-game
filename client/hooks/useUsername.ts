"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export const useUsername = () => {
  const [username, setUsername] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    // check for the username
    (async () => {
      const data = localStorage.getItem("spy-golf-username");
      if (!data) {
        router.replace(`/`);
      } else setUsername(data);
    })();
  }, []);

  return { username };
};
