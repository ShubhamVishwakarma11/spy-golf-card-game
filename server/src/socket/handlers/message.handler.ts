export const handleSendMessage = (socket: any, data: { text: string }) => {
  const user = socket.data.user;
  if (!user || !user.code || !user.username) return;

  const msg = data.text;

  socket
    .to(user.code)
    .emit("message:receive", { id: socket.id, msg, username: user.username });
};
