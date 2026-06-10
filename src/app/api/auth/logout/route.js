export async function POST() {
  return Response.json(
    { success: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": `token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
      },
    },
  );
}
