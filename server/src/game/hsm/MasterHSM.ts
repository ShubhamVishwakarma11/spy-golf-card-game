import type { THSMParams, THSMResponse } from "@shared/types/hsm.ts";
import { LobbyHSM } from "./LobbyHSM.ts";

export const MasterHSM: ({
  game,
  user,
  action,
}: THSMParams) => THSMResponse = ({ game, user, action }) => {
  return LobbyHSM({ game, user, action });
};
