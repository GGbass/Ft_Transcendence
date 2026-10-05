

export interface IDialogue
{
  FIND_GAME: string,
  CONNECTING: string,
  CONNECT: string,
  RECONNECT: string,
  LEAVE: string,
  CANCEL_SEARCH: string,
  OFFLINE: string,
  MUSIC: string,
  ON: string,
  OFF: string,
  MSG_WELCOME: string,
  MSG_CONNECTING: string,
  MSG_CONNECTION_ATTMT: string,
  MSG_CONNECTION_FAILED: string,
  MSG_CONNECTION_SUCCESS: string,
  MSG_MATCH_FOUND: string,
  MSG_AWAITING_PLAYERS: string,
  MSG_SEARCH_CANCELLED: string,
  MSG_SEARCHING_FOR: string,
  MSG_GAME_ABANDONDED: string,
  MSG_GAME_START: string,
  MSG_GAME_END: string,
  MSG_DEAD: string,
  MSG_FRAG: string,
  MSG_LEFT: string,
  MSG_ABANDONED: string,
  MSG_RECONNECTED: string
}

export const IDialogueEnglish: IDialogue =
{
  FIND_GAME:              "FIND GAME",
  RECONNECT:              "RECONNECT",
  CONNECTING:             "CONNECTING...",
  CONNECT:                "CONNECT TO SERVER",
  LEAVE:                  "LEAVE",
  CANCEL_SEARCH:          "CANCEL SEARCH",
  OFFLINE:                "OFFLINE",
  MUSIC:                  "MUSIC",
  ON:                     "ON",
  OFF:                    "OFF",
  MSG_WELCOME:            "Welcome",
  MSG_CONNECTING:         "Connecting to server",
  MSG_CONNECTION_FAILED:  "Server connection failed",
  MSG_CONNECTION_ATTMT:   "Attempting to reconnect",
  MSG_CONNECTION_SUCCESS: "Sever connection established",
  MSG_MATCH_FOUND:        "Game found",
  MSG_AWAITING_PLAYERS:   "Awaiting other players",
  MSG_SEARCH_CANCELLED:   "Search cancelled",
  MSG_SEARCHING_FOR:      "Searching for match",
  MSG_GAME_ABANDONDED:    "Game abandoned",
  MSG_GAME_START:         "Game staring",
  MSG_GAME_END:           "Game ended",
  MSG_DEAD:               " dies of natural causes!",
  MSG_FRAG:               "'s head was pwned by ",
  MSG_ABANDONED:          " abandoned the game",
  MSG_LEFT:               " left",
  MSG_RECONNECTED:        " reconnected"
}


export const IDictionaries =
{
  ENGLISH: IDialogueEnglish
}
