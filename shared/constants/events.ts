// Matchmaking events
export const MATCH_FIND = 'match:find';
export const MATCH_FIND_WITH_BOT = 'match:find_with_bot';
export const MATCH_CANCEL = 'match:cancel';
export const MATCH_FOUND = 'match:found';
export const MATCH_QUEUE_UPDATE = 'match:queue_update';

// Game lifecycle events
export const GAME_START = 'game:start';
export const GAME_STATE = 'game:state';
export const GAME_OVER = 'game:over';
export const GAME_JOIN = 'game:join';

// Turn events
export const TURN_START = 'turn:start';
export const TURN_END = 'turn:end';
export const KARMA_UPDATE = 'karma:update';

// Card action events
export const CARD_PLAY = 'card:play';
export const CARD_EFFECT = 'card:effect';
export const CARD_DRAW = 'card:draw';

// Player events
export const PLAYER_HP_CHANGE = 'player:hp_change';
export const PLAYER_ELIMINATED = 'player:eliminated';

// Chat/emote
export const EMOTE_SEND = 'emote:send';

// Error
export const GAME_ERROR = 'game:error';
