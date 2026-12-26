import { getUser } from "@netlify/identity";
import { createServerFn } from "@tanstack/react-start";

export const getServerUser = createServerFn({ method: "GET" }).handler(
  async () => {
    const user = await getUser();
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      roles: user.roles ?? [],
    };
  },
);
